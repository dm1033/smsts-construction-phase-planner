import { useEffect, useState } from "react";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HardHat,
  Layers,
  Map,
  MousePointer2,
  Play,
  Ruler,
  ShieldCheck,
  Siren,
  Sparkles,
  Timer,
  X,
} from "lucide-react";

export type DemoMode = "walkthrough" | "howto";

const WALKTHROUGH: {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Map;
  body: string[];
  callout?: string;
  tip?: string;
}[] = [
  {
    id: "welcome",
    title: "What you are about to see",
    subtitle: "SMSTS Construction Phase Planning Challenge",
    icon: HardHat,
    body: [
      "Delegates act as Principal Contractor under CDM 2015.",
      "They plan a live construction phase: site establishment, RAMS, a CAD-style site layout, then emergency response.",
      "Pass mark is 80%. Unresolved critical spatial failures block a clean pass — just like weak planning would on a real site.",
    ],
    callout: "Built for SMSTS courses, in-company training and pre-start briefings.",
    tip: "Typical session: 45 minutes (training timer) or a full 4-hour assessment block.",
  },
  {
    id: "scenario",
    title: "Step 1 — Choose a scenario",
    subtitle: "Three UK-style projects",
    icon: Map,
    body: [
      "Urban high-rise residential — neighbours, basements, services and public interface.",
      "Highway works — live traffic, excavations, deliveries and temporary works options.",
      "Industrial plant upgrade — plant, formwork, permits and lifting.",
      "Each scenario has locked site constraints (buildings, roads, public, water) that the plan must respect.",
    ],
    tip: "For a sales demo, start with Urban — it shows perimeter, welfare and crane radius clearly.",
  },
  {
    id: "briefing",
    title: "Step 2 — Briefing & clock",
    subtitle: "Pre-construction information style",
    icon: BookOpen,
    body: [
      "Delegates read constraints and the four-stage assessment structure.",
      "Press “Enter site · start clock” to begin the timed session.",
      "Use Training timer (45 min) for demos and classroom practice; 4 hours for formal assessment feel.",
    ],
    callout: "The dutyholder role is explicit: plan, manage, monitor and coordinate the construction phase so far as is reasonably practicable (Reg 13).",
  },
  {
    id: "phase1",
    title: "Step 3 — Site establishment (Stage 1)",
    subtitle: "Welfare, perimeter, access before groundworks",
    icon: Layers,
    body: [
      "Use Place establishment kit for a fast starting layout, then improve it with CAD tools.",
      "Draw continuous hoarding/boundary, place gates, welfare (Schedule 2), induction, assembly and fire points.",
      "Segregate pedestrian and vehicle routes — this is scored against Regs 17, 18, 27, 28 and Schedule 2.",
      "Confirm Stage 1 complete before moving on — sequencing matters.",
    ],
    tip: "Demo script: place kit → draw one timber hoarding polyline → move welfare if it sits under a future crane radius.",
  },
  {
    id: "cad",
    title: "Step 4 — CAD site plan tools",
    subtitle: "Draw the plan, not just stamp tiles",
    icon: MousePointer2,
    body: [
      "Left palette: Select, Boundaries, Roads, Bases, Excavations, Signs, Welfare, Plant/TW, Draw.",
      "Polylines: click points, then Enter or double-click to finish (hoarding, roads, walkways, emergency access).",
      "Rectangles: click two corners for bases, excavations, platforms and hatch zones.",
      "Dimensions: click start and end — switch m/mm on the command bar.",
      "Right panel: Properties, Safety (TW design CTA), Evidence (justify placement), Outcome, Comments + layers.",
    ],
    callout: "1 cell = 1 metre. Grid and snap keep drawings tidy for tutor review.",
    tip: "Shortcuts: V select · D dimension · Z hatch · Del delete · Ctrl+Z undo · ? help",
  },
  {
    id: "rams",
    title: "Step 5 — RAMS (Stage 2)",
    subtitle: "Hierarchy of controls, not copy-paste",
    icon: ClipboardList,
    body: [
      "Include at least four significant hazards for the scenario.",
      "Choose hierarchy level (eliminate → PPE), write method steps, residual risk, reg refs and monitoring.",
      "Reference Temporary Works / BS 5975 and permit-to-load thinking where plant and excavations appear.",
      "Add written justifications (perimeter, traffic segregation, TW approach) in plain professional English.",
    ],
    tip: "Strong answers mention SFARP, residual risk and how layout controls support the method statement.",
  },
  {
    id: "layout",
    title: "Step 6 — Main works layout (Stage 3)",
    subtitle: "Temporary works, lifting, logistics",
    icon: Ruler,
    body: [
      "Place main works kit or draw excavations, crane/scaffold bases, storage and plant parks.",
      "Watch the outcomes strip: welfare inside crane radius, blocked emergency routes, deep excavations without edge protection.",
      "Toggle Radius on the command bar to show indicative crane operating envelopes (educational only).",
      "Acknowledge professional Temporary Works design where flagged — link opens temporaryworksconsulting.com.",
    ],
    callout: "This tool does not complete structural design. It trains when to call for competent design.",
  },
  {
    id: "outcomes",
    title: "Step 7 — Live outcomes & critical fails",
    subtitle: "Safety, programme, cost, environment",
    icon: AlertTriangle,
    body: [
      "Immediate outcomes appear as you plan (conflicts, missing public protection, spoil too close to dig).",
      "Delayed outcomes show later consequences (programme delay from one-way failure, environmental risk from washout).",
      "Critical failures reduce total score below 80% until corrected — tutor review may still apply.",
      "Completeness % on the status bar is a coaching cue, not the final mark.",
    ],
    tip: "Great demo moment: deliberately place welfare under the crane radius, show the critical fail, then fix it.",
  },
  {
    id: "emergency",
    title: "Step 8 — Emergencies & close-out (Stage 4)",
    subtitle: "Two random injects under time pressure",
    icon: Siren,
    body: [
      "Two emergencies are injected from a scenario-relevant pool (fire, service strike, collapse risk, public interface, etc.).",
      "Delegates write immediate actions and justification, and tick if the layout was updated.",
      "Close-out notes for emergency procedures and the health & safety file complete the sequencing score.",
    ],
  },
  {
    id: "report",
    title: "Step 9 — Score & debrief",
    subtitle: "Transparent assessment for tutor and delegate",
    icon: ShieldCheck,
    body: [
      "Breakdown: Layout/Part 4 (35) · RAMS (25) · Justifications (20) · Sequencing/TW (10) · Emergency (10).",
      "Pass ≥ 80% with no blocking critical spatial failures.",
      "Strengths, gaps, reg status matrix and planning outcomes support tutor debrief.",
      "Export PNG or JSON of the plan for course records; Print/PDF via the browser.",
    ],
    callout: "Ideal for SMSTS end-of-course construction phase plan exercises and competency evidence packs.",
  },
  {
    id: "sell",
    title: "Step 10 — How training providers use it",
    subtitle: "Classroom, remote and commercial packaging",
    icon: Sparkles,
    body: [
      "Project the demo on a classroom screen, then give each delegate a seat for a timed attempt.",
      "Use 45-minute training timer for practice; full timer for assessment-style runs.",
      "Mobile/tablet works for catalogue placement; laptop/desktop is best for full CAD drawing.",
      "Pair with Temporary Works design referrals when crane bases, piling mats or deep basements appear.",
    ],
    tip: "Next: press “Try guided practice” to open the Urban scenario with coaching tips on-screen.",
  },
];

