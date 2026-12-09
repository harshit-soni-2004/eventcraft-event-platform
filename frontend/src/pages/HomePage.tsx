import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck2, LayoutTemplate, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6 text-center lg:text-left">
            <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200">
              No-code Event Pages &amp; Registration
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Launch unforgettable events in minutes.
            </h1>
            <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-slate-300">
              Design custom landing pages, build dynamic registration forms, manage
              free ticket capacity, and track attendees from one clean dashboard.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/signup">
                    <Button size="lg">
                      Start Hosting Free
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white"
                    >
                      Organization Login
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="h-[280px] sm:h-[340px] w-full rounded-2xl border border-white/10 bg-slate-900/40 overflow-hidden">
            <LazyThreeBackground variant="hero" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <LayoutTemplate className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Visual Page Builder</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Reorderable sections for Schedule, Speakers, Sponsors, Venue, and FAQs
            with live draft preview.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CalendarCheck2 className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Dynamic Forms &amp; Tickets</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Define 9 custom field types and free ticket categories with transactional
            capacity enforcement.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <ShieldCheck className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Attendee Management</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Search participants, filter by ticket tier or date, inspect answers, and
            export CSVs anytime.
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
