/** Admin dashboard: every figure is computed by the API from the database. */
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import StatCard from '@/components/StatCard';
import { EmptyState, ErrorState } from '@/components/QueryState';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMinor } from '@/lib/format';
import { useAnalytics } from '@/hooks/useBookings';

export default function AdminDashboard() {
  const { data, isLoading, isError, refetch } = useAnalytics();
  if (isLoading) return <div className="space-y-4" role="status" aria-label="Loading"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div></div>;
  if (isError || !data) return <ErrorState message="We couldn't load the analytics." onRetry={() => refetch()} />;
  const totalBookings = Object.values(data.bookings_by_status).reduce((a, b) => a + b, 0);
  const statusData = Object.entries(data.bookings_by_status).map(([name, value]) => ({ name: name.replace('_', ' '), value }));

  const month = (m: string) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${m}-01T00:00:00Z`));
  const monthly = data.monthly.map(m => ({ ...m, month: month(m.month) }));

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div><h1 className="text-2xl font-display font-semibold text-foreground">Admin Dashboard</h1><p className="text-muted-foreground text-sm mt-1">Live figures from the database</p></div>
      <div className="space-y-2">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 [&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
          <StatCard title="Users" value={data.users} />
          <StatCard title="Hotels" value={data.hotels} />
          <StatCard title="Bookings" value={totalBookings} />
          <StatCard title="Confirmed revenue" value={formatMinor(data.confirmed_revenue_minor, data.currency)} />
          <StatCard title="Trips planned" value={data.itineraries} />
        </div>
        <p className="text-xs text-muted-foreground">Refunded {formatMinor(data.refunded_minor, data.currency)} · Future occupancy {data.future_occupancy_pct == null ? 'not available (no inventory yet)' : `${data.future_occupancy_pct}%`}</p>
        <p className="text-xs text-muted-foreground">{data.notes.join(' ')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-card rounded-xl border border-border/50 shadow-card p-4 lg:col-span-2" aria-label="Bookings per month">
          <h2 className="font-display font-semibold mb-3">Bookings per month</h2>
          {monthly.length === 0 ? <EmptyState title="No bookings yet" hint="Figures appear after the first booking." />
            // a single month is a number, not a chart
            : monthly.length === 1 ? <p className="text-sm text-muted-foreground"><span className="block text-2xl font-display font-semibold text-foreground">{monthly[0].bookings}</span>in {monthly[0].month}. A chart appears once there are two months to compare.</p>
            : <div style={{ height: 240 }}><ResponsiveContainer><BarChart data={monthly}><CartesianGrid vertical={false} stroke="hsl(var(--border))" /><XAxis dataKey="month" fontSize={12} tickLine={false} /><YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} width={32} /><Tooltip cursor={{ fill: 'hsl(var(--muted))' }} /><Bar dataKey="bookings" fill="hsl(var(--primary))" maxBarSize={48} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>}
        </section>
        <section className="bg-card rounded-xl border border-border/50 shadow-card p-4" aria-label="Bookings by status">
          <h2 className="font-display font-semibold mb-3">Bookings by status</h2>
          {statusData.length === 0 ? <EmptyState title="No bookings yet" /> : (
            <ul className="space-y-3 text-sm">
              {statusData.map(s => (
                <li key={s.name} className="space-y-1">
                  <div className="flex justify-between capitalize"><span>{s.name}</span><span className="font-medium">{s.value}</span></div>
                  <div className="h-1 rounded-full bg-muted" aria-hidden><div className="h-full rounded-full bg-primary" style={{ width: `${(s.value / totalBookings) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="bg-card rounded-xl border border-border/50 shadow-card p-4" aria-label="Top destinations">
        <h2 className="font-display font-semibold mb-3">Top destinations by confirmed bookings</h2>
        {data.top_destinations.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p>
          : <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-medium">Destination</th><th className="py-1 text-right font-medium">Bookings</th></tr></thead>
            <tbody>{data.top_destinations.map(d => <tr key={d.destination} className="border-t border-border/50"><td className="py-2">{d.destination}</td><td className="py-2 text-right font-medium">{d.bookings}</td></tr>)}</tbody></table>}
      </section>
    </div>
  );
}
