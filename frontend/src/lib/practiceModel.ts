export type PracticeShortcut = "run" | "submit";
export type CaseDirection = -1 | 1;
export type EditorWordWrap = "on" | "off";
export type ZoomDirection = -1 | 0 | 1;
export type TestResultSummary = {
  total: number;
  passed: number;
  failed: number;
};
export type TestCaseOutcome = { passed: boolean };

type ShortcutModifiers = {
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

export const DEFAULT_EDITOR_FONT_SIZE = 14;
export const MIN_EDITOR_FONT_SIZE = 12;
export const MAX_EDITOR_FONT_SIZE = 20;

export function normalizeEditorFontSize(size: number): number {
  if (!Number.isFinite(size)) return DEFAULT_EDITOR_FONT_SIZE;
  return Math.min(
    MAX_EDITOR_FONT_SIZE,
    Math.max(MIN_EDITOR_FONT_SIZE, Math.round(size)),
  );
}

export function parseEditorFontSize(value: string | null): number {
  if (value === null || value.trim() === "") return DEFAULT_EDITOR_FONT_SIZE;
  return normalizeEditorFontSize(Number(value));
}

export function parseEditorWordWrap(value: string | null): EditorWordWrap {
  return value === "on" ? "on" : "off";
}

export function getElapsedSeconds(started: number, now: number): number {
  if (!Number.isFinite(started) || !Number.isFinite(now)) return 0;
  return Math.max(0, Math.floor((now - started) / 1000));
}

export function getStartedAtForElapsed(now: number, elapsed: number): number {
  if (!Number.isFinite(now) || !Number.isFinite(elapsed)) return 0;
  return now - Math.max(0, Math.floor(elapsed)) * 1000;
}

export function getNextPracticeHref(problemId: number, totalProblems: number): string {
  return totalProblems > 0 && problemId >= totalProblems
    ? "/"
    : `/practice/${problemId + 1}`;
}

export function getAdjustedZoom(scale: number, direction: ZoomDirection): number {
  if (direction === 0) return 1;
  const current = Number.isFinite(scale) ? scale : 1;
  return Math.max(0.6, Math.min(3, current + direction * 0.25));
}

export function getZoomPercent(scale: number): string {
  const percent = Number.isFinite(scale) ? Math.round(scale * 100) : 100;
  return `${percent}%`;
}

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

export function summarizeTestResults(
  results: readonly { passed: boolean }[],
): TestResultSummary {
  const passed = results.filter((result) => result.passed).length;
  return {
    total: results.length,
    passed,
    failed: results.length - passed,
  };
}

export function getTestCaseLabel(
  index: number,
  result?: TestCaseOutcome,
): string {
  const outcome = result ? (result.passed ? ", passed" : ", failed") : "";
  return `Case ${index + 1}${outcome}`;
}
