/**
 * Native `<textarea>` browser adapter (TS-ENGINE-002).
 *
 * The textarea is the canonical scored editing host for v1 sequential tasks:
 * stable plain-text value, native selection, native IME/mobile integration.
 * This adapter:
 * - never counts text from `keydown` (supplementary context only);
 * - treats the actual post-input buffer as the source of truth and derives
 *   each committed transaction from a grapheme-level before/after diff;
 * - never counts provisional IME composition updates — only the committed
 *   composition result, exactly once, from the buffer delta;
 * - reconciles paste/clipboard volume from the `paste` event and
 *   `insertFromPaste` input, and enforces `paste_blocked` policy;
 * - pauses the session on focus loss / page hidden (explicit resume only);
 * - does not rewrite the textarea value while composing, and does not force
 *   a framework-controlled value rewrite per keystroke (the browser owns the
 *   edit; the adapter only reads it).
 *
 * Framework integration: call `attachTextareaAdapter` from an effect and
 * `detach()` on cleanup. Live UI state is fed via `onTransaction`.
 */
import { bundledSegmenter, type GraphemeSegmenter } from './graphemes.js';
import type { TypingSession } from './session.js';
import type { CommittedTransaction } from './types.js';

export interface TextareaAdapterOptions {
  segmenter?: GraphemeSegmenter;
  /** Monotonic clock; defaults to `performance.now()`. */
  now?: () => number;
  /** Called after every applied committed transaction (snapshot the session). */
  onTransaction?: () => void;
  /** Called when the adapter pauses the session (focus/visibility loss). */
  onAutoPause?: (reason: 'focus_lost' | 'visibility_hidden') => void;
  /** Called for supplementary physical-key context (never for counting). */
  onPhysicalKey?: (event: { key: string; code: string }) => void;
  /**
   * When true (sequential scored tasks), caret movement away from the end
   * of the buffer is prevented and clicks re-anchor the caret to the end.
   * The engine separately marks first-attempt evidence unavailable if a
   * non-suffix edit still occurs (e.g. via assistive input).
   */
  sequential?: boolean;
}

export interface TextareaAdapterHandle {
  detach(): void;
  /** Re-sync the adapter's last-known value (e.g. after a programmatic reset). */
  syncValue(value: string): void;
  /** Whether an IME composition is currently active. */
  isComposing(): boolean;
}

