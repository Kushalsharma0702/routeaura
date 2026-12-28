import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function ThemeToggle() {
  const { theme = 'system', setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="w-9 h-9" aria-label="Colour theme">
          <Sun className="w-5 h-5 text-muted-foreground dark:hidden" />
          <Moon className="hidden w-5 h-5 text-muted-foreground dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          <DropdownMenuRadioItem value="light" className="gap-2"><Sun className="w-4 h-4" />Light</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark" className="gap-2"><Moon className="w-4 h-4" />Dark</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" className="gap-2"><Monitor className="w-4 h-4" />System</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
