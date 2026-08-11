function colorFor(rate: number) {
  if (rate <= 0) return "#f3f4f6";
  if (rate < 0.34) return "#c7d2fe";
  if (rate < 0.67) return "#818cf8";
  if (rate < 1) return "#4f46e5";
  return "#3730a3";
}

export default function Heatmap({ cells }: { cells: { date: string; rate: number }[] }) {
  const weeks: { date: string; rate: number }[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <div className="flex gap-1 overflow-x-auto pb-2">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex flex-col gap-1">
          {week.map((cell) => (
            <div
              key={cell.date}
              title={`${cell.date}: ${Math.round(cell.rate * 100)}%`}
              className="h-3 w-3 rounded-sm"
              style={{ backgroundColor: colorFor(cell.rate) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
