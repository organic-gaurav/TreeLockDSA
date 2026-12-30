export type PracticeShortcut = "run" | "submit";
export type CaseDirection = -1 | 1;

type ShortcutModifiers = {
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

export function getPracticeShortcut(
  key: string,
  modifiers: ShortcutModifiers,
): PracticeShortcut | null {
  if (
    key !== "Enter" ||
    (!modifiers.ctrlKey && !modifiers.metaKey)
  ) {
    return null;
  }
  return modifiers.shiftKey ? "submit" : "run";
}

export function getAdjacentCaseIndex(
  current: number,
  count: number,
  direction: CaseDirection,
): number {
  if (count <= 0) return -1;
  return ((current + direction) % count + count) % count;
}
