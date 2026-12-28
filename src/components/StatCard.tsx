/** A label and a figure. Used on both dashboards. */
export default function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-card rounded-xl border border-border/50 p-4 shadow-card">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-1 text-2xl font-display font-semibold text-card-foreground">{value}</p>
    </div>
  );
}
