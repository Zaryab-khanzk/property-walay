"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseUser, UserProfile } from "@/types/user";

interface UseUserProfileReturn {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const UserProfileContext = createContext<UseUserProfileReturn | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const userIdRef = useRef<string | null>(null);
  const supabase = useMemo(() => createClient(), []);

  const loadProfile = useCallback(
    async (userId: string) => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (userIdRef.current !== userId) return;
        if (error) throw error;
        setProfile(data);
      } catch (error) {
        if (userIdRef.current === userId) {
          console.error("Error fetching user profile:", error);
          setProfile(null);
        }
      }
    },
    [supabase]
  );

  const refresh = useCallback(async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error) throw error;

    const currentUser = session?.user ?? null;
    userIdRef.current = currentUser?.id ?? null;
    setUser(currentUser);

    if (currentUser) {
      await loadProfile(currentUser.id);
    } else {
      setProfile(null);
    }
  }, [loadProfile, supabase]);

  useEffect(() => {
    let mounted = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      const currentUser = session?.user ?? null;
      const previousUserId = userIdRef.current;
      userIdRef.current = currentUser?.id ?? null;
      setUser(currentUser);
      setLoading(false);

      if (!currentUser) {
        setProfile(null);
        return;
      }

      if (previousUserId !== currentUser.id || event === "USER_UPDATED") {
        setProfile(null);
        queueMicrotask(() => {
          if (mounted && userIdRef.current === currentUser.id) {
            void loadProfile(currentUser.id);
          }
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
      userIdRef.current = null;
    };
  }, [loadProfile, supabase]);

  const value = useMemo(
    () => ({ user, profile, loading, refresh }),
    [user, profile, loading, refresh]
  );

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile(): UseUserProfileReturn {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error("useUserProfile must be used within UserProfileProvider");
  }
  return context;
}
