
import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string, companyName?: string, redirectAfterSignup?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [shouldRedirect, setShouldRedirect] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log("Auth state changed:", _event, session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      
      // If the user signs in, redirect to dashboard only if shouldRedirect is true
      if (_event === 'SIGNED_IN' && session && shouldRedirect) {
        navigate('/dashboard');
      }
      
      // Reset shouldRedirect flag after each auth event to default (true)
      if (_event !== 'INITIAL_SESSION') {
        setShouldRedirect(true);
      }
    });

    // Clean up subscription on unmount
    return () => subscription.unsubscribe();
  }, [navigate, shouldRedirect]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    // Redirect handled by auth state change listener
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/dashboard',
        queryParams: {
          // Indicate that the user accepts terms and privacy by using Google sign-in
          // This is for tracking purposes only as Google doesn't support custom checkboxes
          access_type: 'offline',
          prompt: 'consent'
        }
      }
    });
    if (error) throw error;
    // No need to navigate here as the redirect will be handled by Supabase
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string, companyName?: string, redirectAfterSignup = true) => {
    // Set the redirect flag based on the parameter
    setShouldRedirect(redirectAfterSignup);
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          company_name: companyName,
          terms_accepted: true, // Record that the user has accepted terms
        },
      },
    });
    if (error) throw error;
    
    // Redirection is now handled by the auth state change listener
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    navigate('/');
  };

  return (
    <AuthContext.Provider value={{ session, user, signIn, signUp, signOut, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
