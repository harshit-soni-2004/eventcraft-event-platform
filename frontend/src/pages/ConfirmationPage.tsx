import { Link, useLocation, useParams } from "react-router-dom";
import QRCode from "qrcode";
import { CalendarPlus, CheckCircle2, Download } from "lucide-react";
import type { PublicRegistrationResult } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";

interface ConfirmationState extends PublicRegistrationResult {
  eventDate?: string;
  startTime?: string | null;
  endTime?: string | null;
  venue?: string | null;
  accentColor?: string;
}

function downloadIcs(state: ConfirmationState) {
  const dateCompact = (state.eventDate || "2027-01-01").replace(/-/g, "");
  const start = state.startTime ? state.startTime.replace(/:/g, "").slice(0, 4) + "00" : "090000";
  const end = state.endTime ? state.endTime.replace(/:/g, "").slice(0, 4) + "00" : "170000";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EventCraft//Event Registration//EN",
    "BEGIN:VEVENT",
    `UID:${state.registrationCode}@eventcraft`,
    `DTSTART:${dateCompact}T${start}`,
    `DTEND:${dateCompact}T${end}`,
    `SUMMARY:${state.eventName}`,
    `LOCATION:${state.venue || "TBD"}`,
    `DESCRIPTION:Registration Code: ${state.registrationCode} (${state.ticketCategoryName})`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${state.eventSlug || "event"}-invite.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

async function downloadTicketPng(state: ConfirmationState) {
  const qrDataUrl = await QRCode.toDataURL(state.registrationCode, {
    width: 220,
    margin: 1,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 420;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 900, 420);

  ctx.fillStyle = state.accentColor || "#6366f1";
  ctx.fillRect(0, 0, 900, 14);

  ctx.fillStyle = "#a5b4fc";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("EVENTCRAFT · ADMIT ONE", 48, 66);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText(state.eventName.slice(0, 28), 48, 130);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "20px sans-serif";
  ctx.fillText(`Ticket: ${state.ticketCategoryName}`, 48, 190);
  ctx.fillText(`Attendee: ${state.email}`, 48, 226);
  if (state.eventDate) {
    ctx.fillText(`Date: ${state.eventDate}`, 48, 262);
  }

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 30px monospace";
  ctx.fillText(state.registrationCode, 48, 345);

  const img = new Image();
  img.onload = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(620, 90, 220, 220);
    ctx.drawImage(img, 620, 90, 220, 220);
    const link = document.createElement("a");
    link.download = `ticket-${state.registrationCode}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  img.src = qrDataUrl;
}

export function ConfirmationPage() {
  const { slug } = useParams();
  const location = useLocation();
  const result = location.state as ConfirmationState | null;
  const accent = result?.accentColor || "#10b981";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 gap-6">
      <div className="h-[220px] w-full max-w-md">
        <LazyThreeBackground
          variant="confirmation"
          eventName={result?.eventName}
          registrationCode={result?.registrationCode}
          accentColor={accent}
        />
      </div>
      <Card className="relative z-10 w-full max-w-md shadow-xl text-center bg-white text-slate-900">
        <CardHeader className="space-y-2">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <CardTitle className="text-2xl text-slate-900">Registration Confirmed!</CardTitle>
          <p className="text-sm text-slate-600">
            {result ? result.eventName : "You are all set for the event."}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {result ? (
            <>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Registration Code
                </p>
                <p className="font-mono text-2xl font-bold" style={{ color: accent }}>
                  {result.registrationCode}
                </p>
                <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
                  <p>Ticket: {result.ticketCategoryName}</p>
                  <p>Confirmation sent to: {result.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadTicketPng(result)}
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  Download Ticket
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadIcs(result)}
                >
                  <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
                  Add to Calendar
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              Your registration has been recorded.
            </p>
          )}

          <Link to={`/event/${slug}`} className="block">
            <Button variant="ghost" className="w-full text-slate-700 hover:bg-slate-100">
              Back to Event Page
            </Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
