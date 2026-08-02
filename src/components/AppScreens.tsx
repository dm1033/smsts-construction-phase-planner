import { useEffect, useState } from "react";
import {
  getScenario,
  PHASES,
  SCENARIOS,
  type ScenarioId,
} from "@/lib/cdm-data";
import { beginPlay, useGameStore } from "@/store/game-store";
import { formatTime } from "@/lib/utils";
import { Badge, Button, Card, ProgressBar } from "@/components/ui";
import {
  Phase1Panel,
  Phase2Panel,
  Phase3Panel,
  Phase4Panel,
  PhaseTabs,
} from "@/components/PhasePanels";
import {
  CoachTips,
  DemoWalkthrough,
  HomeDemoCards,
  HowToUsePanel,
} from "@/components/DemoGuide";
import {
  Building2,
  HardHat,
  Map,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";

export function AppRoot() {
  const screen = useGameStore((s) => s.screen);
  if (screen === "home") return <HomeScreen />;
  if (screen === "briefing") return <BriefingScreen />;
  if (screen === "play") return <PlayScreen />;
  return <ReportScreen />;
}

function HomeScreen() {
  const startScenario = useGameStore((s) => s.startScenario);
  const demoMode = useGameStore((s) => s.demoMode);
  const setDemoMode = useGameStore((s) => s.setDemoMode);
  const [demoOpen, setDemoOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);

  function startGuidedPractice() {
    setDemoMode(true);
    try {
      sessionStorage.setItem("cdm-coach-tips", "1");
    } catch {
      /* ignore */
    }
    startScenario("urban");
    // brief delay so startScenario applies, then enter play from briefing via beginPlay
    // User still sees briefing — better UX: go to briefing with toast
    useGameStore.getState().setToast(
      "Guided practice: Training timer on · coaching tips enabled after you enter site",
    );
  }

  return (
    <div className="min-h-dvh">
      <header className="sky-band border-b border-border/60">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 border border-border px-3 py-1 text-primary text-sm font-semibold mb-3 card-elevated">
              <HardHat className="size-4" />
              CDM 2015 · Construction Phase Planner
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-fg">
              Plan the site.{" "}
              <span className="text-primary">Pass the phase.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-muted text-sm sm:text-base leading-relaxed">
              Professional CAD-style site planning for SMSTS courses — draw
              hoardings, roads, excavations and zones; score against CDM Part 4.
              Pass mark <strong className="text-fg">80%</strong>. Critical
              safety failures block a clean pass.
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2">
            <label className="flex items-center gap-2 text-sm text-fg min-h-11 bg-surface/90 border border-border rounded-[var(--radius-md)] px-3 card-elevated">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
              />
              Training timer ({demoMode ? "45 min" : "4 hours"})
            </label>
            <Badge tone="info">UK · CITB SMSTS-ready · CAD workspace</Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <HomeDemoCards
          onOpenWalkthrough={() => setDemoOpen(true)}
          onOpenHowTo={() => setHowToOpen(true)}
          onStartPractice={startGuidedPractice}
        />

        <section className="grid sm:grid-cols-3 gap-3">
          {[
            {
              icon: Map,
              t: "CAD-style site plan",
              d: "Draw boundaries, routes, dimensions and hatch zones — clearer than flipcharts.",
            },
            {
              icon: ShieldCheck,
              t: "CDM Part 4 + RAMS",
              d: "Live Regs 16–35 checklist, hierarchy of controls, BS 5975 TW awareness.",
            },
            {
              icon: Timer,
              t: "Outcomes under pressure",
              d: "Spatial critical failures, emergencies, debrief with gap analysis.",
            },
          ].map((f) => (
            <Card
              key={f.t}
              className="p-4 hover:border-primary/40 transition-colors"
            >
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                <f.icon className="size-5" />
              </div>
              <div className="font-semibold text-fg">{f.t}</div>
              <p className="text-sm text-muted mt-1 leading-relaxed">{f.d}</p>
            </Card>
          ))}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="size-5 text-accent" />
            <h2 className="text-lg font-bold text-fg">
              Select a construction scenario
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {SCENARIOS.map((s, i) => (
              <Card
                key={s.id}
                className="flex flex-col p-5 overflow-hidden relative border-2 hover:border-primary/50 transition-colors"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{
                    background:
                      i === 0
                        ? "linear-gradient(90deg,#1d8f6a,#7bc96f)"
                        : i === 1
                          ? "linear-gradient(90deg,#2b7fd4,#7ec8f0)"
                          : "linear-gradient(90deg,#f5a623,#f6d365)",
                  }}
                />
                <div className="flex items-center gap-2 text-xs text-subtle mb-2 mt-1">
                  <Building2 className="size-3.5" />
                  Focus regs {s.focusRegs.join(", ")}
                </div>
                <h3 className="text-lg font-bold text-fg leading-snug">
                  {s.title}
                </h3>
                <p className="text-sm text-primary font-medium mt-0.5">
                  {s.subtitle}
                </p>
                <p className="text-sm text-muted mt-3 flex-1 leading-relaxed">
                  {s.description}
                </p>
                <ul className="mt-3 space-y-1 text-xs text-subtle">
                  {s.constraints.slice(0, 2).map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
                <Button
                  className="mt-4 w-full"
                  onClick={() => startScenario(s.id as ScenarioId)}
                >
                  Open briefing
                </Button>
              </Card>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius-xl)] border border-border bg-surface p-5 text-sm text-muted leading-relaxed card-elevated">
          <strong className="text-fg">Dutyholder role:</strong> You are the
          Principal Contractor under CDM 2015. Plan, manage, monitor and
          coordinate the construction phase so far as is reasonably practicable
          (Reg 13). This simulator trains competence — it does not replace a
          formal Construction Phase Plan or Temporary Works design.
        </section>
      </main>

      <DemoWalkthrough
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        onStartPractice={() => {
          setDemoOpen(false);
          startGuidedPractice();
        }}
      />
      <HowToUsePanel open={howToOpen} onClose={() => setHowToOpen(false)} />
      <ToastBanner />
    </div>
  );
}

function BriefingScreen() {
  const scenarioId = useGameStore((s) => s.scenarioId);
  const setScreen = useGameStore((s) => s.setScreen);
  if (!scenarioId) return null;
  const scenario = getScenario(scenarioId);

  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Button variant="ghost" className="mb-4" onClick={() => setScreen("home")}>
          ← Scenarios
        </Button>
        <Card className="p-6 sm:p-8">
          <div className="text-xs font-semibold uppercase tracking-wide text-primary mb-2">
            Pre-construction briefing
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-fg">
            {scenario.title}
          </h1>
          <p className="mt-1 text-muted">{scenario.subtitle}</p>
          <p className="mt-4 text-sm text-fg leading-relaxed">
            {scenario.description}
          </p>

          <h2 className="mt-6 text-sm font-bold text-fg">
            Site constraints (from PCI)
          </h2>
          <ul className="mt-2 space-y-2">
            {scenario.constraints.map((c) => (
              <li
                key={c}
                className="text-sm text-muted flex gap-2 rounded-lg bg-surface-2 border border-border px-3 py-2"
              >
                <span className="text-primary font-bold">·</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-6 text-sm font-bold text-fg">
            Assessment structure
          </h2>
          <ol className="mt-2 space-y-2 list-decimal list-inside text-sm text-muted">
            {PHASES.map((p) => (
              <li key={p.id}>
                <span className="text-fg font-medium">{p.title}</span> —{" "}
                {p.objective}
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-xl border border-border bg-surface-2 p-4 text-sm text-muted leading-relaxed">
            <strong className="text-fg">How this run works:</strong> establish
            the site with CAD tools, write RAMS, complete the construction phase
            layout, then handle two injected emergencies. Pass mark 80%. Critical
            spatial failures (e.g. welfare under a crane radius) block a clean
            pass until fixed.
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button size="lg" onClick={() => beginPlay()}>
              Enter site · start clock
            </Button>
            <Button size="lg" variant="secondary" onClick={() => setScreen("home")}>
              Cancel
            </Button>
          </div>
        </Card>
      </div>
      <ToastBanner />
    </div>
  );
}

function ToastBanner() {
  const toast = useGameStore((s) => s.toast);
  const setToast = useGameStore((s) => s.setToast);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast, setToast]);
  if (!toast) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-md w-[calc(100%-2rem)] rounded-[var(--radius-lg)] border border-border bg-fg text-primary-fg px-4 py-3 text-sm shadow-lg">
      {toast}
    </div>
  );
}

function PlayScreen() {
  const scenarioId = useGameStore((s) => s.scenarioId);
  const phase = useGameStore((s) => s.phase);
  const tick = useGameStore((s) => s.tick);
  const remainingMs = useGameStore((s) => s.remainingMs);
  const submit = useGameStore((s) => s.submit);
  const reset = useGameStore((s) => s.reset);
  const now = useGameStore((s) => s.now);
  const demoMode = useGameStore((s) => s.demoMode);
  const [coachOn, setCoachOn] = useState(false);

  useEffect(() => {
    try {
      setCoachOn(sessionStorage.getItem("cdm-coach-tips") === "1" || demoMode);
    } catch {
      setCoachOn(demoMode);
    }
  }, [demoMode]);

  useEffect(() => {
    const id = window.setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [tick]);

  useEffect(() => {
    if (remainingMs() <= 0) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  if (!scenarioId) return null;
  const scenario = getScenario(scenarioId);
  const rem = remainingMs();
  const phaseMeta = PHASES.find((p) => p.id === phase)!;
  const urgent = rem < 5 * 60 * 1000;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-border bg-surface/95 backdrop-blur sticky top-0 z-20 card-elevated">
        <div className="mx-auto max-w-[1600px] px-3 sm:px-4 py-2.5 flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-subtle truncate">
              Principal Contractor · {scenario.title}
            </div>
            <div className="font-semibold text-fg text-sm sm:text-base truncate">
              {phaseMeta.title}
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 tabular-nums text-sm font-semibold ${
              urgent
                ? "border-danger/40 bg-danger/10 text-danger"
                : "border-border bg-surface-2 text-fg"
            }`}
          >
            <Timer className="size-3.5" />
            {formatTime(rem)}
          </div>
          <Button
            size="sm"
            variant={coachOn ? "secondary" : "ghost"}
            onClick={() => {
              const next = !coachOn;
              setCoachOn(next);
              try {
                sessionStorage.setItem("cdm-coach-tips", next ? "1" : "0");
              } catch {
                /* ignore */
              }
            }}
          >
            Coach
          </Button>
          <Button size="sm" variant="secondary" onClick={() => submit()}>
            Submit early
          </Button>
          <Button size="sm" variant="ghost" onClick={() => reset()}>
            <RefreshCw className="size-3.5" /> Exit
          </Button>
        </div>
        <div className="mx-auto max-w-[1600px] px-3 sm:px-4 pb-2">
          <PhaseTabs />
          <p className="text-xs text-muted mt-2 leading-relaxed">
            {phaseMeta.objective}
          </p>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1600px] px-3 sm:px-4 py-3 flex flex-col min-h-0 gap-3">
        {coachOn && <CoachTips phase={phase} />}
        {phase === 1 && <Phase1Panel scenario={scenario} />}
        {phase === 2 && <Phase2Panel scenario={scenario} />}
        {phase === 3 && <Phase3Panel scenario={scenario} />}
        {phase === 4 && <Phase4Panel scenario={scenario} />}
      </main>
      <ToastBanner />
    </div>
  );
}

function ReportScreen() {
  const score = useGameStore((s) => s.score);
  const setScreen = useGameStore((s) => s.setScreen);
  const reset = useGameStore((s) => s.reset);
  const scenarioId = useGameStore((s) => s.scenarioId);
  const outcomes = useGameStore((s) => s.outcomes);

  if (!score || !scenarioId) {
    return (
      <div className="min-h-dvh grid place-items-center">
        <Button onClick={() => reset()}>Return home</Button>
      </div>
    );
  }

  const scenario = getScenario(scenarioId);
  const rows = [
    { label: "Layout / Part 4", v: score.layout, max: score.layoutMax },
    { label: "RAMS quality", v: score.rams, max: score.ramsMax },
    {
      label: "Justifications",
      v: score.justifications,
      max: score.justificationsMax,
    },
    { label: "Sequencing / TW", v: score.sequencing, max: score.sequencingMax },
    {
      label: "Emergency response",
      v: score.emergency,
      max: score.emergencyMax,
    },
  ];

  return (
    <div className="min-h-dvh py-8 px-4">
      <div className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8 text-center">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">
            Assessment result · {scenario.title}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-fg">
            {score.pass ? "Pass" : "Not yet competent"} · {score.total}%
          </h1>
          <p className="mt-1 text-sm text-muted">
            Pass mark 80% · critical spatial failures block a clean pass
          </p>
          <div className="mt-6 flex items-center justify-center gap-4">
            <div
              className={`text-5xl font-bold tabular-nums ${
                score.pass ? "text-success" : "text-danger"
              }`}
            >
              {score.total}
              <span className="text-2xl text-muted">%</span>
            </div>
            <Badge tone={score.pass ? "success" : "danger"}>
              {score.pass ? "PASS" : "FAIL"}
            </Badge>
          </div>
          {(score.criticalFailures ?? 0) > 0 && (
            <p className="mt-3 text-sm text-danger font-semibold">
              {score.criticalFailures} critical failure(s) — tutor review
              required
            </p>
          )}
          <div className="mt-6 text-left space-y-3">
            {rows.map((r) => (
              <div key={r.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted">{r.label}</span>
                  <span className="text-fg font-semibold tabular-nums">
                    {r.v}/{r.max}
                  </span>
                </div>
                <ProgressBar value={r.v} max={r.max} />
              </div>
            ))}
          </div>
        </Card>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <Card className="p-4">
            <h2 className="font-semibold text-fg mb-2">Strengths</h2>
            {score.strengths.length === 0 ? (
              <p className="text-sm text-subtle">No major strengths flagged.</p>
            ) : (
              <ul className="text-sm text-muted space-y-1.5">
                {score.strengths.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-4">
            <h2 className="font-semibold text-fg mb-2">Gaps to close</h2>
            {score.gaps.length === 0 ? (
              <p className="text-sm text-subtle">No critical gaps listed.</p>
            ) : (
              <ul className="text-sm text-muted space-y-1.5">
                {score.gaps.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {outcomes.length > 0 && (
          <Card className="mt-4 p-4">
            <h2 className="font-semibold text-fg mb-3">
              Planning outcomes (safety / programme / quality)
            </h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {outcomes.map((o) => (
                <div
                  key={o.id}
                  className="text-xs rounded-md border border-border px-2 py-1.5"
                >
                  <span className="font-bold uppercase text-[10px] text-subtle">
                    {o.severity}
                  </span>{" "}
                  <span className="font-semibold text-fg">{o.title}</span>
                  <div className="text-muted mt-0.5">{o.detail}</div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <Button onClick={() => setScreen("play")}>Return to plan</Button>
          <Button variant="secondary" onClick={() => reset()}>
            New scenario
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-subtle leading-relaxed max-w-lg mx-auto">
          Educational simulation only. Does not replace a formal Construction
          Phase Plan, Temporary Works design or statutory duties under CDM 2015.
        </p>
      </div>
      <ToastBanner />
    </div>
  );
}
