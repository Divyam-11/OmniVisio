import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

type Role = "student" | "admin";
type Profile = {
  id: string;
  email?: string;
  full_name?: string;
  role?: string | null;
  roles?: string[] | null;
  enrollment?: string | null;
  subsection?: string | null;
};

function profileFromUser(user: User): Profile {
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    email: user.email,
    full_name: typeof metadata.full_name === "string" ? metadata.full_name : undefined,
    role: typeof metadata.role === "string" ? metadata.role : null,
    roles: Array.isArray(metadata.roles)
      ? metadata.roles.map((value) => String(value))
      : null,
    enrollment: typeof metadata.enrollment === "string" ? metadata.enrollment : null,
    subsection: typeof metadata.subsection === "string" ? metadata.subsection : null,
  };
}

function normalizeProfileRoles(profile: Profile | null): Role[] {
  if (!profile) {
    return [];
  }

  if (Array.isArray(profile.roles) && profile.roles.length > 0) {
    const normalized = profile.roles
      .map((value) => String(value).toLowerCase().trim())
      .filter((value): value is Role => value === "student" || value === "admin");
    return Array.from(new Set(normalized));
  }

  const fallback = String(profile.role || "student").toLowerCase().trim();
  return fallback === "admin" ? ["admin"] : ["student"];
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setProfile(profileFromUser(session.user));
        fetchProfile(session.user.id);
      }
      else setLoading(false);
    });

    // Listen for changes on auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setProfile(profileFromUser(session.user));
        fetchProfile(session.user.id);
      }
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(uid: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile doesn't exist, we might need to create it if it's a new user
          // This can happen if signup happened but profile creation failed
          console.warn("Profile not found for user:", uid);
          return null;
        }
        if (error.code === '42501') {
          // Keep using JWT metadata fallback profile until grants are fixed.
          console.warn("Profile read blocked by DB permission; using metadata fallback");
          return profile;
        }
        throw error;
      }
      setProfile(data as Profile);
      return data as Profile;
    } catch (err: any) {
      console.error("Error fetching profile:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.user) {
        setProfile(profileFromUser(data.user));
        await fetchProfile(data.user.id);
      }
    } catch (err: any) {
      console.error("Sign in failed:", err);
      setError(err.message || "Failed to sign in");
      setLoading(false);
      throw err;
    }
  };

  const signUp = async (email: string, password: string, metadata: any = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });

      if (error) throw error;

      // Profile is now created automatically via Supabase Trigger handle_new_user()
      // We just need to ensure the profile exists before returning
      // We might need a small retry or wait if the trigger is slow, but usually it's instant
      let retryCount = 0;
      let fetchedProfile = null;
      if (data.user) {
        while (retryCount < 3 && !fetchedProfile) {
          fetchedProfile = await fetchProfile(data.user.id);
          if (!fetchedProfile) {
            await new Promise(resolve => setTimeout(resolve, 500));
            retryCount++;
          }
        }
      }
      
      // Keep profile table consistent with requested metadata.
      if (data.user && Object.keys(metadata).length > 0) {
        await supabase.from('profiles').update(metadata).eq('id', data.user.id);
        await fetchProfile(data.user.id);
      }
    } catch (err: any) {
      console.error("Sign up failed:", err);
      setError(err.message || "Failed to create account");
      setLoading(false);
      throw err;
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
    } catch (err: any) {
      console.error("Sign out failed:", err);
      setError(err.message || "Failed to sign out");
    } finally {
      setLoading(false);
    }
  };

  const roles = useMemo(() => normalizeProfileRoles(profile), [profile]);
  const hasRole = useCallback((role: Role) => roles.includes(role), [roles]);
  const defaultRoute = useMemo(() => (roles.includes("admin") ? "/admin" : "/dashboard"), [roles]);

  return { user, profile, loading, error, roles, hasRole, defaultRoute, signIn, signUp, signOut };
}
