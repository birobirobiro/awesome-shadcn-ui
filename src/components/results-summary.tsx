interface ResultsSummaryProps {
  startIndex: number;
  visibleCount: number;
  total: number;
  label: string;
}

export function ResultsSummary({
  startIndex,
  visibleCount,
  total,
  label,
}: ResultsSummaryProps) {
  const first = visibleCount ? startIndex + 1 : 0;
  const last = visibleCount ? startIndex + visibleCount : 0;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-(length:--text-small) text-muted-foreground">
      <span className="font-mono tabular-nums">
        Showing {first} to {last} of {total}
      </span>
      <span>{label}</span>
    </div>
  );
}
