import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isAdminEmail } from "@/lib/directory";
import { getStoredDemoSession } from "@/lib/auth";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function refreshAuth() {
      const demo = getStoredDemoSession();
      if (demo) {
        setSession(demo as unknown as Session);
        setLoading(false);
        return;
      }
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          setSession(data.session);
        } else {
          setSession(null);
        }
        setLoading(false);
      });
    }

    refreshAuth();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (next) {
        setSession(next);
      } else {
        const demo = getStoredDemoSession();
        setSession(demo ? (demo as unknown as Session) : null);
      }
      setLoading(false);
    });

    window.addEventListener("iqra-auth-changed", refreshAuth);

    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("iqra-auth-changed", refreshAuth);
    };
  }, []);

  const user: User | null = session?.user ?? null;

  return {
    session,
    user,
    loading,
    isAdmin: isAdminEmail(user?.email),
  };
}
