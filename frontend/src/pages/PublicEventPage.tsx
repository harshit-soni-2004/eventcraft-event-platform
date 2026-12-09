import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2, Ticket } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { buildDynamicRegistrationSchema } from "@/lib/dynamicFormSchema";
import type { PublicEventData, PublicRegistrationResult } from "@/types/event";
import { LandingRenderer } from "@/components/landing/LandingRenderer";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function RegistrationFormCard({ data }: { data: PublicEventData }) {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () => buildDynamicRegistrationSchema(data.formFields),
    [data.formFields]
  );

  const firstAvailableTicket = data.tickets.categories.find(
    (c) => c.remainingSeats > 0
  );

  const defaultAnswers: Record<string, unknown> = {};
  data.formFields.forEach((f) => {
    if (!f.id) return;
    if (f.type === "CHECKBOX") {
      defaultAnswers[String(f.id)] = f.options.length > 0 ? [] : false;
    } else {
      defaultAnswers[String(f.id)] = "";
    }
  });

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ticketCategoryId: firstAvailableTicket ? String(firstAvailableTicket.id) : "",
      email: "",
      answers: defaultAnswers,
    },
  });

  if (!data.registrationOpen) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Registration Unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {data.registrationStatusMessage}
          </p>
        </CardContent>
      </Card>
    );
  }

  async function onSubmit(values: {
    ticketCategoryId: string;
    email: string;
    answers: Record<string, unknown>;
  }) {
    setServerError(null);
    try {
      const result = await apiFetch<PublicRegistrationResult>(
        `/api/public/events/${data.event.slug}/register`,
        {
          method: "POST",
          body: JSON.stringify({
            ticketCategoryId: Number(values.ticketCategoryId),
            email: values.email,
            answers: values.answers,
          }),
        }
      );
      navigate(`/event/${data.event.slug}/confirmation`, { state: result });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        Object.entries(err.fieldErrors).forEach(([key, msg]) => {
          if (key === "email") {
            setError("email", { message: msg });
          } else {
            setError(`answers.${key}` as never, { message: msg });
          }
        });
      } else {
        setServerError("Registration failed. Please try again.");
      }
    }
  }

  const answerErrors = (errors.answers ?? {}) as Record<
    string,
    { message?: string }
  >;

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5 text-primary" />
          Register for {data.event.name}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Free admission — select your ticket tier and complete the form below.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label>Select Free Ticket *</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.tickets.categories.map((cat) => {
                const soldOut = cat.remainingSeats <= 0;
                return (
                  <label
                    key={cat.id}
                    className={`flex items-center justify-between rounded-md border p-3 text-sm cursor-pointer ${
                      soldOut ? "opacity-50 cursor-not-allowed bg-slate-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        value={String(cat.id)}
                        disabled={soldOut}
                        {...register("ticketCategoryId")}
                      />
                      <span className="font-medium">{cat.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {soldOut ? "Sold out" : `${cat.remainingSeats} left`}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.ticketCategoryId && (
              <p className="text-xs text-destructive">
                {String(errors.ticketCategoryId.message)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Email Address *</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{String(errors.email.message)}</p>
            )}
          </div>

          {data.formFields.map((field) => {
            if (!field.id) return null;
            const key = String(field.id);
            const fieldPath = `answers.${key}` as const;
            const errMsg = answerErrors[key]?.message;

            return (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`field-${key}`}>
                  {field.label} {field.required && "*"}
                </Label>

                {field.type === "TEXTAREA" && (
                  <Textarea id={`field-${key}`} rows={3} {...register(fieldPath)} />
                )}

                {(field.type === "TEXT" ||
                  field.type === "EMAIL" ||
                  field.type === "PHONE" ||
                  field.type === "NUMBER" ||
                  field.type === "DATE") && (
                  <Input
                    id={`field-${key}`}
                    type={
                      field.type === "EMAIL"
                        ? "email"
                        : field.type === "NUMBER"
                          ? "number"
                          : field.type === "DATE"
                            ? "date"
                            : field.type === "PHONE"
                              ? "tel"
                              : "text"
                    }
                    {...register(fieldPath)}
                  />
                )}

                {field.type === "DROPDOWN" && (
                  <select
                    id={`field-${key}`}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register(fieldPath)}
                  >
                    <option value="">Select an option...</option>
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}

                {field.type === "RADIO" && (
                  <div className="space-y-1.5 pt-1">
                    {field.options.map((opt) => (
                      <label key={opt} className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          value={opt}
                          {...register(fieldPath)}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}

                {field.type === "CHECKBOX" && field.options.length === 0 && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register(fieldPath)} />
                    <span>Yes, I agree / confirm</span>
                  </label>
                )}

                {field.type === "CHECKBOX" && field.options.length > 0 && (
                  <Controller
                    name={fieldPath}
                    control={control}
                    render={({ field: ctrl }) => {
                      const selected = Array.isArray(ctrl.value) ? (ctrl.value as string[]) : [];
                      return (
                        <div className="space-y-1.5 pt-1">
                          {field.options.map((opt) => (
                            <label key={opt} className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={selected.includes(opt)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    ctrl.onChange([...selected, opt]);
                                  } else {
                                    ctrl.onChange(selected.filter((x) => x !== opt));
                                  }
                                }}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      );
                    }}
                  />
                )}

                {errMsg && <p className="text-xs text-destructive">{errMsg}</p>}
              </div>
            );
          })}

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Complete Free Registration
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function PublicEventPage() {
  const { slug } = useParams();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["public-event", slug],
    queryFn: () => apiFetch<PublicEventData>(`/api/public/events/${slug}`),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Event Not Found</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>{error?.message || "This event is not published or does not exist."}</p>
            <Link to="/">
              <Button variant="outline" size="sm">
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <LandingRenderer
      event={data.event}
      config={data.landingPage}
      mode="public"
      immersiveHeroBg={
        data.landingPage.template === "immersive" ? (
          <div className="absolute inset-0 z-0">
            <LazyThreeBackground
              variant="immersive"
              primaryColor={data.landingPage.theme?.primaryColor}
            />
          </div>
        ) : undefined
      }
      registrationSlot={<RegistrationFormCard data={data} />}
    />
  );
}
