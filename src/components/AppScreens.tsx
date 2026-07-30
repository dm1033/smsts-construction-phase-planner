import { useEffect } from "react";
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
  Building2,
  Clock,
  HardHat,
  Map,
  RefreshCw,
  ShieldCheck,
  Timer,
  X,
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

  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
              <HardHat className="size-4" />
              CDM 2015 · Construction Phase Planner
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-fg">
              Site planning simulator
            </h1>
            <p className="mt-2 max-w-2xl text-muted text-sm sm:text-base leading-relaxed">
              Act as Principal Contractor. Plan the construction phase across
              three scenarios: establish the site, produce RAMS, lay out Part 4
              (Regs 16–35) requirements, and respond to two random emergencies.
              Pass mark 80%.
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2">
            <label className="flex items-center gap-2 text-sm text-muted min-h-11">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
              />
              Training timer ({demoMode ? "45 min" : "4 hours"})
            </label>
            <Badge tone="info">UK · CITB-aligned training tool</Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <section className="grid sm:grid-cols-3 gap-3">
          {[
            {
              icon: Map,
              t: "SimCity-style 2D plan",
              d: "Place welfare, perimeter, traffic routes, Temporary Works and emergency arrangements on a constraint map.",
            },
            {
              icon: ShieldCheck,
              t: "CDM Part 4 + RAMS",
              d: "Live Regs 16–35 checklist, hierarchy of controls, BS 5975 Temporary Works awareness and written justifications.",
            },
            {
              icon: Timer,
              t: "Emergencies under pressure",
              d: "Two injected events, scored response, debrief with gap analysis against specific regulations.",
            },
          ].map((f) => (
            <Card key={f.t} className="p-4">
              <f.icon className="size-5 text-primary mb-2" />
              <div className="font-medium text-fg">{f.t}</div>
              <p className="text-sm text-muted mt-1 leading-relaxed">{f.d}</p>
            </Card>
          ))}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-fg mb-3">
            Select a construction scenario
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {SCENARIOS.map((s) => (
              <Card key={s.id} className="flex flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-subtle mb-2">
                  <Building2 className="size-3.5" />
                  Focus regs {s.focusRegs.join(", ")}
                </div>
                <h3 className="text-lg font-semibold text-fg leading-snug">
                  {s.title}
                </h3>
                <p className="text-sm text-primary/90 mt-0.5">{s.subtitle}</p>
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

        <section className="rounded-[var(--radius-xl)] border border-border bg-surface p-5 text-sm text-muted leading-relaxed">
          <strong className="text-fg">Dutyholder role:</strong> You are the
          Principal Contractor under CDM 2015. Plan, manage, monitor and
          coordinate the construction phase so far as is reasonably practicable
          (Reg 13). Produce Construction Phase Plan elements (Reg 12) and ensure
          the site satisfies Part 4. This simulator trains competence — it does
          not replace a formal Construction Phase Plan or Temporary Works design.
        </section>
      </main>
    </div>
  );
}

function BriefingScreen() {
  const scenarioId = useGameStore((s) => s.scenarioId);
  const setScreen = useGameStore((s) => s.setScreen);
  const durationMs = useGameStore((s) => s.durationMs);
  if (!scenarioId) return null;
  const scenario = getScenario(scenarioId);

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Button variant="ghost" size="sm" onClick={() => setScreen("home")}>
          All scenarios
        </Button>
        <h1 className="mt-4 text-3xl font-semibold text-fg tracking-tight">
          {scenario.title}
        </h1>
        <p className="text-muted mt-2 leading-relaxed">{scenario.description}</p>

        <Card className="mt-6 space-y-4">
          <div>
            <h2 className="font-medium text-fg">Your legal duties (summary)</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted list-disc pl-5">
              <li>
                Prepare and update the Construction Phase Plan (Regulation 12)
              </li>
              <li>
                Plan, manage, monitor and coordinate the construction phase
                (Regulation 13)
              </li>
              <li>
                Ensure the site complies with Part 4 general requirements
                (Regulations 16–35)
              </li>
              <li>Provide suitable welfare; prevent unauthorised access</li>
              <li>Consult and engage with workers; coordinate contractors</li>
            </ul>
          </div>
          <div>
            <h2 className="font-medium text-fg">Four phases</h2>
            <ol className="mt-2 space-y-2 text-sm text-muted">
              {PHASES.map((p) => (
                <li key={p.id}>
                  <span className="text-fg font-medium">
                    Phase {p.id}: {p.title}
                  </span>
                  — {p.objective}
                </li>
              ))}
            </ol>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-subtle mb-1">Site constraints</div>
              <ul className="space-y-1 text-muted">
                {scenario.constraints.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-xs text-subtle mb-1">Residual design risks</div>
              <ul className="space-y-1 text-muted">
                {scenario.residualRisks.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <Badge tone="info">Peak workforce {scenario.peakWorkforce}</Badge>
            <Badge tone="warn">
              <Clock className="size-3" /> {formatTime(durationMs)} session
            </Badge>
            <Badge tone="danger">2 random emergencies</Badge>
            <Badge tone="success">Pass ≥ 80%</Badge>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="secondary" onClick={() => setScreen("home")}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={() => beginPlay()}>
              Start construction phase planning
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function ToastBanner() {
  const toast = useGameStore((s) => s.toast);
  const setToast = useGameStore((s) => s.setToast);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast, setToast]);
  if (!toast) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-lg w-[calc(100%-2rem)]">
      <div className="rounded-[var(--radius-lg)] border border-primary/40 bg-surface-2 px-4 py-3 shadow-lg flex items-start gap-3 text-sm text-fg">
        <span className="flex-1 leading-relaxed">{toast}</span>
        <button
          type="button"
          className="text-muted hover:text-fg shrink-0"
          onClick={() => setToast(null)}
          aria-label="Dismiss"
        >
          <X className="size-4" />
        </button>
      </div>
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
    <div className="min-h-dvh bg-bg flex flex-col">
      <header className="border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-4 py-2.5 flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-subtle truncate">
              Principal Contractor · {scenario.title}
            </div>
            <div className="font-medium text-fg text-sm sm:text-base truncate">
              {phaseMeta.title}
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 tabular-nums text-sm font-medium ${
              urgent
                ? "border-danger/40 bg-danger/10 text-danger"
                : "border-border bg-surface-2 text-fg"
            }`}
          >
            <Timer className="size-3.5" />
            {formatTime(rem)}
          </div>
          <Button size="sm" variant="secondary" onClick={() => submit()}>
            Submit early
          </Button>
          <Button size="sm" variant="ghost" onClick={() => reset()}>
            <RefreshCw className="size-3.5" /> Exit
          </Button>
        </div>
        <div className="mx-auto max-w-[1400px] px-3 sm:px-4 pb-2">
          <PhaseTabs />
          <p className="text-xs text-muted mt-2 leading-relaxed">
            {phaseMeta.objective}
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] px-3 sm:px-4 py-4 flex-1 flex flex-col min-h-0">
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
  const scenarioId = useGameStore((s) => s.scenarioId);
  const reset = useGameStore((s) => s.reset);
  const setScreen = useGameStore((s) => s.setScreen);
  if (!score || !scenarioId) {
    return (
      <div className="min-h-dvh grid place-items-center">
        <Button onClick={() => reset()}>Return home</Button>
      </div>
    );
  }
  const scenario = getScenario(scenarioId);

  const bars = [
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
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="text-sm text-subtle">
          Assessment report · {scenario.title}
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg">
          {score.pass ? "Pass" : "Not yet competent"} · {score.total}%
        </h1>
        <p className="text-muted mt-2 text-sm">
          Pass mark 80%. Scores prioritise safety, Part 4 compliance, hierarchy
          of controls and justified residual-risk management.
        </p>

        <Card className="mt-6 space-y-4">
          <div className="flex items-center gap-3">
            <div
              className={`text-4xl font-semibold tabular-nums ${
                score.pass ? "text-success" : "text-danger"
              }`}
            >
              {score.total}
            </div>
            <div className="text-sm text-muted">
              <div>
                Result:{" "}
                <strong className="text-fg">
                  {score.pass ? "PASS" : "FAIL"}
                </strong>
              </div>
              <div>Weighted total out of 100</div>
            </div>
          </div>
          <div className="space-y-3">
            {bars.map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">{b.label}</span>
                  <span className="tabular-nums text-fg">
                    {b.v}/{b.max}
                  </span>
                </div>
                <ProgressBar value={b.v} max={b.max} />
              </div>
            ))}
          </div>
        </Card>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <Card className="p-4">
            <h2 className="font-medium text-fg mb-2">Strengths</h2>
            {score.strengths.length === 0 ? (
              <p className="text-sm text-subtle">No strong areas identified.</p>
            ) : (
              <ul className="space-y-1.5 text-sm text-muted">
                {score.strengths.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-4">
            <h2 className="font-medium text-fg mb-2">Development areas</h2>
            {score.gaps.length === 0 ? (
              <p className="text-sm text-subtle">No material gaps flagged.</p>
            ) : (
              <ul className="space-y-1.5 text-sm text-muted max-h-64 overflow-y-auto">
                {score.gaps.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="mt-4 p-4">
          <h2 className="font-medium text-fg mb-3">
            Part 4 regulation coverage
          </h2>
          <div className="grid sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto">
            {score.regStatus.map((r) => (
              <div
                key={r.n}
                className={`text-xs rounded-md border px-2 py-1.5 ${
                  r.met
                    ? "border-success/25 bg-success/10 text-fg"
                    : "border-border bg-surface-2 text-muted"
                }`}
              >
                <span className="font-medium">Reg {r.n}</span> · {r.title}
                <div className="text-[10px] text-subtle mt-0.5">{r.note}</div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-wrap gap-2 mt-6">
          <Button onClick={() => setScreen("play")}>Review plan</Button>
          <Button variant="secondary" onClick={() => reset()}>
            New scenario
          </Button>
        </div>
        <p className="mt-6 text-xs text-subtle leading-relaxed">
          Suitable for formative training, SMSTS-style practice and internal
          Principal Contractor / Temporary Works Coordinator awareness. Does not
          constitute a formal Construction Phase Plan or Temporary Works design.
        </p>
      </div>
    </div>
  );
}
