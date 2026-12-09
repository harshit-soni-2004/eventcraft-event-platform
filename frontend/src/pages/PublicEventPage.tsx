import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Loader2, Ticket } from "lucide-react";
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

  const primaryColor = data.landingPage.theme?.primaryColor || "#2563eb";
  const totalCapacity =
    data.tickets.maxRegistrations ??
    data.tickets.categories.reduce((acc, c) => acc + c.quantity, 0);
  const remaining = data.tickets.overallRemaining;

  if (!data.registrationOpen) {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-950 space-y-2">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <span>Registration Unavailable</span>
        </div>
        <p className="text-sm text-amber-800">{data.registrationStatusMessage}</p>
      </div>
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
      navigate(`/event/${data.event.slug}/confirmation`, {
        state: {
          ...result,
          eventDate: data.event.eventDate,
          startTime: data.event.startTime,
          endTime: data.event.endTime,
          venue: data.event.venue,
          accentColor: primaryColor,
        },
      });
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
    <Card className="shadow-md bg-white text-slate-900 border-slate-200">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Ticket className="h-5 w-5" style={{ color: primaryColor }} />
            Register for {data.event.name}
          </CardTitle>
          {remaining != null && (
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {remaining} {remaining === 1 ? "seat" : "seats"} left
            </span>
          )}
        </div>
        {totalCapacity > 0 && (
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((data.tickets.totalRegistered / totalCapacity) * 100))}%`,
                backgroundColor: primaryColor,
              }}
            />
          </div>
        )}
        <p className="text-sm text-slate-600">
          Free admission — select your ticket tier and complete the form below.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="rounded-md border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-slate-800">Select Free Ticket *</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.tickets.categories.map((cat) => {
                const soldOut = cat.remainingSeats <= 0;
                return (
                  <label
                    key={cat.id}
                    className={`flex items-center justify-between rounded-md border border-slate-200 p-3 text-sm cursor-pointer ${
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
                      <span className="font-medium text-slate-900">{cat.name}</span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {soldOut ? "Sold out" : `${cat.remainingSeats} left`}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.ticketCategoryId && (
              <p className="text-xs text-rose-600">
                {String(errors.ticketCategoryId.message)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email" className="text-slate-800">
              Email Address *
            </Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              className="bg-white text-slate-900 border-slate-300"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-rose-600">{String(errors.email.message)}</p>
            )}
          </div>

          {data.formFields.map((field) => {
            if (!field.id) return null;
            const key = String(field.id);
            const fieldPath = `answers.${key}` as const;
            const errMsg = answerErrors[key]?.message;

            return (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`field-${key}`} className="text-slate-800">
                  {field.label} {field.required && "*"}
                </Label>

                {field.type === "TEXTAREA" && (
                  <Textarea
                    id={`field-${key}`}
                    rows={3}
                    className="bg-white text-slate-900 border-slate-300"
                    {...register(fieldPath)}
                  />
                )}

                {(field.type === "TEXT" ||
                  field.type === "EMAIL" ||
                  field.type === "PHONE" ||
                  field.type === "NUMBER" ||
                  field.type === "DATE") && (
                  <Input
                    id={`field-${key}`}
                    className="bg-white text-slate-900 border-slate-300"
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
                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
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
                      <label key={opt} className="flex items-center gap-2 text-sm text-slate-800">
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
                  <label className="flex items-center gap-2 text-sm text-slate-800">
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
                            <label key={opt} className="flex items-center gap-2 text-sm text-slate-800">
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

                {errMsg && <p className="text-xs text-rose-600">{errMsg}</p>}
              </div>
            );
          })}

          <Button
            type="submit"
            className="w-full text-white"
            size="lg"
            style={{ backgroundColor: primaryColor }}
            disabled={isSubmitting}
          >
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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 text-slate-900">
        <Card className="max-w-md w-full bg-white text-slate-900">
          <CardHeader>
            <CardTitle>Event Not Found</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-600">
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

  const primaryColor = data.landingPage.theme?.primaryColor || "#2563eb";

  return (
    <div className="pb-16 md:pb-0">
      <LandingRenderer
        event={data.event}
        config={data.landingPage}
        mode="public"
        immersiveHeroBg={
          data.landingPage.template === "immersive" ? (
            <div className="absolute inset-0 z-0">
              <LazyThreeBackground
                variant="immersive"
                primaryColor={primaryColor}
              />
            </div>
          ) : undefined
        }
        registrationSlot={<RegistrationFormCard data={data} />}
      />

      {data.registrationOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-between shadow-lg">
          <div className="text-xs text-slate-700">
            <p className="font-semibold text-slate-900 truncate max-w-[180px]">
              {data.event.name}
            </p>
            <p>
              {data.tickets.overallRemaining != null
                ? `${data.tickets.overallRemaining} seats left`
                : "Free admission"}
            </p>
          </div>
          <a href="#register">
            <Button size="sm" style={{ backgroundColor: primaryColor }} className="text-white">
              Register
            </Button>
          </a>
        </div>
      )}
    </div>
  );
}
