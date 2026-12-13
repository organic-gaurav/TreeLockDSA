export type Point = {
  id: number;
  x: number;
  y: number;
  val: number;
  parent: number;
  side: string;
};
export function layout(a: (number | null)[]) {
  const nodes: Point[] = [];
  if (a[0] == null) return nodes;
  nodes.push({ id: 0, val: a[0], x: 0, y: 0, parent: -1, side: "Root" });
  let next = 1;
  const children: number[][] = [];
  for (let i = 0; i < nodes.length; i++) {
    children[i] = [-1, -1];
    for (let k = 0; k < 2; k++) {
      const v = a[next++];
      if (v != null) {
        children[i][k] = nodes.length;
        nodes.push({
          id: nodes.length,
          x: 0,
          y: nodes[i].y + 1,
          val: v,
          parent: i,
          side: k ? "Right" : "Left",
        });
      }
    }
  }
  let col = 0;
  function visit(i: number) {
    if (i < 0) return;
    visit(children[i][0]);
    nodes[i].x = col++;
    visit(children[i][1]);
  }
  visit(0);
  return nodes;
}
