import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ThemeToggle } from "@/components/ThemeToggle";
import { OnboardingHero } from "@/components/auth/OnboardingHero";

const signupSchema = z.object({
  name: z.string().min(2, "Organization name is required").max(150),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().max(30).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
  description: z.string().optional().or(z.literal("")),
});

type SignupValues = z.infer<typeof signupSchema>;

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  });

  async function onSubmit(values: SignupValues) {
    setServerError(null);
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("password", values.password);
    if (values.phone) formData.append("phone", values.phone);
    if (values.description) formData.append("description", values.description);
    if (logoFile) formData.append("logo", logoFile);

    try {
      await signup(formData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          if (field in values) {
            setError(field as keyof SignupValues, { message });
          }
        });
      } else {
        setServerError("Unable to create account right now.");
      }
    }
  }

  return (
    <main className="ambient-canvas min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="glass-card w-full max-w-[1120px] rounded-3xl p-4 sm:p-5 grid gap-6 lg:grid-cols-[1.15fr_1fr] items-stretch">
        <div className="hidden lg:block">
          <OnboardingHero />
        </div>

        <section className="flex flex-col justify-center px-3 py-4 sm:px-8">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/"
              className="flex items-center gap-2 font-display font-bold text-base text-foreground lg:invisible"
            >
              <CalendarDays className="h-5 w-5 text-primary" />
              <span>EventCraft</span>
            </Link>
            <ThemeToggle compact />
          </div>

          <div className="mx-auto w-full max-w-md space-y-5">
            <header className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Get Started
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                Create your organization
              </h1>
              <p className="text-sm text-muted-foreground">
                Launch event pages and manage free registrations in minutes.
              </p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              {serverError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {serverError}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="name">Organization name *</Label>
                  <Input id="name" placeholder="Acme Tech" {...register("name")} />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="email">Work email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="hello@acmetech.org"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" placeholder="+1 555 0123" {...register("phone")} />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Min 8 characters"
                    {...register("password")}
                  />
                  {errors.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="description">About your organization</Label>
                <Textarea
                  id="description"
                  rows={2}
                  placeholder="Tell attendees what your organization hosts..."
                  {...register("description")}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="logo">Organization logo (optional)</Label>
                <Input
                  id="logo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                Create account
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Already registered?{" "}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
