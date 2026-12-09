import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Globe,
  GripVertical,
  LayoutTemplate,
  ListChecks,
  PlusCircle,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TicketCard } from "@/components/ui/TicketCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CapacityBar } from "@/components/ui/CapacityBar";

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = 24;
    const id = setInterval(() => {
      frame += 1;
      setVal(Math.round((frame / total) * target));
      if (frame >= total) clearInterval(id);
    }, 25);
    return () => clearInterval(id);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

const HOW_STEPS = [
  { num: "01", title: "Create", desc: "Set event date, venue, and free ticket tiers in a 5-step wizard.", icon: PlusCircle },
  { num: "02", title: "Design", desc: "Compose sections, colors, and fonts with live draft preview.", icon: LayoutTemplate },
  { num: "03", title: "Publish", desc: "Go live at a readable /event/slug URL with zero code.", icon: Globe },
  { num: "04", title: "Manage", desc: "Track capacity, search attendees, and export CSVs anytime.", icon: Users },
];

const FAQS = [
  {
    q: "Is EventCraft really free for organizers?",
    a: "Yes. EventCraft is built for free-admission events, workshops, and community conferences—no payment gateway setup required.",
  },
  {
    q: "How do you prevent ticket overselling?",
    a: "Every registration runs inside a database transaction with a pessimistic row lock on the event, enforcing per-category limits, event-wide caps, and registration windows.",
  },
  {
    q: "Can I preview my landing page before publishing?",
    a: "Yes. The landing-page builder uses the exact same renderer component as the public page, with both a live side-by-side preview and a full-screen draft mode.",
  },
  {
    q: "What custom form fields are supported?",
    a: "You can mix 9 field types—Short Text, Long Text, Email, Phone, Number (with min/max), Dropdown, Radio, Checkbox, and Date—validated on both client and server.",
  },
  {
    q: "Can I export my attendee list?",
    a: "Yes. Export all registrations as an RFC-4180 CSV with columns automatically generated from your custom form fields.",
  },
  {
    q: "What happens if a visitor has WebGL disabled?",
    a: "All 3D scenes automatically fall back to clean CSS gradients when WebGL is unavailable, on mobile screens, or when prefers-reduced-motion is enabled.",
  },
];