const HOWTO_SECTIONS: {
  title: string;
  items: string[];
}[] = [
  {
    title: "Before you start",
    items: [
      "Use a laptop or large tablet landscape for the full CAD workspace.",
      "Enable Training timer (45 min) for first practice; switch off for a longer assessment feel.",
      "Autosave keeps progress in this browser — do not clear site data mid-session.",
    ],
  },
  {
    title: "Stage 1 — Establishment",
    items: [
      "Open briefing → Enter site.",
      "Click Place establishment kit, then adjust with CAD tools.",
      "Boundaries group: Timber/Steel hoarding (polyline), gates (stamp).",
      "Roads group: temporary road, pedestrian walkway, emergency access.",
      "Welfare stamps or Object catalogue for toilets, canteen, drying, first aid, induction.",
      "Tick Stage 1 complete → Continue to RAMS.",
    ],
  },
  {
    title: "CAD drawing cheatsheet",
    items: [
      "Polyline tools: click–click–click, then Enter or Finish line (or double-click).",
      "Rect tools (bases/excavations/zones): click first corner, then opposite corner.",
      "Select (V): click object, drag to move. Shift+click multi-select.",
      "Delete (Del), Undo (Ctrl+Z), Duplicate (Ctrl+D), Rotate (R).",
      "Properties panel: edit label, size, depth; Evidence tab for justification text.",
      "Layers: hide/show or lock whole layers. Grid/Snap toggles on the command bar.",
    ],
  },
  {
    title: "Stage 2 — RAMS",
    items: [
      "Include ≥4 hazards. Prefer engineering controls over PPE-only.",
      "Method steps should be specific to the layout you drew.",
      "Mention Temporary Works process (design, check, permit to load) where relevant.",
      "Complete the three written justifications with regulation references.",
    ],
  },
  {
    title: "Stage 3 — Layout",
    items: [
      "Place main works kit or draw excavations, crane base, scaffold, storage.",
      "Fix any critical warnings (red) before continuing.",
      "Add dimensions on key clearances; keep emergency routes clear of plant/storage.",
      "Acknowledge TW design flags on Safety tab when shown.",
    ],
  },
  {
    title: "Stage 4 — Emergencies",
    items: [
      "Read each injected emergency carefully.",
      "Write actions + justification (who does what, first, and why).",
      "Update the plan if the emergency requires layout change, then tick layout updated.",
      "Add emergency procedures and H&S file notes, then submit.",
    ],
  },
  {
    title: "Scoring tips",
    items: [
      "80% pass; critical spatial fails block a clean pass even if other scores look high.",
      "Continuous perimeter + segregated access + complete welfare score well.",
      "Justify key placements; dimension the plan; keep emergency arrangements clear.",
      "Export PNG/JSON before leaving the report screen if you need a record.",
    ],
  },
];

