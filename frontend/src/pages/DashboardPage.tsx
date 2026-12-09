import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Calendar,
  ExternalLink,
  MapPin,
  Plus,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { DashboardData, EventItem, EventStatus } from "@/types/event";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function statusBadgeVariant(status: EventStatus) {
  switch (status) {
    case "PUBLISHED":
      return "success";
    case "DRAFT":
      return "secondary";
    case "CLOSED":
      return "warning";
    case "CANCELLED":
      return "destructive";
  }
}

function EventCard({ event }: { event: EventItem }) {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <CardTitle className="text-base">{event.name}</CardTitle>
            <p className="text-xs text-muted-foreground">/event/{event.slug}</p>
          </div>
          <Badge variant={statusBadgeVariant(event.status)}>{event.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="space-y-1 text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{event.eventDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {event.venue || (event.mode === "ONLINE" ? "Online Event" : "TBD")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0" />
            <span>
              {event.registrationCount} registration
              {event.registrationCount === 1 ? "" : "s"}
              {event.maxRegistrations ? ` / ${event.maxRegistrations}` : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <Link to={`/events/${event.id}`} className="flex-1">
            <Button size="sm" variant="default" className="w-full">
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
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardData>("/api/dashboard"),
  });

  const displayedEvents =
    tab === "upcoming" ? data?.upcomingEvents ?? [] : data?.pastEvents ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Organization Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Track your events, ticket capacity, and recent registrations.
            </p>
          </div>
          <Link to="/events/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Event
            </Button>
          </Link>
        </div>

        {isLoading && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 rounded-lg bg-slate-200 animate-pulse" />
              ))}
            </div>
            <div className="h-64 rounded-lg bg-slate-200 animate-pulse" />
          </div>
        )}

        {isError && (
          <Card className="border-destructive/40">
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
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Events
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{data.totalEvents}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Active (Published)
                  </CardTitle>
                  <Ticket className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{data.activeEvents}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Registrations
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{data.totalRegistrations}</div>
                </CardContent>
              </Card>
            </div>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b pb-2">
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

              {displayedEvents.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {tab === "upcoming"
                        ? "No upcoming events yet."
                        : "No past events found."}
                    </p>
                    {tab === "upcoming" && (
                      <Link to="/events/new">
                        <Button size="sm">Create your first event</Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Recent Registrations</h2>
              <Card>
                <CardContent className="p-0 overflow-x-auto">
                  {data.recentRegistrations.length === 0 ? (
                    <div className="py-10 text-center text-sm text-muted-foreground">
                      No registrations yet. Publish an event to start collecting sign-ups.
                    </div>
                  ) : (
                    <table className="w-full text-sm">
                      <thead className="border-b bg-slate-50 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Code</th>
                          <th className="px-4 py-3">Email</th>
                          <th className="px-4 py-3">Event</th>
                          <th className="px-4 py-3">Ticket</th>
                          <th className="px-4 py-3">Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.recentRegistrations.map((reg) => (
                          <tr key={reg.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono text-xs font-semibold">
                              {reg.registrationCode}
                            </td>
                            <td className="px-4 py-3">{reg.email}</td>
                            <td className="px-4 py-3">
                              <Link
                                to={`/events/${reg.eventId}`}
                                className="text-primary hover:underline"
                              >
                                {reg.eventName}
                              </Link>
                            </td>
                            <td className="px-4 py-3">{reg.ticketCategoryName}</td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {new Date(reg.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