export default function HomeSections({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Stats Strip */}
      <section className="border-y border-border bg-surface py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-2 gap-6 lg:grid-cols-4 text-center">
          <div>
            <p className="font-display text-3xl font-bold text-primary">
              <CountUp target={9} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Dynamic field types</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-primary">
              <CountUp target={7} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Reorderable page sections</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-foreground">Real-time</p>
            <p className="mt-1 text-sm text-muted-foreground">Transactional seat tracking</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-foreground">1-Click</p>
            <p className="mt-1 text-sm text-muted-foreground">Dynamic CSV export</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            How it works
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            From idea to live registration in four steps
          </h2>
        </div>

        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="hidden lg:block origin-left absolute top-10 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-indigo-500/40 via-violet-500/60 to-amber-500/50"
          />

          {HOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className="relative rounded-xl border border-border bg-card p-6 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bento Features */}
      <section id="features" className="bg-surface-raised/50 border-y border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Everything you need to host with confidence
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
            {/* Visual Page Builder (7 cols) */}
            <motion.div
              whileHover={{ y: -3 }}
              className="md:col-span-7 rounded-xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <LayoutTemplate className="h-4 w-4" />
                Visual Page Builder
              </div>
              <h3 className="text-xl font-bold text-foreground">
                Reorderable sections &amp; live draft preview
              </h3>
              <p className="text-sm text-muted-foreground">
                Toggle About, Schedule, Speakers, Sponsors, Venue, FAQs, and Contact
                with custom colors and fonts.
              </p>
              <div className="rounded-lg border border-border bg-surface-raised p-3 space-y-2">
                {["About Event", "Keynote Schedule", "Featured Speakers"].map((sec, i) => (
                  <motion.div
                    key={sec}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2">
                      <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                      {sec}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">Visible</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Dynamic Form Builder (5 cols) */}
            <motion.div
              whileHover={{ y: -3 }}
              className="md:col-span-5 rounded-xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <ListChecks className="h-4 w-4" />
                Dynamic Form Builder
              </div>
              <h3 className="text-xl font-bold text-foreground">
                9 field types, dual validation
              </h3>
              <div className="space-y-2 pt-1">
                {["Full Name (Text · Required)", "Dietary Preference (Dropdown)", "GitHub Handle (Optional)"].map(
                  (f, i) => (
                    <motion.div
                      key={f}
                      initial={{ opacity: 0, scale: 0.96 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.12 * i }}
                      className="rounded-md border border-border bg-surface-raised px-3 py-2 text-xs text-foreground flex items-center justify-between"
                    >
                      <span>{f}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    </motion.div>
                  )
                )}
              </div>
            </motion.div>

            {/* Ticket Categories & Capacity (5 cols) */}
            <motion.div
              whileHover={{ y: -3 }}
              className="md:col-span-5 rounded-xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Ticket className="h-4 w-4" />
                Ticket Categories &amp; Capacity
              </div>
              <h3 className="text-xl font-bold text-foreground">
                Zero overselling under concurrency
              </h3>
              <div className="space-y-3 pt-1">
                <CapacityBar registered={84} max={100} />
                <CapacityBar registered={45} max={50} />
              </div>
            </motion.div>

            {/* Participant Management (7 cols) */}
            <motion.div
              whileHover={{ y: -3 }}
              className="md:col-span-7 rounded-xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                  <FileSpreadsheet className="h-4 w-4" />
                  Participant Management
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-raised px-2.5 py-1 text-xs font-medium text-foreground">
                  <Download className="h-3 w-3" />
                  Export CSV
                </span>
              </div>
              <h3 className="text-xl font-bold text-foreground">
                Search, filter, inspect, and export attendees
              </h3>
              <div className="rounded-lg border border-border overflow-hidden text-xs">
                <div className="grid grid-cols-3 bg-surface-raised px-3 py-2 font-semibold text-muted-foreground">
                  <span>Code</span>
                  <span>Email</span>
                  <span>Ticket</span>
                </div>
                <div className="divide-y divide-border">
                  <div className="grid grid-cols-3 px-3 py-2 text-foreground">
                    <span className="font-mono">TF27-8K3QZ</span>
                    <span className="truncate">alex@acme.dev</span>
                    <span>VIP Pass</span>
                  </div>
                  <div className="grid grid-cols-3 px-3 py-2 text-foreground">
                    <span className="font-mono">TF27-4M9PL</span>
                    <span className="truncate">priya@tech.io</span>
                    <span>General</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Product Preview */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Organizer Workspace
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Built for clarity from day one
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-border bg-surface p-4 sm:p-6 shadow-xl lg:rotate-[-0.5deg]"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <TicketCard
              notchBgClass="bg-surface"
              top={
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground">LIVE EVENTS</p>
                    <p className="text-2xl font-bold text-foreground">4</p>
                  </div>
                  <StatusBadge status="PUBLISHED" />
                </div>
              }
              bottom={<span className="text-xs text-muted-foreground">TechFest 2027 · /event/techfest-2027</span>}
            />
            <TicketCard
              notchBgClass="bg-surface"
              top={
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground">REGISTRATIONS</p>
                    <p className="text-2xl font-bold text-foreground">412</p>
                  </div>
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
              }
              bottom={<CapacityBar registered={412} max={500} />}
            />
            <TicketCard
              notchBgClass="bg-surface"
              top={
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground">WAITLIST / CLOSED</p>
                    <p className="text-2xl font-bold text-foreground">1</p>
                  </div>
                  <StatusBadge status="CLOSED" />
                </div>
              }
              bottom={<span className="text-xs text-muted-foreground">AI Workshop · Sold out</span>}
            />
          </div>
        </motion.div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="border-t border-border bg-surface py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              FAQ
            </span>
            <h2 className="text-3xl font-bold text-foreground">Common questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-xl border border-border bg-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-5 py-4 text-left font-medium text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Band */}
      <section className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Ready to publish your next event?
          </h2>
          <p className="text-indigo-100 max-w-xl mx-auto">
            Create your organization account in seconds and launch a custom event
            page today.
          </p>
          <div className="pt-1">
            <Link to={isLoggedIn ? "/dashboard" : "/signup"}>
              <Button size="lg" variant="secondary" className="font-semibold">
                {isLoggedIn ? "Open Dashboard" : "Get Started Free"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-display font-bold text-foreground">
            <Ticket className="h-4 w-4 text-primary" />
            EventCraft
          </div>
          <div className="flex flex-wrap gap-5">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how-it-works" className="hover:text-foreground">How it works</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <Link to="/login" className="hover:text-foreground">Log in</Link>
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} EventCraft. Built for organizers.</p>
        </div>
      </footer>
    </>
  );
}
