import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Ticket,
  UserCircle,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuroraBackground } from "@/components/ui/AuroraBackground";

interface AppShellProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/dashboard#events", label: "My Events", icon: Ticket, exact: false },
  { to: "/events/new", label: "Create Event", icon: PlusCircle, exact: true },
  { to: "/profile", label: "Profile", icon: UserCircle, exact: true },
];

export function AppShell({ title, subtitle, action, children }: AppShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  function isActive(to: string) {
    if (to === "/dashboard#events") {
      return location.pathname === "/dashboard" && location.hash === "#events";
    }
    if (to === "/dashboard") {
      return location.pathname === "/dashboard" && location.hash !== "#events";
    }
    return location.pathname.startsWith(to);
  }

  const initials = (user?.name || "O")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200">
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800/80">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 font-display font-bold text-white tracking-tight"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <CalendarDays className="h-4 w-4" />
          </span>
          {(!collapsed || isMobile) && <span className="text-lg">EventCraft</span>}
        </Link>

        {isMobile ? (
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            className="hidden lg:inline-flex rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-gradient-to-r from-indigo-500/20 to-violet-500/15 text-white"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
              )}
              title={collapsed && !isMobile ? item.label : undefined}
            >
              {active && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-gradient-to-b from-indigo-400 to-violet-500"
                  aria-hidden="true"
                />
              )}
              <Icon className={cn("h-4 w-4 shrink-0", active && "text-indigo-400")} />
              {(!collapsed || isMobile) && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-3 space-y-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg bg-slate-900/70 p-2",
            collapsed && !isMobile && "justify-center"
          )}
        >
          {user?.logoUrl ? (
            <img
              src={user.logoUrl}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-700"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600/30 text-xs font-semibold text-indigo-200 border border-indigo-500/40">
              {initials}
            </div>
          )}
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          )}
        </div>

        {(!collapsed || isMobile) && (
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-400">Theme</span>
            <ThemeToggle className="bg-slate-900 border-slate-700" />
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className={cn(
            "w-full text-slate-300 hover:bg-slate-800 hover:text-white",
            collapsed && !isMobile ? "justify-center px-0" : "justify-start"
          )}
        >
          <LogOut className={cn("h-4 w-4 shrink-0", (!collapsed || isMobile) && "mr-2")} />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200",
          collapsed ? "w-[72px]" : "w-[260px]"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[260px] h-full shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="relative isolate sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur overflow-hidden">
          <AuroraBackground intensity="subtle" className="opacity-45" />
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                className="lg:hidden rounded-md p-2 text-muted-foreground hover:bg-muted"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-bold text-foreground">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-muted-foreground">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {action}
              <ThemeToggle compact />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