export function attachTextareaAdapter(
  textarea: HTMLTextAreaElement,
  session: TypingSession,
  options: TextareaAdapterOptions = {},
): TextareaAdapterHandle {
  const segmenter = options.segmenter ?? bundledSegmenter;
  const now = options.now ?? (() => performance.now());
  const sequential = options.sequential ?? session.config.editingMode === 'sequential';

  let lastValue = textarea.value;
  let composing = false;
  let pendingPasteGraphemes = 0;
  let pendingPasteAttempt = false;
  let pendingInputType: string | null = null;
  let pendingMetadataDegraded = false;
  let detached = false;

  function reconcile(kind: CommittedTransaction['kind']): void {
    const after = textarea.value;
    if (after === lastValue) return;
    const pasteCount =
      pendingPasteGraphemes > 0
        ? Math.min(pendingPasteGraphemes, segmenter.count(after))
        : 0;
    const outcome = session.applyBufferDiff({
      beforeText: lastValue,
      afterText: after,
      timeMs: now(),
      kind: pendingPasteGraphemes > 0 ? 'paste_insert' : kind,
      pasteGraphemeCount: pasteCount > 0 ? pasteCount : undefined,
      metadataDegraded: pendingMetadataDegraded || pendingInputType === null,
    });
    lastValue = after;
    pendingPasteGraphemes = 0;
    pendingPasteAttempt = false;
    pendingInputType = null;
    pendingMetadataDegraded = false;
    if (outcome.applied) {
      options.onTransaction?.();
    }
  }

  function onBeforeInput(event: InputEvent): void {
    pendingInputType = event.inputType ?? null;
    if (event.inputType === 'insertFromPaste') {
      // Clipboard text may not be in `data` in every browser; the `paste`
      // event normally supplies it. Fall back to `data` when present.
      if (pendingPasteGraphemes === 0 && typeof event.data === 'string') {
        pendingPasteGraphemes = segmenter.count(event.data);
      }
    }
    if (event.inputType === 'insertCompositionText' || event.isComposing) {
      // Provisional composition: never counted here (see onInput).
    }
  }

  function onInput(event: InputEvent): void {
    if (composing || event.isComposing) {
      // Provisional composition update — not a committed insertion.
      // `lastValue` stays at the pre-composition snapshot so the eventual
      // commit diff counts the final text exactly once.
      return;
    }
    const kind: CommittedTransaction['kind'] =
      event.inputType === 'insertFromPaste'
        ? 'paste_insert'
        : event.inputType === 'deleteByCut' || event.inputType === 'deleteContent'
          ? 'text_delete_backward'
          : event.inputType === 'historyUndo'
            ? 'undo'
            : event.inputType === 'historyRedo'
              ? 'redo'
              : event.inputType === 'insertReplacementText' ||
                  event.inputType === 'insertText'
                ? 'text_insert'
                : 'inferred';
    reconcile(kind);
  }

  function onCompositionStart(): void {
    composing = true;
  }

  function onCompositionUpdate(): void {
    // Provisional: intentionally ignored for counting.
  }

  function onCompositionEnd(): void {
    composing = false;
    // Some browsers fire one final `input` after compositionend, others rely
    // on the value change being read here. Reconciling on a microtask covers
    // both: if the final input already reconciled, the diff is empty and
    // this is a no-op; otherwise this counts the commit exactly once.
    queueMicrotask(() => {
      if (!detached && !composing) reconcile('composition_commit');
    });
  }

  function onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    pendingPasteGraphemes = segmenter.count(text);
    if (session.config.pastePolicy === 'paste_blocked') {
      event.preventDefault();
      pendingPasteGraphemes = 0;
      pendingPasteAttempt = true;
      session.recordPasteAttempt();
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    options.onPhysicalKey?.({ key: event.key, code: event.code });
    if (!sequential) return;
    // Keep the caret at the end of the buffer in sequential scored tasks.
    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'Home' ||
      event.key === 'End' ||
      event.key === 'PageUp' ||
      event.key === 'PageDown'
    ) {
      event.preventDefault();
      anchorCaretToEnd();
    }
  }

  function anchorCaretToEnd(): void {
    const end = textarea.value.length;
    try {
      textarea.setSelectionRange(end, end);
    } catch {
      // Some mobile browsers throw for programmatic selection; focus alone
      // is an acceptable fallback — the engine still guards scoring.
    }
  }

  function onClick(): void {
    if (sequential) anchorCaretToEnd();
  }

  function onFocus(): void {
    if (sequential) anchorCaretToEnd();
  }

  function onBlur(): void {
    // Focus loss pauses; resume is always explicit (session.resume).
    if (
      session.getState() === 'active' ||
      session.getState() === 'ready'
    ) {
      session.pause('focus_lost', now());
      options.onAutoPause?.('focus_lost');
    }
  }

  function onVisibilityChange(): void {
    if (document.visibilityState === 'hidden') {
      if (session.getState() === 'active' || session.getState() === 'ready') {
        session.pause('visibility_hidden', now());
        options.onAutoPause?.('visibility_hidden');
      }
    }
  }

  textarea.addEventListener('beforeinput', onBeforeInput as EventListener);
  textarea.addEventListener('input', onInput as EventListener);
  textarea.addEventListener('compositionstart', onCompositionStart);
  textarea.addEventListener('compositionupdate', onCompositionUpdate);
  textarea.addEventListener('compositionend', onCompositionEnd);
  textarea.addEventListener('paste', onPaste as EventListener);
  textarea.addEventListener('keydown', onKeyDown as EventListener);
  textarea.addEventListener('click', onClick);
  textarea.addEventListener('focus', onFocus);
  textarea.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return {
    detach(): void {
      detached = true;
      textarea.removeEventListener('beforeinput', onBeforeInput as EventListener);
      textarea.removeEventListener('input', onInput as EventListener);
      textarea.removeEventListener('compositionstart', onCompositionStart);
      textarea.removeEventListener('compositionupdate', onCompositionUpdate);
      textarea.removeEventListener('compositionend', onCompositionEnd);
      textarea.removeEventListener('paste', onPaste as EventListener);
      textarea.removeEventListener('keydown', onKeyDown as EventListener);
      textarea.removeEventListener('click', onClick);
      textarea.removeEventListener('focus', onFocus);
      textarea.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
    syncValue(value: string): void {
      lastValue = value;
    },
    isComposing(): boolean {
      return composing;
    },
  };
}
