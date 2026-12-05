import { create } from "zustand";
import type { PublicUser } from "@/lib/types";
import { api } from "../api";

/**
 * Client view of the session, loaded from /api/v1/auth/me so storefront pages
 * can stay statically rendered. The server remains the authority.
 */
type SessionState = {
  user: PublicUser | null;
  status: "idle" | "loading" | "ready";
  load: () => Promise<void>;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (input: { name: string; email: string; phone?: string; password: string }) => Promise<PublicUser>;
  logout: () => Promise<void>;
};

export const useSession = create<SessionState>()((set, get) => ({
  user: null,
  status: "idle",
  load: async () => {
    if (get().status !== "idle") return;
    set({ status: "loading" });
    try {
      set({ user: await api<PublicUser | null>("/auth/me"), status: "ready" });
    } catch {
      set({ user: null, status: "ready" });
    }
  },
  login: async (email, password) => {
    const user = await api<PublicUser>("/auth/login", { json: { email, password } });
    set({ user, status: "ready" });
    return user;
  },
  register: async (input) => {
    const user = await api<PublicUser>("/auth/register", { json: input });
    set({ user, status: "ready" });
    return user;
  },
  logout: async () => {
    await api("/auth/logout", { method: "POST" });
    set({ user: null, status: "ready" });
  },
}));
