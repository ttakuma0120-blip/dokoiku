export function haptic(pattern: number | number[] = 8) {
  try { navigator.vibrate?.(pattern); } catch { /* unsupported */ }
}
