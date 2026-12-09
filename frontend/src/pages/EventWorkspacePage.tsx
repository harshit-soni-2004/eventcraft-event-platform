import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Globe,
  Lock,
} from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type {
  EventItem,
  FormFieldItem,
  LandingPageConfig,
  TicketCapacitySummary,
} from "@/types/event";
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
  const [tab, setTab] = useState<WorkspaceTab>("details");

  const { data: event, isLoading, isError, error } = useQuery({
    queryKey: ["event", id],
    queryFn: () => apiFetch<EventItem>(`/api/events/${id}`),
    enabled: Number.isFinite(id),
  });

  const { data: tickets } = useQuery({
    queryKey: ["tickets", id],
    queryFn: () => apiFetch<TicketCapacitySummary>(`/api/events/${id}/tickets`),
    enabled: Number.isFinite(id),
  });

  const { data: landing } = useQuery({
    queryKey: ["landing-page", id],
    queryFn: () => apiFetch<LandingPageConfig>(`/api/events/${id}/landing-page`),
    enabled: Number.isFinite(id),
  });

  const { data: fields } = useQuery({
    queryKey: ["form-fields", id],
    queryFn: () => apiFetch<FormFieldItem[]>(`/api/events/${id}/form-fields`),
    enabled: Number.isFinite(id),
  });

  const publishMutation = useMutation({
    mutationFn: (action: "publish" | "unpublish" | "close") =>
      apiFetch<EventItem>(`/api/events/${id}/${action}`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["event", id], updated);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Event status updated to ${updated.status}`);
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to update status");
    },
  });

  const hasDetails = Boolean(event?.name && event?.eventDate);
  const hasTickets = (tickets?.categories.length ?? 0) > 0;
  const hasLanding = Boolean(landing?.sections?.some((s) => s.visible));
  const hasForm = (fields?.length ?? 0) > 0;
  const isPublished = event?.status === "PUBLISHED";

  const missingForPublish: string[] = [];
  if (!hasTickets) missingForPublish.push("at least 1 ticket category");
  if (!hasForm) missingForPublish.push("at least 1 registration form field");
  const canPublish = missingForPublish.length === 0;

  async function copyPublicLink() {
    if (!event) return;
    const url = `${window.location.origin}/event/${event.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Public event link copied");
    } catch {
      toast.error("Could not copy link");
    }
  }

  const checklist = [
    { key: "details" as const, label: "Details", done: hasDetails },
    { key: "tickets" as const, label: "Tickets", done: hasTickets },
    { key: "landing" as const, label: "Page", done: hasLanding },
    { key: "form" as const, label: "Form", done: hasForm },
    { key: "participants" as const, label: "Publish", done: isPublished },
  ];

  return (
    <AppShell
      title={event ? event.name : "Event Workspace"}
      subtitle={event ? `${event.eventDate} · /event/${event.slug}` : undefined}
      action={
        event ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyPublicLink}
              aria-label="Copy public link"
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy Link</span>
            </Button>
            {(event.status === "PUBLISHED" || event.status === "CLOSED") && (
              <Link to={`/event/${event.slug}`} target="_blank">
                <Button variant="outline" size="sm">
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  <span className="hidden sm:inline">View Public Page</span>
                </Button>
              </Link>
            )}
          </div>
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
            <div className="sticky top-16 z-20 space-y-4 rounded-xl border border-border bg-card/95 backdrop-blur p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                    <span
                      title={
                        canPublish
                          ? "Publish event to the public"
                          : `Complete before publishing: ${missingForPublish.join(", ")}`
                      }
                    >
                      <Button
                        size="sm"
                        onClick={() => publishMutation.mutate("publish")}
                        disabled={!canPublish || publishMutation.isPending}
                      >
                        <Globe className="mr-1.5 h-4 w-4" />
                        Publish Event
                      </Button>
                    </span>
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

              {/* Step Progress Checklist */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border text-xs">
                {checklist.map((step, i) => (
                  <div key={step.label} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTab(step.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium transition-colors ${
                        step.done
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {step.label}
                    </button>
                    {i < checklist.length - 1 && (
                      <span className="text-muted-foreground">&rsaquo;</span>
                    )}
                  </div>
                ))}
                {!canPublish && event.status === "DRAFT" && (
                  <span className="ml-auto text-amber-600 dark:text-amber-400 font-medium">
                    Missing: {missingForPublish.join(" & ")}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-border pb-2">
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
