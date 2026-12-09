import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { TicketCapacitySummary, TicketCategoryItem } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function toLocalDatetimeValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

function toIsoOrNull(localValue: string): string | null {
  if (!localValue) return null;
  return new Date(localValue).toISOString();
}

export function TicketsTab({ eventId }: { eventId: number }) {
  const queryClient = useQueryClient();
  const [maxRegistrations, setMaxRegistrations] = useState("");
  const [regStart, setRegStart] = useState("");
  const [regEnd, setRegEnd] = useState("");
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("50");
  const [catError, setCatError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editQty, setEditQty] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["tickets", eventId],
    queryFn: () => apiFetch<TicketCapacitySummary>(`/api/events/${eventId}/tickets`),
  });

  useEffect(() => {
    if (data) {
      setMaxRegistrations(data.maxRegistrations != null ? String(data.maxRegistrations) : "");
      setRegStart(toLocalDatetimeValue(data.regStart));
      setRegEnd(toLocalDatetimeValue(data.regEnd));
    }
  }, [data]);

  const saveSettingsMutation = useMutation({
    mutationFn: () =>
      apiFetch<TicketCapacitySummary>(`/api/events/${eventId}/tickets/settings`, {
        method: "PUT",
        body: JSON.stringify({
          maxRegistrations: maxRegistrations ? Number(maxRegistrations) : null,
          regStart: toIsoOrNull(regStart),
          regEnd: toIsoOrNull(regEnd),
        }),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["tickets", eventId], updated);
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      setSettingsError(null);
      setSettingsSaved(true);
      toast.success("Capacity settings saved");
      setTimeout(() => setSettingsSaved(false), 2500);
    },
    onError: (err) => {
      const msg = err instanceof ApiClientError ? err.message : "Failed to save settings";
      setSettingsError(msg);
      toast.error(msg);
    },
  });

  const addCategoryMutation = useMutation({
    mutationFn: () =>
      apiFetch<TicketCategoryItem>(`/api/events/${eventId}/tickets`, {
        method: "POST",
        body: JSON.stringify({
          name: newName,
          quantity: Number(newQty),
        }),
      }),
    onSuccess: () => {
      setNewName("");
      setNewQty("50");
      setCatError(null);
      toast.success("Ticket category added");
      queryClient.invalidateQueries({ queryKey: ["tickets", eventId] });
    },
    onError: (err) => {
      const msg = err instanceof ApiClientError ? err.message : "Failed to add category";
      setCatError(msg);
      toast.error(msg);
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, name, quantity }: { id: number; name: string; quantity: number }) =>
      apiFetch<TicketCategoryItem>(`/api/events/${eventId}/tickets/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name, quantity }),
      }),
    onSuccess: () => {
      setEditingId(null);
      setCatError(null);
      toast.success("Ticket category updated");
      queryClient.invalidateQueries({ queryKey: ["tickets", eventId] });
    },
    onError: (err) => {
      const msg = err instanceof ApiClientError ? err.message : "Failed to update category";
      setCatError(msg);
      toast.error(msg);
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch<void>(`/api/events/${eventId}/tickets/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setCatError(null);
      toast.success("Ticket category deleted");
      queryClient.invalidateQueries({ queryKey: ["tickets", eventId] });
    },
    onError: (err) => {
      const msg = err instanceof ApiClientError ? err.message : "Failed to delete category";
      setCatError(msg);
      toast.error(msg);
    },
  });

  if (isLoading) {
    return <div className="h-48 rounded-lg bg-muted animate-pulse" />;
  }

  if (isError) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="pt-6 text-sm text-destructive">{error.message}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Capacity &amp; Registration Window</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {settingsError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {settingsError}
            </div>
          )}
          {settingsSaved && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              Capacity settings saved.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="maxReg">Event-wide Max Registrations</Label>
              <Input
                id="maxReg"
                type="number"
                min={1}
                placeholder="Unlimited"
                value={maxRegistrations}
                onChange={(e) => setMaxRegistrations(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="regStart">Registration Opens</Label>
              <Input
                id="regStart"
                type="datetime-local"
                value={regStart}
                onChange={(e) => setRegStart(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="regEnd">Registration Closes</Label>
              <Input
                id="regEnd"
                type="datetime-local"
                value={regEnd}
                onChange={(e) => setRegEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground">
              Registered so far: <strong>{data?.totalRegistered ?? 0}</strong>
              {data?.overallRemaining != null && (
                <>
                  {" "}
                  | Overall remaining: <strong>{data.overallRemaining}</strong>
                </>
              )}
            </p>
            <Button
              size="sm"
              onClick={() => saveSettingsMutation.mutate()}
              disabled={saveSettingsMutation.isPending}
            >
              {saveSettingsMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Free Ticket Categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {catError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {catError}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="catName">Category name</Label>
              <Input
                id="catName"
                placeholder="e.g. General Admission, Student Pass, VIP"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-32 space-y-1.5">
              <Label htmlFor="catQty">Quantity</Label>
              <Input
                id="catQty"
                type="number"
                min={0}
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
              />
            </div>
            <Button
              type="button"
              onClick={() => addCategoryMutation.mutate()}
              disabled={!newName.trim() || addCategoryMutation.isPending}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Tier
            </Button>
          </div>

          {data?.categories.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No ticket categories yet. Add at least one before publishing.
            </p>
          ) : (
            <div className="divide-y rounded-md border">
              {data?.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  {editingId === cat.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <Input
                        className="max-w-xs"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <Input
                        className="w-24"
                        type="number"
                        min={cat.registeredCount}
                        value={editQty}
                        onChange={(e) => setEditQty(e.target.value)}
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          updateCategoryMutation.mutate({
                            id: cat.id,
                            name: editName,
                            quantity: Number(editQty),
                          })
                        }
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="font-medium text-sm">{cat.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Capacity: {cat.quantity} | Registered: {cat.registeredCount} |
                          Remaining: <strong>{cat.remainingSeats}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingId(cat.id);
                            setEditName(cat.name);
                            setEditQty(String(cat.quantity));
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={cat.registeredCount > 0}
                          onClick={() => deleteCategoryMutation.mutate(cat.id)}
                          title={
                            cat.registeredCount > 0
                              ? "Cannot delete category with registrations"
                              : "Delete category"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
