import { create } from "zustand";
import type { Lang } from "@/lib/api";
type Session = {
  stage: number;
  language: Lang;
  errors: number;
  hints: number;
  timer: number;
  active: boolean;
  paused: boolean;
  started: number;
};
export const useWorkspaceStore = create<
  Session & {
    set: (p: Partial<Session>) => void;
    reset: (stage: number, language: Lang) => void;
  }
>((set) => ({
  stage: 1,
  language: "cpp",
  errors: 0,
  hints: 0,
  timer: 0,
  started: 0,
  active: false,
  paused: false,
  set,
  reset: (stage, language) =>
    set({
      stage,
      language,
      errors: 0,
      hints: 0,
      timer: 0,
      active: true,
      paused: false,
      started: Date.now(),
    }),
}));
