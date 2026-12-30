"use client";
import { useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { getTreeNodeForKey, layout } from "@/lib/treeParser";
import { getAdjustedZoom, getZoomPercent } from "@/lib/practiceModel";
const zoomControls = [
  { Icon: Minus, label: "Zoom out", direction: -1 },
  { Icon: RotateCcw, label: "Reset", direction: 0 },
  { Icon: Plus, label: "Zoom in", direction: 1 },
] as const;
export default function TreeVisualizer({ tree }: { tree: (number | null)[] }) {
  const nodes = layout(tree),
    [sel, pick] = useState(0),
    [scale, zoom] = useState(1),
    nodeRefs = useRef<Array<SVGGElement | null>>([]);
  const node = nodes[sel] || nodes[0];
  const path = new Set<number>();
  let idx = node?.id;
  while (idx >= 0) {
    path.add(idx);
    idx = nodes[idx].parent;
  }
  const x = (i: number) => 24 + nodes[i].x * 37,
    y = (i: number) => 22 + nodes[i].y * 54;
  return (
    <section className="treeview">
      <div className="between">
        <strong>Tree visualizer</strong>
        <div className="row">
          <small aria-live="polite">{getZoomPercent(scale)}</small>
          {zoomControls.map(({ Icon, label, direction }) => (
            <button
              className="plain"
              key={label}
              aria-label={label}
              disabled={
                (direction === -1 && scale <= 0.6) ||
                (direction === 1 && scale >= 3)
              }
              onClick={() => {
                zoom(getAdjustedZoom(scale, direction));
                if (direction === 0) pick(0);
              }}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
      </div>
      <div className="treegrid">
        {nodes.length ? (
          <svg
            role="group"
            aria-label="Interactive binary tree"
            style={{ width: 100 * scale + "%", height: 180 * scale }}
            viewBox={`0 0 ${x(nodes.length - 1) + 24} ${y(nodes.length - 1) + 24}`}
          >
            {nodes.slice(1).map((n) => (
              <line
                key={n.id}
                x1={x(n.id)}
                x2={x(n.parent)}
                y1={y(n.id)}
                y2={y(n.parent)}
                stroke={path.has(n.id) ? "#ac91ff" : "#48435e"}
                strokeWidth={2}
              />
            ))}
            {nodes.map((n) => (
              <g
                key={n.id}
                onClick={() => pick(n.id)}
                onKeyDown={(event) => {
                  if (
                    event.key === "ArrowDown" ||
                    event.key === "ArrowLeft" ||
                    event.key === "ArrowRight" ||
                    event.key === "ArrowUp" ||
                    event.key === "End" ||
                    event.key === "Home"
                  ) {
                    event.preventDefault();
                    const next = getTreeNodeForKey(nodes, n.id, event.key);
                    pick(next);
                    nodeRefs.current[next]?.focus();
                  } else if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    pick(n.id);
                  }
                }}
                ref={(element) => {
                  nodeRefs.current[n.id] = element;
                }}
                role="button"
                tabIndex={node.id === n.id ? 0 : -1}
                aria-pressed={node.id === n.id}
                aria-label={`Node ${n.val}, depth ${n.y}${
                  n.parent >= 0 ? `, child of ${nodes[n.parent].val}` : ", root"
                }`}
                style={{ cursor: "pointer" }}
                transform={`translate(${x(n.id)},${y(n.id)})`}
              >
                <circle
                  r="16"
                  fill={node.id === n.id ? "#7651ed" : "#221e35"}
                  stroke={path.has(n.id) ? "#cab7ff" : "#8566e4"}
                  strokeWidth="1.5"
                />
                <text fill="white" textAnchor="middle" y="4.5" fontSize="13">
                  {n.val}
                </text>
              </g>
            ))}
          </svg>
        ) : (
          <span role="status">No tree nodes to display.</span>
        )}
      </div>
      {node && (
        <small aria-live="polite">
          {node.side}{" "}
          {node.parent >= 0 ? `child of ${nodes[node.parent].val}` : ""} · Depth{" "}
          {node.y}
        </small>
      )}
    </section>
  );
}
