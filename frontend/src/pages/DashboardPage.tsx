import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Calendar,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  MapPin,
  MoreVertical,
  Radio,
  Settings,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { DashboardData, EventItem } from "@/types/event";
import { AppShell } from "@/components/AppShell";
import { CapacityBar } from "@/components/ui/CapacityBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TicketCard } from "@/components/ui/TicketCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getGreetingTime(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

function formatCountdown(dateStr: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  return `in ${diffDays} days`;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function EmptyIllustration({
  title,
  description,
  ctaLabel,
  ctaTo,
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaTo?: string;
}) {
  return (
    <Card className="rounded-xl">
      <CardContent className="py-12 flex flex-col items-center text-center space-y-3">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/20 text-indigo-600 dark:text-indigo-400">
          <div className="absolute inset-0 rounded-2xl bg-indigo-500/20 blur-xl" />
          <Ticket className="relative h-7 w-7" />
        </div>
        <div className="space-y-1 max-w-sm">
          <p className="font-display font-semibold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {ctaLabel && ctaTo && (
          <Link to={ctaTo} className="pt-1">
            <Button size="sm">
              {ctaLabel}
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardEventCard({
  event,
  onStatusChange,
}: {
  event: EventItem;
  onStatusChange: (eventId: number, action: "publish" | "close") => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  async function copyPublicLink() {
    const url = `${window.location.origin}/event/${event.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Public link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
    setMenuOpen(false);
  }

  return (
    <div className="glass-card group relative overflow-visible rounded-2xl shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between">
      <div>
        <div className="relative h-32 w-full overflow-hidden rounded-t-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-slate-900">
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-slate-950/70 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
            <Calendar className="h-3 w-3 text-indigo-300" />
            {event.eventDate}
          </span>
          <div className="absolute top-3 right-3">
            <StatusBadge status={event.status} className="shadow-sm" />
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-display font-semibold text-base text-foreground line-clamp-1">
              {event.name}
            </h3>
            <p className="text-xs text-muted-foreground">/event/{event.slug}</p>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">
              {event.venue || (event.mode === "ONLINE" ? "Online Event" : "Venue TBD")}
            </span>
          </div>

          <CapacityBar
            registered={event.registrationCount}
            max={event.maxRegistrations}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border bg-surface-raised/60 px-4 py-3 rounded-b-xl">
        <Link to={`/events/${event.id}`} className="flex-1">
          <Button size="sm" className="w-full">
            <Settings className="mr-1.5 h-3.5 w-3.5" />
            Manage
          </Button>
        </Link>

        <div className="relative">
          <Button
            size="sm"
            variant="outline"
            aria-label={`Actions for ${event.name}`}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </Button>

          {menuOpen && (
            <div
              className="absolute right-0 bottom-10 z-30 w-44 rounded-lg border border-border bg-card p-1 shadow-lg text-sm"
              role="menu"
            >
              {(event.status === "PUBLISHED" || event.status === "CLOSED") && (
                <Link
                  to={`/event/${event.slug}`}
                  target="_blank"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-foreground hover:bg-muted"
                  role="menuitem"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View page
                </Link>
              )}
              <button
                type="button"
                onClick={copyPublicLink}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-foreground hover:bg-muted"
                role="menuitem"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy link
              </button>
              {event.status === "DRAFT" && (
                <button
                  type="button"
                  onClick={() => {
                    onStatusChange(event.id, "publish");
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-muted"
                  role="menuitem"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Publish
                </button>
              )}
              {event.status === "PUBLISHED" && (
                <button
                  type="button"
                  onClick={() => {
                    onStatusChange(event.id, "close");
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-amber-600 dark:text-amber-400 hover:bg-muted"
                  role="menuitem"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Close
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [chartDays, setChartDays] = useState<14 | 30>(14);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardData>("/api/dashboard"),
  });

  const quickStatusMutation = useMutation({
    mutationFn: ({ eventId, action }: { eventId: number; action: "publish" | "close" }) =>
      apiFetch<EventItem>(`/api/events/${eventId}/${action}`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Event is now ${updated.status.toLowerCase()}`);
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Action failed");
    },
  });

  const displayedEvents =
    tab === "upcoming" ? data?.upcomingEvents ?? [] : data?.pastEvents ?? [];

  const nextEvent =
    data?.upcomingEvents
      .slice()
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0] ?? null;

  const chartData = (data?.dailyRegistrations ?? []).slice(-chartDays).map((p) => ({
    ...p,
    label: p.date.slice(5),
  }));

  return (
    <AppShell
      title={`${getGreetingTime()}, ${user?.name ?? "Organizer"}`}
      subtitle="Here is how your events and registrations are pacing."
    >
      <div className="space-y-8">
        {isLoading && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
            <div className="h-56 rounded-xl bg-muted animate-pulse" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {isError && (
          <Card className="border-destructive/40 rounded-xl">
            <CardContent className="pt-6 flex flex-col items-center gap-3 text-center">
              <p className="text-sm text-destructive">
                Failed to load dashboard: {error.message}
              </p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <TicketCard
                top={
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Total Events
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-foreground">
                        {data.totalEvents}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                      <Calendar className="h-5 w-5" />
                    </div>
                  </div>
                }
                bottom={
                  <span className="text-xs text-muted-foreground">
                    {data.upcomingEvents.length} upcoming &middot; {data.pastEvents.length} past
                  </span>
                }
              />

              <TicketCard
                top={
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Live Events
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-foreground">
                        {data.activeEvents}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                      <Radio className="h-5 w-5" />
                    </div>
                  </div>
                }
                bottom={
                  <span className="text-xs text-muted-foreground">
                    Published and accepting registrations
                  </span>
                }
              />

              <TicketCard
                top={
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Total Registrations
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-foreground">
                        {data.totalRegistrations}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                      <Users className="h-5 w-5" />
                    </div>
                  </div>
                }
                bottom={
                  <span className="text-xs text-muted-foreground">
                    Free tickets claimed across all events
                  </span>
                }
              />
            </div>

            {nextEvent ? (
              <div className="glass-card overflow-hidden rounded-2xl shadow-sm">
                <div className="grid md:grid-cols-12">
                  <div className="md:col-span-4 relative min-h-[160px] bg-gradient-to-br from-indigo-600 via-violet-600 to-slate-900">
                    {nextEvent.bannerUrl && (
                      <img
                        src={nextEvent.bannerUrl}
                        alt={nextEvent.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      Next Event &middot; {formatCountdown(nextEvent.eventDate)}
                    </span>
                  </div>

                  <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-display text-xl font-bold text-foreground">
                          {nextEvent.name}
                        </h2>
                        <StatusBadge status={nextEvent.status} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {nextEvent.eventDate} &middot;{" "}
                        {nextEvent.venue ||
                          (nextEvent.mode === "ONLINE" ? "Online Event" : "Venue TBD")}
                      </p>
                    </div>

                    <CapacityBar
                      registered={nextEvent.registrationCount}
                      max={nextEvent.maxRegistrations}
                    />

                    <div className="flex flex-wrap gap-2">
                      <Link to={`/events/${nextEvent.id}`}>
                        <Button size="sm">
                          <Settings className="mr-1.5 h-3.5 w-3.5" />
                          Manage Event
                        </Button>
                      </Link>
                      {(nextEvent.status === "PUBLISHED" ||
                        nextEvent.status === "CLOSED") && (
                        <Link to={`/event/${nextEvent.slug}`} target="_blank">
                          <Button size="sm" variant="outline">
                            <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                            View Public Page
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyIllustration
                title="No upcoming events scheduled"
                description="Create an event to design its landing page, configure free tickets, and start collecting registrations."
                ctaLabel="Create Your First Event"
                ctaTo="/events/new"
              />
            )}

            {/* Registrations Over Time Chart */}
            <Card className="glass-card rounded-2xl border-0">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base">Registrations Over Time</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Daily sign-ups across all your events
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-border bg-surface-raised p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setChartDays(14)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      chartDays === 14
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    14 days
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartDays(30)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      chartDays === 30
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    30 days
                  </button>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="count"
                        name="Registrations"
                        stroke="#6366f1"
                        strokeWidth={2}
                        fill="url(#regGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <section id="events" className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={tab === "upcoming" ? "default" : "ghost"}
                    onClick={() => setTab("upcoming")}
                  >
                    Upcoming ({data.upcomingEvents.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={tab === "past" ? "default" : "ghost"}
                    onClick={() => setTab("past")}
                  >
                    Past ({data.pastEvents.length})
                  </Button>
                </div>
              </div>

              {displayedEvents.length === 0 ? (
                <EmptyIllustration
                  title={
                    tab === "upcoming"
                      ? "No upcoming events"
                      : "No past events yet"
                  }
                  description={
                    tab === "upcoming"
                      ? "Launch a new event from the sidebar to see it here."
                      : "Completed events will appear here after their event date."
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedEvents.map((event) => (
                    <DashboardEventCard
                      key={event.id}
                      event={event}
                      onStatusChange={(eventId, action) =>
                        quickStatusMutation.mutate({ eventId, action })
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Recent Registrations
              </h2>
              {data.recentRegistrations.length === 0 ? (
                <EmptyIllustration
                  title="No registrations yet"
                  description="Once attendees claim free tickets on your published event pages, they will appear here."
                />
              ) : (
                <Card className="rounded-xl overflow-hidden">
                  <CardContent className="p-0 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-border bg-surface-raised text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Attendee</th>
                          <th className="px-4 py-3">Code</th>
                          <th className="px-4 py-3">Event</th>
                          <th className="px-4 py-3">Ticket</th>
                          <th className="px-4 py-3 text-right">When</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {data.recentRegistrations.map((reg) => (
                          <tr key={reg.id} className="hover:bg-muted/40">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                  {reg.email.slice(0, 2).toUpperCase()}
                                </span>
                                <span className="font-medium text-foreground">
                                  {reg.email}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                              {reg.registrationCode}
                            </td>
                            <td className="px-4 py-3">
                              <Link
                                to={`/events/${reg.eventId}`}
                                className="text-primary hover:underline font-medium"
                              >
                                {reg.eventName}
                              </Link>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {reg.ticketCategoryName}
                            </td>
                            <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                              {formatRelativeTime(reg.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
