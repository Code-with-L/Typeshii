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
import {
  bundledSegmenter,
  diffGraphemes,
  prepareForComparison,
  type GraphemeSegmenter,
} from './graphemes.js';
import type { TypingSession } from './session.js';
import type { CommittedTransaction } from './types.js';

/** Textarea selection at a moment in time (UTF-16 offsets, as the DOM reports). */
export interface SelectionSnapshot {
  start: number;
  end: number;
  direction?: string | null;
}

/**
 * One reconciled committed-transaction diagnostic (TS-BUILD-001 harness).
 * Counts and metadata only — **never inserted/deleted text** — so timelines
 * and exports built from these records are redacted by construction.
 */
export interface TransactionDiagnostic {
  recordKind: 'transaction';
  seq: number;
  /** Monotonic timestamp (adapter clock). */
  timeMs: number;
  kind: NonNullable<CommittedTransaction['kind']>;
  inputType: string | null;
  beforeGraphemeCount: number;
  afterGraphemeCount: number;
  deletedGraphemeCount: number;
  insertedGraphemeCount: number;
  pasteGraphemeCount: number;
  selectionBefore?: SelectionSnapshot;
  selectionAfter?: SelectionSnapshot;
  composing: boolean;
  metadataDegraded: boolean;
  applied: boolean;
  rejectReason?: string;
}

/**
 * One raw browser-event diagnostic. Carries metadata and grapheme *counts*
 * only: never `data`/key characters (metadata, TS-BUILD-001 Slice B/F).
 * `code` is the physical key position, reported for local harness display;
 * redacted exports must drop it (see harness diagnostics whitelist).
 */
