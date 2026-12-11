import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface OrganizationUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  logoUrl: string | null;
  description: string | null;
  active: boolean;
  role: "ORG" | "ADMIN";
  createdAt: string;
}

interface AuthContextValue {
  user: OrganizationUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<OrganizationUser>;
  signup: (formData: FormData) => Promise<OrganizationUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_HINT_KEY = "eventcraft-has-session";

function isPublicPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname.startsWith("/event/")
  );
}

function shouldFetchSession(): boolean {
  try {
    if (localStorage.getItem(SESSION_HINT_KEY) === "1") return true;
    return !isPublicPath(window.location.pathname);
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const shouldFetch = shouldFetchSession();

  const { data: user = null, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    enabled: shouldFetch,
    queryFn: async () => {
      try {
        const org = await apiFetch<OrganizationUser>("/api/auth/me");
        try {
          localStorage.setItem(SESSION_HINT_KEY, "1");
        } catch {}
        return org;
      } catch {
        try {
          localStorage.removeItem(SESSION_HINT_KEY);
        } catch {}
        return null;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  async function login(email: string, password: string) {
    const org = await apiFetch<OrganizationUser>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    try {
      localStorage.setItem(SESSION_HINT_KEY, "1");
    } catch {}
    queryClient.setQueryData(["auth", "me"], org);
    return org;
  }

  async function signup(formData: FormData) {
    const org = await apiFetch<OrganizationUser>("/api/auth/signup", {
      method: "POST",
      body: formData,
    });
    try {
      localStorage.setItem(SESSION_HINT_KEY, "1");
    } catch {}
    queryClient.setQueryData(["auth", "me"], org);
    return org;
  }

  async function logout() {
    await apiFetch<void>("/api/auth/logout", { method: "POST" });
    try {
      localStorage.removeItem(SESSION_HINT_KEY);
    } catch {}
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
