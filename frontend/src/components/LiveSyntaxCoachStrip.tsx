import { CircleCheck, AlertCircle, LockKeyhole } from "lucide-react";
import type { Issue } from "@/lib/syntaxRulesEngine";
export default function Coach({
  issues,
  blind,
  jump,
}: {
  issues: Issue[];
  blind: boolean;
  jump: (l: number) => void;
}) {
  return (
    <div
      className={"coach " + (blind ? "" : issues.length ? "danger" : "clean")}
    >
      {blind ? (
        <>
          <LockKeyhole size={16} />
          Blind mastery · Coach locked until submission
        </>
      ) : issues.length ? (
        issues.map((i) => (
          <button key={i.line + i.category} onClick={() => jump(i.line)}>
            <AlertCircle size={15} />L{i.line} · {i.message}
          </button>
        ))
      ) : (
        <>
          <CircleCheck size={17} />
          Syntax coach · No issues detected
        </>
      )}
    </div>
  );
}