export interface RawDiagnosticEvent {
  recordKind: 'raw-event';
  seq: number;
  timeMs: number;
  type:
    | 'beforeinput'
    | 'input'
    | 'keydown'
    | 'keyup'
    | 'compositionstart'
    | 'compositionupdate'
    | 'compositionend'
    | 'paste'
    | 'cut'
    | 'focus'
    | 'blur'
    | 'visibilitychange'
    | 'selectionchange';
  inputType?: string | null;
  isComposing?: boolean;
  cancelable?: boolean;
  /** Grapheme count of event data — the text itself is never included. */
  dataGraphemeCount?: number;
  selectionBefore?: SelectionSnapshot;
  selectionAfter?: SelectionSnapshot;
  /** Physical key position (keydown/keyup only; never the produced character). */
  code?: string;
  keyCategory?: 'printable' | 'control' | 'dead';
  pasteBlockedByPolicy?: boolean;
  visibilityState?: string;
}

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
   * TS-BUILD-001 harness telemetry: one record per reconciled transaction.
   * Counts/metadata only (see TransactionDiagnostic). Optional; when
   * absent the adapter does no diagnostic diffing work.
   */
  onTransactionDiagnostic?: (event: TransactionDiagnostic) => void;
  /** TS-BUILD-001 harness telemetry: raw browser events, text-free. Optional. */
  onRawDiagnosticEvent?: (event: RawDiagnosticEvent) => void;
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
  let rawSeq = 0;
  let txnSeq = 0;
  let pendingSelectionBefore: SelectionSnapshot | undefined;
  let lastSelection: SelectionSnapshot | undefined;

  function selectionSnapshot(): SelectionSnapshot | undefined {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    if (start === null || end === null) return undefined;
    return { start, end, direction: textarea.selectionDirection ?? undefined };
  }

  function emitRaw(partial: Omit<RawDiagnosticEvent, 'recordKind' | 'seq' | 'timeMs'> & { timeMs?: number }): void {
    if (!options.onRawDiagnosticEvent) return;
    options.onRawDiagnosticEvent({
      recordKind: 'raw-event',
      seq: ++rawSeq,
      timeMs: partial.timeMs ?? now(),
      ...partial,
    });
  }

  function dataCount(data: unknown): number | undefined {
    if (!options.onRawDiagnosticEvent || typeof data !== 'string') return undefined;
    return segmenter.count(data);
  }

  function reconcile(kind: NonNullable<CommittedTransaction['kind']>): void {
    const after = textarea.value;
    if (after === lastValue) return;
    const before = lastValue;
    const pasteCount =
      pendingPasteGraphemes > 0
        ? Math.min(pendingPasteGraphemes, segmenter.count(after))
        : 0;
    const resolvedKind: CommittedTransaction['kind'] =
      pendingPasteGraphemes > 0 ? 'paste_insert' : kind;
    const metadataDegraded = pendingMetadataDegraded || pendingInputType === null;
    const txnTime = now();
    const outcome = session.applyBufferDiff({
      beforeText: before,
      afterText: after,
      timeMs: txnTime,
      kind: resolvedKind,
      pasteGraphemeCount: pasteCount > 0 ? pasteCount : undefined,
      metadataDegraded,
    });
    const selectionAfter = selectionSnapshot();
    if (options.onTransactionDiagnostic) {
      const preparedBefore = segmenter.segment(
        prepareForComparison(before, session.config.comparisonMode),
      );
      const preparedAfter = segmenter.segment(
        prepareForComparison(after, session.config.comparisonMode),
      );
      const diff = diffGraphemes(preparedBefore, preparedAfter);
      options.onTransactionDiagnostic({
        recordKind: 'transaction',
        seq: ++txnSeq,
        timeMs: txnTime,
        kind: resolvedKind,
        inputType: pendingInputType,
        beforeGraphemeCount: preparedBefore.length,
        afterGraphemeCount: preparedAfter.length,
        deletedGraphemeCount: diff.deletedGraphemes.length,
        insertedGraphemeCount: diff.insertedGraphemes.length,
        pasteGraphemeCount: pasteCount,
        selectionBefore: pendingSelectionBefore ?? lastSelection,
        selectionAfter,
        composing,
        metadataDegraded,
        applied: outcome.applied,
        rejectReason: outcome.applied ? undefined : outcome.reason,
      });
    }
    lastValue = after;
    lastSelection = selectionAfter;
    pendingSelectionBefore = undefined;
    pendingPasteGraphemes = 0;
    pendingPasteAttempt = false;
    pendingInputType = null;
    pendingMetadataDegraded = false;
    if (outcome.applied) {
      options.onTransaction?.();
    }
  }

  function onBeforeInput(event: InputEvent): void {
    pendingSelectionBefore = selectionSnapshot();
    emitRaw({
      type: 'beforeinput',
      inputType: event.inputType ?? null,
      isComposing: event.isComposing,
      cancelable: event.cancelable,
      dataGraphemeCount: dataCount(event.data),
      selectionBefore: pendingSelectionBefore,
    });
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
    emitRaw({
      type: 'input',
      inputType: event.inputType ?? null,
      isComposing: event.isComposing,
      cancelable: event.cancelable,
      dataGraphemeCount: dataCount(event.data),
      selectionAfter: selectionSnapshot(),
    });
    if (composing || event.isComposing) {
      // Provisional composition update — not a committed insertion.
      // `lastValue` stays at the pre-composition snapshot so the eventual
      // commit diff counts the final text exactly once.
      return;
    }
    const kind: CommittedTransaction['kind'] =
      event.inputType === 'insertFromPaste'
        ? 'paste_insert'
        : event.inputType === 'deleteContentForward'
          ? 'text_delete_forward'
          : event.inputType === 'deleteContentBackward' ||
              event.inputType === 'deleteByCut' ||
              event.inputType === 'deleteContent'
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

  function onCompositionStart(event: CompositionEvent): void {
    composing = true;
    emitRaw({ type: 'compositionstart', isComposing: true, dataGraphemeCount: dataCount(event.data) });
  }

  function onCompositionUpdate(event: CompositionEvent): void {
    // Provisional: intentionally ignored for counting.
    emitRaw({ type: 'compositionupdate', isComposing: true, dataGraphemeCount: dataCount(event.data) });
  }

  function onCompositionEnd(event: CompositionEvent): void {
    composing = false;
    emitRaw({ type: 'compositionend', isComposing: false, dataGraphemeCount: dataCount(event.data) });
    // Some browsers fire one final `input` after compositionend, others rely
    // on the value change being read here. Reconciling on a microtask covers
    // both: if the final input already reconciled, the diff is empty and
    // this is a no-op; otherwise this counts the commit exactly once.
    queueMicrotask(() => {
      if (!detached && !composing) reconcile('composition_commit');
    });
  }

  function onPaste(event: ClipboardEvent): void {
    pendingSelectionBefore = selectionSnapshot();
    const text = event.clipboardData?.getData('text') ?? '';
    pendingPasteGraphemes = segmenter.count(text);
    let blocked = false;
    if (session.config.pastePolicy === 'paste_blocked') {
      event.preventDefault();
      blocked = true;
      pendingPasteGraphemes = 0;
      pendingPasteAttempt = true;
      session.recordPasteAttempt();
    }
    emitRaw({
      type: 'paste',
      dataGraphemeCount: segmenter.count(text),
      selectionBefore: pendingSelectionBefore,
      pasteBlockedByPolicy: blocked,
    });
  }

  function onCut(): void {
    pendingSelectionBefore = selectionSnapshot();
    emitRaw({
      type: 'cut',
      selectionBefore: pendingSelectionBefore,
    });
  }

  function keyCategoryOf(key: string): RawDiagnosticEvent['keyCategory'] {
    if (key === 'Dead') return 'dead';
    return key.length === 1 ? 'printable' : 'control';
  }

  function onKeyDown(event: KeyboardEvent): void {
    pendingSelectionBefore ??= selectionSnapshot();
    emitRaw({
      type: 'keydown',
      code: event.code,
      keyCategory: keyCategoryOf(event.key),
      selectionBefore: pendingSelectionBefore,
    });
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

  function onKeyUp(event: KeyboardEvent): void {
    // Supplementary context only — never counted (mirrors keydown policy).
    emitRaw({
      type: 'keyup',
      code: event.code,
      keyCategory: keyCategoryOf(event.key),
      selectionAfter: selectionSnapshot(),
    });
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
    emitRaw({ type: 'focus', selectionAfter: selectionSnapshot() });
  }

  function onSelectionChange(): void {
    lastSelection = selectionSnapshot();
    emitRaw({ type: 'selectionchange', selectionAfter: lastSelection });
  }

  function onBlur(): void {
    emitRaw({ type: 'blur', selectionBefore: selectionSnapshot() });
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
    emitRaw({ type: 'visibilitychange', visibilityState: document.visibilityState });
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
  textarea.addEventListener('cut', onCut);
  textarea.addEventListener('keydown', onKeyDown as EventListener);
  textarea.addEventListener('keyup', onKeyUp as EventListener);
  textarea.addEventListener('click', onClick);
  textarea.addEventListener('focus', onFocus);
  textarea.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('selectionchange', onSelectionChange);

  return {
    detach(): void {
      detached = true;
      textarea.removeEventListener('beforeinput', onBeforeInput as EventListener);
      textarea.removeEventListener('input', onInput as EventListener);
      textarea.removeEventListener('compositionstart', onCompositionStart);
      textarea.removeEventListener('compositionupdate', onCompositionUpdate);
      textarea.removeEventListener('compositionend', onCompositionEnd);
      textarea.removeEventListener('paste', onPaste as EventListener);
      textarea.removeEventListener('cut', onCut);
      textarea.removeEventListener('keydown', onKeyDown as EventListener);
      textarea.removeEventListener('keyup', onKeyUp as EventListener);
      textarea.removeEventListener('click', onClick);
      textarea.removeEventListener('focus', onFocus);
      textarea.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('selectionchange', onSelectionChange);
    },
    syncValue(value: string): void {
      lastValue = value;
    },
    isComposing(): boolean {
      return composing;
    },
  };
}
