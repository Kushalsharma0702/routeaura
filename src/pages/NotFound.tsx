import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';

const NotFound = () => {
  const { isAuthenticated } = useAuth();
  const message = (
    <div className="space-y-2 py-16 text-center">
      <h1 className="text-2xl font-display font-semibold text-foreground">Page not found</h1>
      <p className="text-sm text-muted-foreground">The address may be wrong, or the page has moved</p>
      <Link to="/" className="inline-block text-sm text-primary underline">Go to home</Link>
    </div>
  );
  return isAuthenticated ? <DashboardLayout>{message}</DashboardLayout> : <main className="min-h-screen flex items-center justify-center">{message}</main>;
};

export default NotFound;
