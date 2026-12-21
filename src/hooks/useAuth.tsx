import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Keep the same session object when nothing changed, so returning to the tab does not reload every page.
        setSession((prev) => (prev?.access_token === session?.access_token ? prev : session));
        setLoading(false);
        if (event === "TOKEN_REFRESHED" && !session) {
          // refresh failed → force redirect
          supabase.auth.signOut();
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error || !session) {
        setSession(null);
      } else {
        setSession((prev) => (prev?.access_token === session.access_token ? prev : session));
      }
      setLoading(false);
    });

    // Listen for JWT expired errors globally
    const handleJwtExpired = (e: any) => {
      const msg = e?.reason?.message || e?.message || "";
      if (typeof msg === "string" && (msg.includes("JWT expired") || msg.includes("invalid JWT"))) {
        supabase.auth.signOut();
      }
    };
    window.addEventListener("unhandledrejection", handleJwtExpired);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("unhandledrejection", handleJwtExpired);
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // The user object stays the same across token refreshes: pages reload their data only when the account changes.
  const userId = session?.user?.id ?? null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const user = useMemo(() => session?.user ?? null, [userId]);
  const value = useMemo(() => ({ session, user, loading, signOut }), [session, user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
