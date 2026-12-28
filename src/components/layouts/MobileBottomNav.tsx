import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { LayoutDashboard, BookOpen, Users, MapPin, Building2, CalendarDays, Star, Plane, MessageCircle, Route, Bell, User, Menu } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const adminNav: NavItem[] = [
  { label: 'Home', href: '/admin', icon: LayoutDashboard },
  { label: 'Hotels', href: '/admin/hotels', icon: Building2 },
  { label: 'Bookings', href: '/admin/bookings', icon: BookOpen },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Places', href: '/admin/destinations', icon: MapPin },
];

const clientNav: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Plan', href: '/dashboard/planner', icon: Route },
  { label: 'Trips', href: '/dashboard/itineraries', icon: Plane },
  { label: 'Bookings', href: '/dashboard/bookings', icon: CalendarDays },
];

const moreNav: NavItem[] = [
  { label: 'For You', href: '/dashboard/recommendations', icon: Star },
  { label: 'Destinations', href: '/dashboard/destinations', icon: MapPin },
  { label: 'Hotels', href: '/dashboard/hotels', icon: Building2 },
  { label: 'Assistant', href: '/dashboard/assistant', icon: MessageCircle },
  { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { label: 'Profile', href: '/dashboard/profile', icon: User },
];

const itemClass = (active: boolean) => cn('flex flex-1 flex-col items-center justify-center gap-1 min-h-14 text-xs', active ? 'text-primary font-medium' : 'text-muted-foreground');

export default function MobileBottomNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const admin = user?.role === 'admin';
  const isActive = (href: string) => (href === '/admin' || href === '/dashboard' ? pathname === href : pathname.startsWith(href));
  const inMore = !admin && moreNav.some(i => isActive(i.href));

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      {(admin ? adminNav : clientNav).map(item => (
        <Link key={item.href} to={item.href} aria-current={isActive(item.href) ? 'page' : undefined} className={itemClass(isActive(item.href))}>
          <item.icon className="w-5 h-5" />{item.label}
        </Link>
      ))}
      {!admin && (
        <>
          <button type="button" className={itemClass(inMore)} onClick={() => setOpen(true)} aria-haspopup="dialog"><Menu className="w-5 h-5" />More</button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <SheetHeader className="text-left"><SheetTitle>More</SheetTitle><SheetDescription className="sr-only">Other pages</SheetDescription></SheetHeader>
              <ul className="mt-2">
                {moreNav.map(item => (
                  <li key={item.href}>
                    <Link to={item.href} onClick={() => setOpen(false)} className={cn('flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm', isActive(item.href) ? 'bg-muted font-medium' : '')}>
                      <item.icon className="w-5 h-5 text-muted-foreground" />{item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </>
      )}
    </nav>
  );
}
