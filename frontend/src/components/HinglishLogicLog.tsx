import { useEffect, useRef, useState } from "react";
import { LockKeyhole, Check, Eye, Lightbulb } from "lucide-react";
import type { Step, Lang } from "@/lib/api";
export default function Log({
  steps,
  lang,
  stage,
  value,
  line,
  hint,
  review,
}: {
  steps: Step[];
  lang: Lang;
  stage: number;
  value: string;
  line: number;
  hint: () => void;
  review: boolean;
}) {
  const [reveal, show] = useState<number[]>([]),
    [chosen, choose] = useState(0);
  const activeRef = useRef<HTMLDivElement>(null);
  const lines = value.split("\n");
  const list = steps.filter((x) => x[`line_${lang}`]);
  const compact = (v: string) => v.replace(/\s/g, "");
  const cursor = compact(lines[line - 1] || "");
  const matches =
    cursor.length > 3
      ? list.filter((s) => compact(s[`code_line_${lang}`]) === cursor)
      : [];
  const current =
    chosen ||
    (matches.length === 1
      ? matches[0][`line_${lang}`]
      : Math.min(line, list.length));
  const locked = stage === 3 && !review;
  useEffect(() => {
    choose(0);
  }, [line, value]);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [current, review]);
  useEffect(() => {
    if (stage !== 2 || review || reveal.includes(current)) return;
    const t = setTimeout(() => {
      show((v) => [...v, current]);
      hint();
    }, 8100);
    return () => clearTimeout(t);
  }, [current, stage, value, review, reveal, hint]);
  if (locked)
    return (
      <div className="locked">
        <LockKeyhole />
        <h3>Blind mastery</h3>
        <p>Submit your solution to unlock the logic review.</p>
      </div>
    );
  return (
    <>
      <h3 className="whytitle">Ye line kyu likhni hai?</h3>
      {list.map((s) => {
        const n = s[`line_${lang}`],
          code = s[`code_line_${lang}`],
          active = current === n,
          done = lines[n - 1]?.replace(/\s/g, "") === code.replace(/\s/g, ""),
          hidden = stage === 2 && !review && !reveal.includes(n);
        return (
          <div
            key={n}
            ref={active ? activeRef : undefined}
            className={"step " + (active ? "current" : "")}
          >
            <button onClick={() => choose(n)}>
              <span className={done ? "checked" : ""}>
                {done ? <Check size={14} /> : n}
              </span>
              {s.concept_tag}
            </button>
            {active && (
              <div>
                {!hidden && <pre>{code.trim()}</pre>}
                <b>{hidden ? "Goal" : "Kyu likhni hai?"}</b>
                <p>{s.kyu_likhni_hai}</p>
                {hidden ? (
                  <button
                    className="outline"
                    onClick={() => {
                      show((v) => [...v, n]);
                      hint();
                    }}
                  >
                    <Eye size={14} />
                    Reveal line
                  </button>
                ) : (
                  <>
                    <b className="amber">Agar na likhe toh?</b>
                    <p>{s.agar_na_likhe_toh}</p>
                    <b>
                      <Lightbulb size={13} />
                      Template se kya badla?
                    </b>
                    <p>{s.template_diff_hinglish}</p>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
