import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { EventItem } from "@/types/event";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const wizardSchema = z.object({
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

type WizardValues = z.infer<typeof wizardSchema>;

const STEPS = [
  "Basics",
  "Date & Venue",
  "Media",
  "Organizer",
  "Review",
] as const;

export function CreateEventPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WizardValues>({
    resolver: zodResolver(wizardSchema),
    defaultValues: {
      mode: "OFFLINE",
    },
  });

  const values = watch();

  async function nextStep() {
    let fieldsToValidate: (keyof WizardValues)[] = [];
    if (step === 0) fieldsToValidate = ["name", "category", "description", "mode"];
    if (step === 1) fieldsToValidate = ["eventDate", "startTime", "endTime", "venue"];
    if (step === 3) fieldsToValidate = ["organizerName", "contactEmail", "contactPhone"];

    const valid =
      fieldsToValidate.length === 0 ? true : await trigger(fieldsToValidate);
    if (valid) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  }

  async function onSubmit(data: WizardValues) {
    setServerError(null);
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
      const created = await apiFetch<EventItem>("/api/events", {
        method: "POST",
        body: formData,
      });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/events/${created.id}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError("Failed to create event.");
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Create New Event</h1>
          <p className="text-sm text-muted-foreground">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </p>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`rounded-md px-2 py-1.5 text-center text-xs font-medium transition-colors ${
                idx === step
                  ? "bg-primary text-primary-foreground"
                  : idx < step
                    ? "bg-primary/15 text-primary"
                    : "bg-slate-200 text-slate-600"
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{STEPS[step]}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {serverError}
                </div>
              )}

              {step === 0 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Event name *</Label>
                    <Input
                      id="name"
                      placeholder="TechFest 2027"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p className="text-xs text-destructive">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        placeholder="Conference, Workshop, Meetup..."
                        {...register("category")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mode">Event mode *</Label>
                      <select
                        id="mode"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        {...register("mode")}
                      >
                        <option value="OFFLINE">In-Person (Offline)</option>
                        <option value="ONLINE">Virtual (Online)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="description">Short description</Label>
                    <Textarea
                      id="description"
                      rows={4}
                      placeholder="What is this event about?"
                      {...register("description")}
                    />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="eventDate">Event date *</Label>
                    <Input id="eventDate" type="date" {...register("eventDate")} />
                    {errors.eventDate && (
                      <p className="text-xs text-destructive">
                        {errors.eventDate.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="startTime">Start time</Label>
                      <Input id="startTime" type="time" {...register("startTime")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="endTime">End time</Label>
                      <Input id="endTime" type="time" {...register("endTime")} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="venue">Venue / Meeting Link</Label>
                    <Input
                      id="venue"
                      placeholder="Convention Center Hall A or Zoom URL"
                      {...register("venue")}
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="banner">Event Banner Image (optional)</Label>
                    <Input
                      id="banner"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
                    />
                    {bannerFile && (
                      <p className="text-xs text-muted-foreground">
                        Selected: {bannerFile.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="logo">Event Logo (optional)</Label>
                    <Input
                      id="logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                    />
                    {logoFile && (
                      <p className="text-xs text-muted-foreground">
                        Selected: {logoFile.name}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="organizerName">Organizer name</Label>
                    <Input
                      id="organizerName"
                      placeholder="Acme Events Team"
                      {...register("organizerName")}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contactEmail">Contact email</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        placeholder="events@acme.org"
                        {...register("contactEmail")}
                      />
                      {errors.contactEmail && (
                        <p className="text-xs text-destructive">
                          {errors.contactEmail.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contactPhone">Contact phone</Label>
                      <Input
                        id="contactPhone"
                        placeholder="+1 555 0100"
                        {...register("contactPhone")}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3 rounded-md bg-slate-50 p-4 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{values.name}</span>
                    <span className="text-muted-foreground">Mode:</span>
                    <span className="font-medium">{values.mode}</span>
                    <span className="text-muted-foreground">Date:</span>
                    <span className="font-medium">{values.eventDate}</span>
                    <span className="text-muted-foreground">Venue:</span>
                    <span className="font-medium">{values.venue || "TBD"}</span>
                    <span className="text-muted-foreground">Organizer:</span>
                    <span className="font-medium">
                      {values.organizerName || "—"}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0 || isSubmitting}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>

                {step < STEPS.length - 1 ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    Create Event
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
