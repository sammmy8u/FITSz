import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ProfileRow } from './db';

/**
 * One shared sign-in for /admin and /vendor.
 * The sign-in itself is stored by Supabase in this browser for the whole domain,
 * so someone signed in on the shop is also signed in here - no second login.
 * What a person can DO is decided by their role, enforced by the database (RLS).
 */
interface SessionValue {
  configured: boolean;
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: ProfileRow | null;
  signIn: (email: string, password: string) => Promise<string | null>; // returns error text or null
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const Ctx = createContext<SessionValue | null>(null);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  const loadProfile = useCallback(async (id: string | null) => {
    if (!id) {
      setProfile(null);
      return;
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    if (error) console.warn('Could not load profile:', error.message);
    setProfile((data as ProfileRow) || null);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
      setEmail(session?.user?.email ?? null);
      await loadProfile(session?.user?.id ?? null);
      if (active) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setEmail(session?.user?.email ?? null);
      // never await supabase calls directly inside this callback (can deadlock) - defer
      setTimeout(() => {
        loadProfile(session?.user?.id ?? null);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (mail: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: mail.trim(), password });
    return error ? error.message : null;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setEmail(null);
    setProfile(null);
  };

  const refreshProfile = async () => loadProfile(userId);

  return (
    <Ctx.Provider
      value={{ configured: isSupabaseConfigured, loading, userId, email, profile, signIn, signOut, refreshProfile }}
    >
      {children}
    </Ctx.Provider>
  );
};

export const useSession = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used inside <SessionProvider>');
  return v;
};
