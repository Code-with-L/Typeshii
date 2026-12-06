/** Display formatting. Stored values stay full precision (TS-ENGINE-001 §5.5). */

export function fmtWpm(value: number | null): string {
  return value === null ? '—' : value.toFixed(1);
}

export function fmtPercent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}

export function fmtDuration(ms: number): string {
  const totalSeconds = ms / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(1).padStart(4, '0')}`;
}

export function fmtInt(value: number): string {
  return value.toLocaleString('en-US');
}
