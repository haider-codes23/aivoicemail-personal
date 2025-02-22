
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Add a small delay to allow session to be restored
    const checkSession = setTimeout(() => {
      if (!session) {
        console.log("No session found, redirecting to auth");
        navigate('/auth');
      }
    }, 100);

    return () => clearTimeout(checkSession);
  }, [session, navigate]);

  // Show nothing while checking session
  if (!session) return null;

  return <>{children}</>;
}
