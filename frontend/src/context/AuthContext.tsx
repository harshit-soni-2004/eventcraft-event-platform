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

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user = null, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        return await apiFetch<OrganizationUser>("/api/auth/me");
      } catch {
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
    queryClient.setQueryData(["auth", "me"], org);
    return org;
  }

  async function signup(formData: FormData) {
    const org = await apiFetch<OrganizationUser>("/api/auth/signup", {
      method: "POST",
      body: formData,
    });
    queryClient.setQueryData(["auth", "me"], org);
    return org;
  }

  async function logout() {
    await apiFetch<void>("/api/auth/logout", { method: "POST" });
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