export function DemoWalkthrough({
  open,
  onClose,
  onStartPractice,
}: {
  open: boolean;
  onClose: () => void;
  onStartPractice: () => void;
}) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setStep((s) => Math.min(WALKTHROUGH.length - 1, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const s = WALKTHROUGH[step];
  const Icon = s.icon;
  const pct = Math.round(((step + 1) / WALKTHROUGH.length) * 100);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-fg/45 backdrop-blur-[2px]"
        aria-label="Close demonstration"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl max-h-[92dvh] overflow-hidden rounded-t-2xl sm:rounded-2xl border border-border bg-surface shadow-2xl flex flex-col">
        <div className="sky-band border-b border-border px-4 sm:px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
                Live demonstration · {step + 1} of {WALKTHROUGH.length}
              </div>
              <h2 id="demo-title" className="text-xl sm:text-2xl font-bold text-fg mt-0.5">
                {s.title}
              </h2>
              <p className="text-sm text-muted mt-0.5">{s.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="size-10 rounded-lg border border-border bg-surface inline-flex items-center justify-center text-muted hover:text-fg shrink-0"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-surface-3 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Icon className="size-6" />
            </div>
            <Badge tone="info">Prospect & tutor walkthrough</Badge>
          </div>

          <ul className="space-y-2.5">
            {s.body.map((line) => (
              <li
                key={line}
                className="flex gap-2.5 text-sm text-fg leading-relaxed"
              >
                <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {s.callout && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-fg leading-relaxed">
              <strong className="text-primary">Key message: </strong>
              {s.callout}
            </div>
          )}
          {s.tip && (
            <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-fg leading-relaxed">
              <strong className="text-accent-fg">Demo tip: </strong>
              {s.tip}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-1">
            {WALKTHROUGH.map((w, i) => (
              <button
                key={w.id}
                type="button"
                title={w.title}
                onClick={() => setStep(i)}
                className={cn(
                  "size-2.5 rounded-full transition",
                  i === step ? "bg-primary scale-125" : "bg-border hover:bg-muted",
                )}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="border-t border-border px-4 sm:px-6 py-3 flex flex-wrap items-center gap-2 bg-surface-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={step === 0}
            onClick={() => setStep((x) => x - 1)}
          >
            <ChevronLeft className="size-4" /> Back
          </Button>
          {step < WALKTHROUGH.length - 1 ? (
            <Button size="sm" onClick={() => setStep((x) => x + 1)}>
              Next <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={onStartPractice}>
              <Play className="size-4" /> Try guided practice
            </Button>
          )}
          <Button variant="ghost" size="sm" className="ml-auto" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export function HowToUsePanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [openIdx, setOpenIdx] = useState(0);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-fg/45 backdrop-blur-[2px]"
        aria-label="Close instructions"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl max-h-[92dvh] overflow-hidden rounded-t-2xl sm:rounded-2xl border border-border bg-surface shadow-2xl flex flex-col">
        <div className="border-b border-border px-4 sm:px-6 py-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
              Detailed instructions
            </div>
            <h2 className="text-xl font-bold text-fg mt-0.5">How to use the planner</h2>
            <p className="text-sm text-muted">
              Step-by-step for delegates, tutors and first-time users
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-10 rounded-lg border border-border bg-surface-2 inline-flex items-center justify-center"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2">
          {HOWTO_SECTIONS.map((sec, i) => {
            const openSec = openIdx === i;
            return (
              <div
                key={sec.title}
                className="rounded-xl border border-border bg-surface-2 overflow-hidden"
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between gap-2 px-3 py-3 text-left min-h-12"
                  onClick={() => setOpenIdx(openSec ? -1 : i)}
                >
                  <span className="font-bold text-sm text-fg">{sec.title}</span>
                  <ChevronRight
                    className={cn(
                      "size-4 text-muted transition",
                      openSec && "rotate-90",
                    )}
                  />
                </button>
                {openSec && (
                  <ol className="px-3 pb-3 space-y-1.5 list-decimal list-inside text-sm text-muted leading-relaxed">
                    {sec.items.map((item) => (
                      <li key={item} className="pl-1">
                        <span className="text-fg">{item}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </div>
        <div className="border-t border-border px-4 py-3 flex justify-end bg-surface-2">
          <Button onClick={onClose}>Got it</Button>
        </div>
      </div>
    </div>
  );
}

export function CoachTips({ phase }: { phase: number }) {
  const [open, setOpen] = useState(true);
  const tips: Record<number, { title: string; lines: string[] }> = {
    1: {
      title: "Coach · Stage 1 Establishment",
      lines: [
        "Start with Place establishment kit, then improve the layout.",
        "Draw continuous hoarding (polyline) and check gates / CCTV.",
        "Keep pedestrian routes off plant and vehicle routes.",
        "Welfare must be available before groundworks (Schedule 2).",
        "Tick Stage 1 complete when perimeter, welfare and access look competent.",
      ],
    },
    2: {
      title: "Coach · Stage 2 RAMS",
      lines: [
        "Include at least four significant hazards.",
        "Push hierarchy above PPE — engineering and admin controls first.",
        "Link method steps to the plan you drew in Stage 1.",
        "Mention TW design / permit where cranes, digs or formwork appear.",
        "Write three justifications with regulation references.",
      ],
    },
    3: {
      title: "Coach · Stage 3 Layout",
      lines: [
        "Place main works kit or draw excavations and crane bases.",
        "Watch critical warnings — welfare under crane radius fails the pass.",
        "Keep emergency access clear of plant and storage.",
        "Add dimensions and edge protection for deep digs.",
        "Acknowledge TW design on the Safety tab when flagged.",
      ],
    },
    4: {
      title: "Coach · Stage 4 Emergencies",
      lines: [
        "Answer both injected emergencies with clear first actions.",
        "Say who is in charge, who is evacuated, who is called.",
        "Update the layout if the emergency needs a physical change.",
        "Complete emergency procedures and H&S file notes.",
        "Submit when ready — critical fails still block a clean pass.",
      ],
    },
  };
  const t = tips[phase] ?? tips[1];

  return (
    <Card className="p-0 overflow-hidden border-primary/25">
      <button
        type="button"
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-primary/8 text-left min-h-11"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2 text-sm font-bold text-fg">
          <Timer className="size-4 text-primary" />
          {t.title}
        </span>
        <Badge tone="info">{open ? "Hide" : "Show"}</Badge>
      </button>
      {open && (
        <ul className="px-3 py-2.5 space-y-1.5 text-xs text-muted leading-relaxed">
          {t.lines.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="text-primary font-bold">·</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function HomeDemoCards({
  onOpenWalkthrough,
  onOpenHowTo,
  onStartPractice,
}: {
  onOpenWalkthrough: () => void;
  onOpenHowTo: () => void;
  onStartPractice: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-xl)] border-2 border-primary/20 bg-surface p-5 sm:p-6 card-float">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wide">
            <Play className="size-3.5" />
            For prospects & new users
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-fg mt-1">
            Demonstration & how to use
          </h2>
          <p className="text-sm text-muted mt-1 max-w-xl leading-relaxed">
            Walk through a 10-step product demo, open detailed instructions, or
            jump into guided practice on the Urban scenario with on-screen coaching.
          </p>
        </div>
        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
          <Button className="w-full sm:w-auto" onClick={onOpenWalkthrough}>
            <Sparkles className="size-4" /> Watch demonstration
          </Button>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              className="flex-1 sm:flex-none"
              onClick={onOpenHowTo}
            >
              <BookOpen className="size-4" /> Detailed instructions
            </Button>
            <Button
              variant="secondary"
              className="flex-1 sm:flex-none"
              onClick={onStartPractice}
            >
              <Play className="size-4" /> Guided practice
            </Button>
          </div>
        </div>
      </div>
      <div className="mt-4 grid sm:grid-cols-3 gap-2 text-xs">
        {[
          { n: "10", l: "Demo slides" },
          { n: "4", l: "Assessment stages" },
          { n: "80%", l: "Pass mark" },
        ].map((x) => (
          <div
            key={x.l}
            className="rounded-lg border border-border bg-surface-2 px-3 py-2 flex items-center gap-2"
          >
            <span className="text-lg font-bold text-primary tabular-nums">{x.n}</span>
            <span className="text-muted font-medium">{x.l}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
