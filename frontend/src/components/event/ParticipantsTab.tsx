import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Ban,
  Download,
  Lock,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import type {
  EventItem,
  FormFieldItem,
  PagedParticipants,
  ParticipantItem,
  TicketCapacitySummary,
} from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ParticipantsTab({ event }: { event: EventItem }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [ticketCategoryId, setTicketCategoryId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<ParticipantItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: stats } = useQuery({
    queryKey: ["event-stats", event.id],
    queryFn: () => apiFetch<TicketCapacitySummary>(`/api/events/${event.id}/stats`),
  });

  const { data: fields = [] } = useQuery({
    queryKey: ["form-fields", event.id],
    queryFn: () => apiFetch<FormFieldItem[]>(`/api/events/${event.id}/form-fields`),
  });

  const queryParams = new URLSearchParams({
    page: String(page),
    size: "15",
  });
  if (search.trim()) queryParams.set("search", search.trim());
  if (ticketCategoryId) queryParams.set("ticketCategoryId", ticketCategoryId);
  if (fromDate) queryParams.set("fromDate", fromDate);
  if (toDate) queryParams.set("toDate", toDate);

  const { data: participants, isLoading, isError, error } = useQuery({
    queryKey: ["participants", event.id, search, ticketCategoryId, fromDate, toDate, page],
    queryFn: () =>
      apiFetch<PagedParticipants>(
        `/api/events/${event.id}/participants?${queryParams.toString()}`
      ),
  });

  const statusActionMutation = useMutation({
    mutationFn: (action: "publish" | "unpublish" | "close" | "cancel") =>
      apiFetch<EventItem>(`/api/events/${event.id}/${action}`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["event", event.id], updated);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Event status updated to ${updated.status}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () =>
      apiFetch<void>(`/api/events/${event.id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Event deleted");
      navigate("/dashboard");
    },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">
              Total Registrations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRegistered ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">
              Seats Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.overallRemaining != null ? stats.overallRemaining : "Unlimited"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">
              Ticket Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-1">
            {stats?.categories.length ? (
              stats.categories.map((c) => (
                <div key={c.id} className="flex justify-between">
                  <span>{c.name}</span>
                  <span className="font-medium">
                    {c.registeredCount} / {c.quantity}
                  </span>
                </div>
              ))
            ) : (
              <span className="text-muted-foreground">No ticket tiers</span>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Participants</CardTitle>
          <div className="flex flex-wrap gap-2">
            <a
              href={`${API_BASE_URL}/api/events/${event.id}/participants/export`}
              target="_blank"
              rel="noreferrer"
            >
              <Button size="sm" variant="outline">
                <Download className="mr-1.5 h-4 w-4" />
                Export CSV
              </Button>
            </a>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4 min-w-0">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search code, email, or form answers..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>

            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm md:col-span-3 min-w-0"
              value={ticketCategoryId}
              onChange={(e) => {
                setTicketCategoryId(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All ticket tiers</option>
              {stats?.categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:col-span-5 min-w-0">
              <Input
                type="date"
                title="From date"
                className="min-w-0 w-full"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(0);
                }}
              />
              <Input
                type="date"
                title="To date"
                className="min-w-0 w-full"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>

          {isLoading && <div className="h-40 rounded-md bg-muted animate-pulse" />}

          {isError && (
            <p className="text-sm text-destructive">{error.message}</p>
          )}

          {participants && participants.items.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No participants match your current filters.
            </p>
          )}

          {participants && participants.items.length > 0 && (
            <>
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-sm">
                  <thead className="border-b border-border bg-surface-raised text-left text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Ticket</th>
                      <th className="px-4 py-3">Registered</th>
                      <th className="px-4 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {participants.items.map((p) => (
                      <tr key={p.id} className="hover:bg-muted/40">
                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                          {p.registrationCode}
                        </td>
                        <td className="px-4 py-3">{p.email}</td>
                        <td className="px-4 py-3">{p.ticketCategoryName}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelected(p)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Page {participants.page + 1} of {participants.totalPages} (
                  {participants.totalItems} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page + 1 >= participants.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Event Lifecycle Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {event.status === "PUBLISHED" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => statusActionMutation.mutate("close")}
            >
              <Lock className="mr-1.5 h-4 w-4" />
              Close Registrations
            </Button>
          )}
          {event.status !== "CANCELLED" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => statusActionMutation.mutate("cancel")}
            >
              <Ban className="mr-1.5 h-4 w-4" />
              Cancel Event
            </Button>
          )}
          {!confirmDelete ? (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Delete Event
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-destructive font-medium">
                Confirm permanent delete?
              </span>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
              >
                Yes, Delete
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="w-full max-w-md bg-card text-card-foreground h-full overflow-y-auto p-6 shadow-xl space-y-5 border-l border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <p className="font-mono text-sm font-bold text-primary">
                  {selected.registrationCode}
                </p>
                <p className="text-xs text-muted-foreground">{selected.email}</p>
              </div>
              <Button size="icon" variant="ghost" onClick={() => setSelected(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-muted-foreground">Ticket Tier</span>
                <p className="font-medium">{selected.ticketCategoryName}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Submitted</span>
                <p className="font-medium">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="border-t pt-3 space-y-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Form Responses
                </p>
                {fields.map((f) => {
                  const val = selected.answers?.[String(f.id)];
                  return (
                    <div key={f.id}>
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                      <p className="font-medium">
                        {Array.isArray(val)
                          ? val.join(", ")
                          : val != null && val !== ""
                            ? String(val)
                            : "—"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
