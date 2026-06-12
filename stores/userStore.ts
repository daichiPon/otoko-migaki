import { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { supabase } from "../services/supabase";
import { UserProfile } from "../types";

interface UserStore {
  session: Session | null;
  profile: UserProfile | null;
  authReady: boolean;
  init: () => void;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsConfirm: boolean }>;
  signOut: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  session: null,
  profile: null,
  authReady: false,

  init: () => {
    supabase.auth.getSession().then(({ data }) => {
      set({ session: data.session, authReady: true });
      if (data.session) get().refreshProfile();
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session });
      if (session) get().refreshProfile();
      else set({ profile: null });
    });
  },

  refreshProfile: async () => {
    const userId = get().session?.user.id;
    if (!userId) return;
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (data) set({ profile: data as UserProfile });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return error ? error.message : null;
  },

  signUp: async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: error.message, needsConfirm: false };
    // メール確認が有効な場合 session は null で返る
    return { error: null, needsConfirm: !data.session };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ profile: null });
  },
}));
