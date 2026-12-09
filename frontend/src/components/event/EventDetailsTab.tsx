import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { EventItem } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const editEventSchema = z.object({
  name: z.string().min(3, "Event name must be at least 3 characters").max(200),
  category: z.string().max(100).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  mode: z.enum(["OFFLINE", "ONLINE"]),
  eventDate: z.string().min(1, "Event date is required"),
  startTime: z.string().optional().or(z.literal("")),
  endTime: z.string().optional().or(z.literal("")),
  venue: z.string().max(300).optional().or(z.literal("")),
  organizerName: z.string().max(150).optional().or(z.literal("")),
  contactEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  contactPhone: z.string().max(30).optional().or(z.literal("")),
});

type EditEventValues = z.infer<typeof editEventSchema>;

export function EventDetailsTab({ event }: { event: EventItem }) {
  const queryClient = useQueryClient();
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditEventValues>({
    resolver: zodResolver(editEventSchema),
    defaultValues: {
      name: event.name,
      category: event.category ?? "",
      description: event.description ?? "",
      mode: event.mode,
      eventDate: event.eventDate,
      startTime: event.startTime ? event.startTime.slice(0, 5) : "",
      endTime: event.endTime ? event.endTime.slice(0, 5) : "",
      venue: event.venue ?? "",
      organizerName: event.organizerName ?? "",
      contactEmail: event.contactEmail ?? "",
      contactPhone: event.contactPhone ?? "",
    },
  });

  async function onSubmit(data: EditEventValues) {
    setServerError(null);
    setSavedMsg(null);
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("mode", data.mode);
    formData.append("eventDate", data.eventDate);
    if (data.category) formData.append("category", data.category);
    if (data.description) formData.append("description", data.description);
    if (data.startTime) formData.append("startTime", data.startTime);
    if (data.endTime) formData.append("endTime", data.endTime);
    if (data.venue) formData.append("venue", data.venue);
    if (data.organizerName) formData.append("organizerName", data.organizerName);
    if (data.contactEmail) formData.append("contactEmail", data.contactEmail);
    if (data.contactPhone) formData.append("contactPhone", data.contactPhone);
    if (bannerFile) formData.append("banner", bannerFile);
    if (logoFile) formData.append("logo", logoFile);

    try {
      const updated = await apiFetch<EventItem>(`/api/events/${event.id}`, {
        method: "PUT",
        body: formData,
      });
      queryClient.setQueryData(["event", event.id], updated);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setSavedMsg("Event details updated.");
      toast.success("Event details updated");
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to update event";
      setServerError(msg);
      toast.error(msg);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Event Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {serverError}
            </div>
          )}
          {savedMsg && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              {savedMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Event name *</Label>
              <Input id="edit-name" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-category">Category</Label>
              <Input id="edit-category" {...register("category")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-desc">Description</Label>
            <Textarea id="edit-desc" rows={3} {...register("description")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-mode">Mode *</Label>
              <select
                id="edit-mode"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register("mode")}
              >
                <option value="OFFLINE">In-Person (Offline)</option>
                <option value="ONLINE">Virtual (Online)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-date">Date *</Label>
              <Input id="edit-date" type="date" {...register("eventDate")} />
              {errors.eventDate && (
                <p className="text-xs text-destructive">{errors.eventDate.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-start">Start time</Label>
              <Input id="edit-start" type="time" {...register("startTime")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-end">End time</Label>
              <Input id="edit-end" type="time" {...register("endTime")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-venue">Venue / Meeting Link</Label>
            <Input id="edit-venue" {...register("venue")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-org">Organizer name</Label>
              <Input id="edit-org" {...register("organizerName")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-email">Contact email</Label>
              <Input id="edit-email" type="email" {...register("contactEmail")} />
              {errors.contactEmail && (
                <p className="text-xs text-destructive">{errors.contactEmail.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-phone">Contact phone</Label>
              <Input id="edit-phone" {...register("contactPhone")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-banner">Replace Banner (optional)</Label>
              <Input
                id="edit-banner"
                type="file"
                accept="image/*"
                onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-logo">Replace Logo (optional)</Label>
              <Input
                id="edit-logo"
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-4 w-4" />
              )}
              Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
