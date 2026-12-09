import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ThemeToggle";
import { OnboardingHero } from "@/components/auth/OnboardingHero";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ||
    "/dashboard";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          if (field === "email" || field === "password") {
            setError(field, { message });
          }
        });
      } else {
        setServerError("Unable to log in right now.");
      }
    }
  }

  return (
    <main className="ambient-canvas min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="glass-card w-full max-w-[1120px] rounded-3xl p-4 sm:p-5 grid gap-6 lg:grid-cols-[1.15fr_1fr] items-stretch">
        <div className="hidden lg:block">
          <OnboardingHero />
        </div>

        <section className="flex flex-col justify-center px-3 py-6 sm:px-8">
          <div className="flex items-center justify-between mb-6">
            <Link
              to="/"
              className="flex items-center gap-2 font-display font-bold text-base text-foreground lg:invisible"
            >
              <CalendarDays className="h-5 w-5 text-primary" />
              <span>EventCraft</span>
            </Link>
            <ThemeToggle compact />
          </div>

          <div className="mx-auto w-full max-w-md space-y-6">
            <header className="space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Welcome Back
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                Sign in to EventCraft
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your events, customize landing pages, and track attendees.
              </p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    className="pl-9"
                    placeholder="org@eventcraft.dev"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    className="pl-9"
                    placeholder="••••••••"
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                Sign in
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              New organization?{" "}
              <Link to="/signup" className="font-semibold text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
