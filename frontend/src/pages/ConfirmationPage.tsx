import { Link, useLocation, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import type { PublicRegistrationResult } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";

export function ConfirmationPage() {
  const { slug } = useParams();
  const location = useLocation();
  const result = location.state as PublicRegistrationResult | null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 gap-6">
      <div className="h-[220px] w-full max-w-md">
        <LazyThreeBackground
          variant="confirmation"
          eventName={result?.eventName}
          registrationCode={result?.registrationCode}
        />
      </div>
      <Card className="relative z-10 w-full max-w-md shadow-xl text-center">
        <CardHeader className="space-y-2">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <CardTitle className="text-2xl">Registration Confirmed!</CardTitle>
          <p className="text-sm text-muted-foreground">
            {result ? result.eventName : "You are all set for the event."}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {result ? (
            <div className="rounded-lg border bg-slate-50 p-4 space-y-2 text-sm">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Registration Code
              </p>
              <p className="font-mono text-2xl font-bold text-primary">
                {result.registrationCode}
              </p>
              <div className="pt-2 border-t text-xs text-muted-foreground space-y-1">
                <p>Ticket: {result.ticketCategoryName}</p>
                <p>Confirmation sent to: {result.email}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Your registration has been recorded.
            </p>
          )}

          <Link to={`/event/${slug}`}>
            <Button variant="outline" className="w-full">
              Back to Event Page
            </Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
