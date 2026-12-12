export function weekStep(dx: number, dy: number) {
  return Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.5 ? (dx < 0 ? 1 : -1) : 0;
}

export function zoomOffset(offset: number, anchor: number, focus: number, ratio: number) {
  return Math.max(0, (offset + anchor) * ratio - focus);
}

export const clampZoom = (value: number) => Math.max(1, Math.min(5, value));
