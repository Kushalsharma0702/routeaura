import { useState } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api/client';
import { useAdminUpdateUser, useAdminUsers } from '@/hooks/useUsers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import RowMenu from '@/components/RowMenu';
import { formatDate } from '@/lib/format';

export default function ManageUsers() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useAdminUsers(search, page);
  const update = useAdminUpdateUser();

  const run = (id: string, patch: { role?: 'traveler' | 'admin'; is_active?: boolean }, ok: string) =>
    update.mutate({ id, ...patch }, {
      onSuccess: () => toast.success(ok),
      onError: e => toast.error(e instanceof ApiError ? e.message : 'Update failed'),
    });

  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <div>
        <h1 className="text-2xl font-display font-semibold text-foreground">Users</h1>
        <p className="text-sm text-muted-foreground mt-1">{data ? `${data.total} registered users` : 'Loading users…'}</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input aria-label="Search users" placeholder="Search name or email…" value={search} className="pl-9"
          onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map(i => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      )}
      {isError && (
        <div className="rounded-xl border border-border/50 p-6 text-sm">
          Could not load users. <Button variant="link" onClick={() => refetch()}>Retry</Button>
        </div>
      )}
      {data && data.items.length === 0 && <p className="text-sm text-muted-foreground">No users match your search.</p>}

      {data && data.items.length > 0 && (
        <div className="bg-card rounded-xl border border-border/50 shadow-card">
          <table className="block w-full text-sm md:table">
            <thead className="hidden md:table-header-group"><tr className="text-left text-xs text-muted-foreground border-b border-border/50">
              <th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Joined</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody className="block md:table-row-group">
              {data.items.map(u => {
                const isSelf = u.id === me?.id;
                return (
                  <tr key={u.id} aria-label={u.full_name} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-4 border-b border-border/50 last:border-0 md:table-row md:p-0">
                    <td className="font-medium text-card-foreground md:px-4 md:py-3">{u.full_name}{u.phone && <span className="block text-xs font-normal text-muted-foreground">{u.phone}</span>}</td>
                    <td className="row-start-2 break-all text-muted-foreground md:px-4 md:py-3 md:text-foreground">{u.email}</td>
                    <td className="row-start-3 capitalize md:px-4 md:py-3">{u.role}<span className={`normal-case md:hidden ${u.is_active ? 'text-muted-foreground' : 'text-destructive'}`}> · {u.is_active ? 'Active' : 'Disabled'}</span></td>
                    <td className={`hidden md:table-cell md:px-4 md:py-3 ${u.is_active ? '' : 'text-destructive'}`}>{u.is_active ? 'Active' : 'Disabled'}</td>
                    <td className="hidden md:table-cell md:px-4 md:py-3 whitespace-nowrap">{formatDate(u.created_at)}</td>
                    <td className="col-start-2 row-start-1 justify-self-end md:px-4 md:py-2 md:text-right">
                      {isSelf ? <span className="text-xs text-muted-foreground">You</span> : (
                        <RowMenu label={`Actions for ${u.full_name}`} actions={[
                          { label: u.role === 'admin' ? 'Remove admin' : 'Make admin', disabled: update.isPending,
                            onSelect: () => run(u.id, { role: u.role === 'admin' ? 'traveler' : 'admin' }, u.role === 'admin' ? 'Admin rights removed' : 'User promoted to admin') },
                          { label: u.is_active ? 'Disable' : 'Enable', destructive: u.is_active, disabled: update.isPending,
                            onSelect: () => run(u.id, { is_active: !u.is_active }, u.is_active ? 'User disabled' : 'User enabled') },
                        ]} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data && pages > 1 && (
        <div className="flex items-center gap-3">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
          <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
