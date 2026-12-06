/**
 * US QWERTY guidance keyboard (instructional only).
 *
 * Highlights the key for the next expected character. This is teaching
 * guidance — TypeShii never claims the browser observed which finger the
 * learner used (TS-D-007). F/J home anchors are marked as conventional
 * tactile landmarks for US QWERTY.
 */

interface KeyDef {
  label: string;
  /** Characters this key produces (for highlight matching). */
  chars: string;
  wide?: boolean;
}

const ROWS: KeyDef[][] = [
  [
    { label: '1', chars: '1!' },
    { label: '2', chars: '2@' },
    { label: '3', chars: '3#' },
    { label: '4', chars: '4$' },
    { label: '5', chars: '5%' },
    { label: '6', chars: '6^' },
    { label: '7', chars: '7&' },
    { label: '8', chars: '8*' },
    { label: '9', chars: '9(' },
    { label: '0', chars: '0)' },
    { label: '-', chars: '-_' },
    { label: '=', chars: '=+' },
  ],
  'qwertyuiop'.split('').map((c) => ({ label: c.toUpperCase(), chars: `${c}${c.toUpperCase()}` })),
  [
    ...'asdfghjkl'.split('').map((c) => ({ label: c.toUpperCase(), chars: `${c}${c.toUpperCase()}` })),
    { label: ';', chars: ';:' },
  ],
  [
    { label: 'Z', chars: 'zZ' },
    { label: 'X', chars: 'xX' },
    { label: 'C', chars: 'cC' },
    { label: 'V', chars: 'vV' },
    { label: 'B', chars: 'bB' },
    { label: 'N', chars: 'nN' },
    { label: 'M', chars: 'mM' },
    { label: ',', chars: ',<' },
    { label: '.', chars: '.>' },
    { label: '/', chars: '/?' },
  ],
];

function isShifted(char: string | undefined): boolean {
  if (!char) return false;
  return /[A-Z!@#$%^&*()_+{}|:"<>?~]/.test(char);
}

export function VirtualKeyboard({
  nextChar,
  showShiftHint = true,
}: {
  nextChar: string | undefined;
  showShiftHint?: boolean;
}) {
  const shifted = isShifted(nextChar);
  return (
    <figure className="vkb" aria-label="US QWERTY guidance keyboard">
      <div className="vkb-rows" aria-hidden="true">
        {ROWS.map((row, rowIndex) => (
          <div className="vkb-row" key={rowIndex}>
            {row.map((key) => {
              const active = nextChar !== undefined && key.chars.includes(nextChar);
              const anchor = key.chars.includes('f') || key.chars.includes('j');
              return (
                <span
                  key={key.label + rowIndex}
                  className={[
                    'vkb-key',
                    active ? 'is-next' : '',
                    anchor ? 'is-anchor' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {key.label}
                  {anchor && <span className="vkb-anchor-dot" />}
                </span>
              );
            })}
          </div>
        ))}
        <div className="vkb-row">
          <span className={`vkb-key vkb-shift ${shifted && showShiftHint ? 'is-next' : ''}`}>
            Shift{shifted && showShiftHint ? ' ↑' : ''}
          </span>
          <span
            className={`vkb-key vkb-space ${nextChar === ' ' ? 'is-next' : ''}`}
          >
            Space
          </span>
          <span className="vkb-key vkb-shift" aria-hidden="true">
            Shift
          </span>
        </div>
      </div>
      <figcaption className="vkb-caption">
        US QWERTY guidance. The highlighted key is the next character in the
        text — a teaching aid, not a measurement of your fingers.
      </figcaption>
    </figure>
  );
}
