// The numbers on an account page
export function AccountStatsGrid({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="raised-card p-5"
        >
          <div className="text-xs font-semibold text-muted-foreground">
            {stat.label}
          </div>
          <div className="mt-3 text-2xl font-semibold">
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}
