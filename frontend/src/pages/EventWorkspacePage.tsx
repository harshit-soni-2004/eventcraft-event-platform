import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Globe } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { EventItem } from "@/types/event";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TicketsTab } from "@/components/event/TicketsTab";
import { LandingPageBuilderTab } from "@/components/event/LandingPageBuilderTab";
import { FormBuilderTab } from "@/components/event/FormBuilderTab";
import { ParticipantsTab } from "@/components/event/ParticipantsTab";
import { EventDetailsTab } from "@/components/event/EventDetailsTab";

type WorkspaceTab = "details" | "tickets" | "landing" | "form" | "participants";

export function EventWorkspacePage() {
  const { eventId } = useParams();
  const id = Number(eventId);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<WorkspaceTab>("tickets");

  const { data: event, isLoading, isError, error } = useQuery({
    queryKey: ["event", id],
    queryFn: () => apiFetch<EventItem>(`/api/events/${id}`),
    enabled: Number.isFinite(id),
  });

  const publishMutation = useMutation({
    mutationFn: (action: "publish" | "unpublish") =>
      apiFetch<EventItem>(`/api/events/${id}/${action}`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["event", id], updated);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/dashboard" className="inline-flex items-center hover:text-foreground">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Dashboard
          </Link>
        </div>

        {isLoading && <div className="h-32 rounded-lg bg-slate-200 animate-pulse" />}

        {isError && (
          <Card className="border-destructive/40">
            <CardContent className="pt-6 text-sm text-destructive">
              {error.message}
            </CardContent>
          </Card>
        )}

        {event && (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-bold">{event.name}</h1>
                  <Badge>{event.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {event.eventDate} &middot; /event/{event.slug}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {event.status === "DRAFT" && (
                  <Button
                    size="sm"
                    onClick={() => publishMutation.mutate("publish")}
                    disabled={publishMutation.isPending}
                  >
                    <Globe className="mr-1.5 h-4 w-4" />
                    Publish Event
                  </Button>
                )}
                {event.status === "PUBLISHED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => publishMutation.mutate("unpublish")}
                    disabled={publishMutation.isPending}
                  >
                    Unpublish
                  </Button>
                )}
                {(event.status === "PUBLISHED" || event.status === "CLOSED") && (
                  <Link to={`/event/${event.slug}`} target="_blank">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="mr-1.5 h-4 w-4" />
                      Public Page
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b pb-2">
              <Button
                size="sm"
                variant={tab === "details" ? "default" : "ghost"}
                onClick={() => setTab("details")}
              >
                Event Details
              </Button>
              <Button
                size="sm"
                variant={tab === "tickets" ? "default" : "ghost"}
                onClick={() => setTab("tickets")}
              >
                Tickets &amp; Capacity
              </Button>
              <Button
                size="sm"
                variant={tab === "landing" ? "default" : "ghost"}
                onClick={() => setTab("landing")}
              >
                Landing Page
              </Button>
              <Button
                size="sm"
                variant={tab === "form" ? "default" : "ghost"}
                onClick={() => setTab("form")}
              >
                Registration Form
              </Button>
              <Button
                size="sm"
                variant={tab === "participants" ? "default" : "ghost"}
                onClick={() => setTab("participants")}
              >
                Participants &amp; Actions
              </Button>
            </div>

            {tab === "details" && <EventDetailsTab event={event} />}
            {tab === "tickets" && <TicketsTab eventId={event.id} />}
            {tab === "landing" && <LandingPageBuilderTab event={event} />}
            {tab === "form" && <FormBuilderTab eventId={event.id} />}
            {tab === "participants" && <ParticipantsTab event={event} />}
          </>
        )}
      </main>
    </div>
  );
}
