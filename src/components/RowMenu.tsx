import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export interface RowAction { label: string; onSelect: () => void; destructive?: boolean; disabled?: boolean }

/** Secondary and destructive actions for one record, kept behind a single button. */
export default function RowMenu({ label, actions }: { label: string; actions: RowAction[] }) {
  return (
    // not modal: several of these actions open a dialog, which must be able to take focus
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0" aria-label={label}><MoreHorizontal className="w-4 h-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map(a => (
          <DropdownMenuItem key={a.label} disabled={a.disabled} onSelect={a.onSelect} className={a.destructive ? 'text-destructive focus:text-destructive' : ''}>{a.label}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
