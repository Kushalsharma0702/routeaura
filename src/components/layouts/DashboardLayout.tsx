/**
 * DashboardLayout Component
 * 
 * Main layout wrapper for all dashboard pages (both admin and client)
 * 
 * Features:
 * - Responsive sidebar (desktop) and bottom nav (mobile)
 * - Role-based navigation (different menus for admin vs client)
 * - User profile dropdown
 * - Active link highlighting
 * - Smooth animations and transitions
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Compass, LayoutDashboard, BookOpen, Users, MapPin, Menu, X, LogOut, User, ChevronDown, CalendarDays, Bell, Star, Route, Plane, Building2, MessageCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import MobileBottomNav from './MobileBottomNav';
import NotificationBell from './NotificationBell';
import ThemeToggle from '@/components/ThemeToggle';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

// Navigation items for admin users
const adminNav: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Hotels', href: '/admin/hotels', icon: Building2 },
  { label: 'Bookings', href: '/admin/bookings', icon: BookOpen },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Destinations', href: '/admin/destinations', icon: MapPin },
];

// Navigation items for regular users
const clientNav: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'For You', href: '/dashboard/recommendations', icon: Star },
  { label: 'Plan a Trip', href: '/dashboard/planner', icon: Route },
  { label: 'My Trips', href: '/dashboard/itineraries', icon: Plane },
  { label: 'Destinations', href: '/dashboard/destinations', icon: MapPin },
  { label: 'Hotels', href: '/dashboard/hotels', icon: Building2 },
  { label: 'My Bookings', href: '/dashboard/bookings', icon: CalendarDays },
  { label: 'Assistant', href: '/dashboard/assistant', icon: MessageCircle },
  { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { label: 'Profile', href: '/dashboard/profile', icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Choose navigation items based on user role
  const navItems = user?.role === 'admin' ? adminNav : clientNav;

  // Handle user logout and redirect to login page
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Check if a navigation link is currently active
  const isActive = (href: string) => {
    if (href === '/admin' || href === '/dashboard') return location.pathname === href;
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 flex-col bg-sidebar fixed inset-y-0 left-0 z-30">
        <div className="p-6">
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Compass className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="text-lg font-display font-semibold text-sidebar-foreground">RouteAura</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href} to={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-sm font-semibold text-primary-foreground">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name}</p>
              <p className="text-xs text-sidebar-muted truncate capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 lg:ml-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 bg-card border-b border-border/50">
          <div className="flex items-center justify-between h-14 sm:h-16 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              {/* Mobile logo */}
              <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex lg:hidden items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                  <Compass className="w-4 h-4 text-accent-foreground" />
                </div>
                <span className="text-base font-display font-semibold text-foreground">RouteAura</span>
              </Link>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              {user?.role !== 'admin' && <NotificationBell />}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2 sm:px-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-semibold text-primary-foreground">
                      {user?.name?.charAt(0)}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium">{user?.name}</span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground hidden sm:block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="text-xs text-muted-foreground">{user?.email}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0 p-4 lg:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Pill Nav */}
      <MobileBottomNav />
    </div>
  );
}
