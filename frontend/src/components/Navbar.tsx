"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Zap,
  Flame,
  Unlock,
  Check,
  Keyboard,
  UserRound,
  X,
} from "lucide-react";
import { create } from "zustand";
import { api, type Stats } from "@/lib/api";
export const useNav = create<{
  preview: boolean;
  stats: Stats | null;
  error: string;
  load: () => void;
}>((set) => ({
  preview: false,
  stats: null,
  error: "",
  load: () =>
    api<Stats>("dashboard/stats")
      .then((stats) => set({ stats, error: "" }))
      .catch((e) => set({ error: e.message })),
}));
export default function Navbar() {
  const path = usePathname(),
    { preview, stats, load } = useNav(),
    [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    useNav.setState({ preview: localStorage.preview === "yes" });
    load();
  }, [path, load]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return (
    <header className="nav">
      <div className="wrap navinner">
        <Link className="brand" href="/">
          <svg width="35" height="36" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 9L7 25M18 9L29 25M18 9V31"
              stroke="#9872ff"
              strokeWidth="3.1"
            />
            <g fill="#a985ff">
              <circle cx="18" cy="7" r="5.8" />
              <circle cx="6" cy="25" r="5" />
              <circle cx="30" cy="25" r="5" />
              <circle cx="18" cy="30.5" r="4" />
            </g>
          </svg>
          Tree<span>Lock</span>
        </Link>
        <nav>
          <Link
            className={path === "/" ? "selected" : ""}
            aria-current={path === "/" ? "page" : undefined}
            href="/"
          >
            <LayoutDashboard />
            Dashboard
          </Link>
          <Link
            href="/drills"
            className={path === "/drills" ? "selected" : ""}
            aria-current={path === "/drills" ? "page" : undefined}
          >
            <Zap />
            Syntax Drills
          </Link>
        </nav>
        <div className="actions">
          <button
            title="Preview locked problems without changing progress"
            aria-pressed={preview}
            className={"preview " + (preview ? "on" : "")}
            onClick={() => {
              localStorage.preview = preview ? "no" : "yes";
              useNav.setState({ preview: !preview });
            }}
          >
            <Unlock size={15} />
            <span>Unlock all</span>
            <i />
          </button>
          <div className="streak" title="Consecutive practice days">
            <Flame size={19} strokeWidth="2" fill="#ff9838" color="#ff9838" />
            {stats?.streak || 0}
            <span>day streak</span>
          </div>
          <button
            className="avatar"
            aria-label="Practice profile"
            aria-expanded={open}
            aria-controls="practice-profile"
            onClick={() => setOpen(!open)}
          >
            TL
          </button>
        </div>
        {open && (
          <div
            className="pop profile"
            id="practice-profile"
            role="region"
            aria-label="Practice profile"
          >
            <div className="between">
              <strong>Practice profile</strong>
              <button aria-label="Close" onClick={() => setOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <p>
              <UserRound />
              Local learner
            </p>
            <p>
              <Check />
              {stats?.mastered || 0} problems mastered
            </p>
            <p>
              <Keyboard />
              Last 7 practice days
            </p>
            <div className="days">
              {stats?.days.map((d, i) => (
                <span key={i} className={d ? "today" : ""}>
                  {d ? "✓" : "–"}
                </span>
              ))}
            </div>
            <small>Unlock all is a preview. It doesn’t grant mastery.</small>
          </div>
        )}
      </div>
    </header>
  );
}
