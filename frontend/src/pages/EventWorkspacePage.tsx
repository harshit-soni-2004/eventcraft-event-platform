import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Globe, Lock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { EventItem } from "@/types/event";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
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
    mutationFn: (action: "publish" | "unpublish" | "close") =>
      apiFetch<EventItem>(`/api/events/${id}/${action}`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["event", id], updated);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <AppShell
      title={event ? event.name : "Event Workspace"}
      subtitle={event ? `${event.eventDate} · /event/${event.slug}` : undefined}
      action={
        event && (event.status === "PUBLISHED" || event.status === "CLOSED") ? (
          <Link to={`/event/${event.slug}`} target="_blank">
            <Button variant="outline" size="sm">
              <ExternalLink className="mr-1.5 h-4 w-4" />
              View Public Page
            </Button>
          </Link>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/dashboard" className="inline-flex items-center hover:text-foreground">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>

        {isLoading && <div className="h-32 rounded-xl bg-muted animate-pulse" />}

        {isError && (
          <Card className="border-destructive/40">
            <CardContent className="pt-6 text-sm text-destructive">
              {error.message}
            </CardContent>
          </Card>
        )}

        {event && (
          <>
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between shadow-sm">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold text-foreground">{event.name}</h2>
                  <StatusBadge status={event.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  /event/{event.slug} &middot; {event.mode}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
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
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => publishMutation.mutate("unpublish")}
                      disabled={publishMutation.isPending}
                    >
                      Unpublish
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => publishMutation.mutate("close")}
                      disabled={publishMutation.isPending}
                    >
                      <Lock className="mr-1.5 h-4 w-4" />
                      Close
                    </Button>
                  </>
                )}
                {event.status === "CLOSED" && (
                  <Button
                    size="sm"
                    onClick={() => publishMutation.mutate("publish")}
                    disabled={publishMutation.isPending}
                  >
                    <Globe className="mr-1.5 h-4 w-4" />
                    Reopen
                  </Button>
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
      </div>
    </AppShell>
  );
}
