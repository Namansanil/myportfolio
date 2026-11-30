import { useMemo } from 'react';

/**
 * Always-on backdrop: soft color fields behind the canvas. When WebGL is off or
 * the visitor prefers reduced motion, it also draws a still neural-net poster
 * so the page keeps its identity without any animation.
 */
export default function StaticBackdrop({ showNodes }: { showNodes: boolean }) {
  const { nodes, edges } = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const nodes = Array.from({ length: 70 }, () => {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 300;
      return { x: 700 + Math.cos(a) * r * 1.25, y: 420 + Math.sin(a) * r * 0.85, s: 1 + rnd() * 2.2 };
    });
    const edges: [number, number][] = [];
    nodes.forEach((n, i) => {
      nodes.forEach((m, j) => {
        if (j <= i) return;
        if (Math.hypot(n.x - m.x, n.y - m.y) < 95) edges.push([i, j]);
      });
    });
    return { nodes, edges };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 70% 35%, rgba(15,118,110,0.07), transparent 70%), radial-gradient(50% 45% at 20% 80%, rgba(109,40,217,0.07), transparent 70%), #f4f2ec',
        }}
      />
      {showNodes && (
        <svg className="absolute inset-0 h-full w-full opacity-70" viewBox="0 0 1400 840" preserveAspectRatio="xMidYMid slice">
          {edges.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="rgba(15,118,110,0.22)" strokeWidth="0.8" />
          ))}
          {nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={n.s} fill={i % 5 === 0 ? '#3d35f5' : i % 2 ? '#6d28d9' : '#0f766e'} />
          ))}
        </svg>
      )}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 90% at 50% 50%, transparent 60%, rgba(228,225,216,0.7))' }} />
    </div>
  );
}
