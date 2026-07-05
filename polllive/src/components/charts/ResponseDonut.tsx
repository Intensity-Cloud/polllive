import { PieChart, Pie, Cell } from "recharts";

export function ResponseDonut({ answered, total, size = 96 }: { answered: number; total: number; size?: number }) {
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const data = [
    { name: "answered", value: answered },
    { name: "remaining", value: Math.max(total - answered, 0) },
  ];

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <PieChart width={size} height={size}>
        <Pie
          data={data}
          dataKey="value"
          innerRadius={size * 0.34}
          outerRadius={size * 0.48}
          startAngle={90}
          endAngle={-270}
          isAnimationActive
          animationDuration={700}
          animationEasing="ease-out"
          stroke="none"
        >
          <Cell fill="#5B5FEF" />
          <Cell fill="#8b8da84d" />
        </Pie>
      </PieChart>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-lg font-bold text-ink-900 dark:text-paper-100">{pct}%</span>
      </div>
    </div>
  );
}
