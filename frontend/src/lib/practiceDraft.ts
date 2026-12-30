export type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function getPracticeDraftKey(
  problemId: number,
  stage: number,
  language: string,
): string {
  return `treelock:draft:${problemId}:${stage}:${language}`;
}

export function loadPracticeDraft(
  storage: DraftStorage,
  key: string,
): { code: string | null; error: string } {
  try {
    return { code: storage.getItem(key), error: "" };
  } catch {
    return {
      code: null,
      error: "Saved draft couldn't be restored in this browser session.",
    };
  }
}

export function savePracticeDraft(
  storage: DraftStorage,
  key: string,
  code: string,
): string {
  try {
    storage.setItem(key, code);
    return "";
  } catch {
    return "Draft couldn't be saved in this browser session.";
  }
}

export function clearPracticeDraft(
  storage: DraftStorage,
  key: string,
): string {
  try {
    storage.removeItem(key);
    return "";
  } catch {
    return "Draft couldn't be cleared in this browser session.";
  }
}
