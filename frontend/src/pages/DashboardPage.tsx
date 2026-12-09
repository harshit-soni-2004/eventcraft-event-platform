import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  Radio,
  Settings,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { DashboardData, EventItem } from "@/types/event";
import { AppShell } from "@/components/AppShell";
import { CapacityBar } from "@/components/ui/CapacityBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TicketCard } from "@/components/ui/TicketCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/20 text-indigo-600">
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

function DashboardEventCard({ event }: { event: EventItem }) {
  return (
    <div className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between">
      <div>
        <div className="relative h-32 w-full overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-slate-900">
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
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

          <div className="space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>{event.eventDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">
                {event.venue || (event.mode === "ONLINE" ? "Online Event" : "Venue TBD")}
              </span>
            </div>
          </div>

          <CapacityBar
            registered={event.registrationCount}
            max={event.maxRegistrations}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border bg-surface-raised/60 px-4 py-3">
        <Link to={`/events/${event.id}`} className="flex-1">
          <Button size="sm" className="w-full">
            <Settings className="mr-1.5 h-3.5 w-3.5" />
            Manage
          </Button>
        </Link>
        {(event.status === "PUBLISHED" || event.status === "CLOSED") && (
          <Link to={`/event/${event.slug}`} target="_blank">
            <Button size="sm" variant="outline" title="View public page">
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardData>("/api/dashboard"),
  });

  const displayedEvents =
    tab === "upcoming" ? data?.upcomingEvents ?? [] : data?.pastEvents ?? [];

  const nextEvent =
    data?.upcomingEvents
      .slice()
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0] ?? null;

  return (
    <AppShell
      title={`Welcome back, ${user?.name ?? "Organizer"}`}
      subtitle="Here is what is happening across your events today."
    >
      <div className="space-y-8">
        {isLoading && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
            <div className="h-44 rounded-xl bg-muted animate-pulse" />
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
              <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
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

            <section id="events" className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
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
                    <DashboardEventCard key={event.id} event={event} />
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
