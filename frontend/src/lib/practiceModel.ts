export type PracticeShortcut = "run" | "submit";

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
