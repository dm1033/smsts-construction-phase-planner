import { useEffect } from "react";
import { EMERGENCIES, PHASES, type Scenario } from "@/lib/cdm-data";
import { useGameStore, type HierarchyLevel } from "@/store/game-store";
import { Badge, Button, Input, Label, Textarea } from "@/components/ui";
import { CadWorkspace } from "@/components/cad/CadWorkspace";
import { LiveScorePreview, RegChecklist } from "@/components/RegChecklist";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Shield,
  Wand2,
} from "lucide-react";

const HIERARCHY: { id: HierarchyLevel; label: string }[] = [
  { id: "eliminate", label: "1. Eliminate" },
  { id: "substitute", label: "2. Substitute" },
  { id: "engineering", label: "3. Engineering" },
  { id: "admin", label: "4. Admin" },
  { id: "ppe", label: "5. PPE" },
];

export function Phase1Panel({ scenario }: { scenario: Scenario }) {
  const phase1Complete = useGameStore((s) => s.phase1Complete);
  const setPhase1Complete = useGameStore((s) => s.setPhase1Complete);
  const setPhase = useGameStore((s) => s.setPhase);
  const justifications = useGameStore((s) => s.justifications);
  const updateJustification = useGameStore((s) => s.updateJustification);
  const placeEstablishmentKit = useGameStore((s) => s.placeEstablishmentKit);

  return (
    <div className="flex flex-col gap-3 min-h-0 flex-1">
      <Callout>
        Establish welfare, perimeter security, safe access and induction before
        any groundworks. Peak workforce:{" "}
        <strong className="text-fg">{scenario.peakWorkforce}</strong>. Use the
        CAD palette to draw boundaries, routes and place facilities (Schedule 2).
      </Callout>
      <div className="grid lg:grid-cols-[1fr_240px] gap-3 min-h-0 flex-1">
        <CadWorkspace scenario={scenario} />
        <aside className="space-y-3 overflow-y-auto max-h-[70vh] lg:max-h-none">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => placeEstablishmentKit()}
          >
            <Wand2 className="size-3.5" /> Place establishment starter kit
          </Button>
          <p className="text-[11px] text-subtle leading-snug -mt-1">
            Seeds welfare, hoarding, access and emergency points. Refine with CAD
            tools — still score for justifications.
          </p>
          <SectionTitle icon={Shield}>Regs 16–35 checklist</SectionTitle>
          <RegChecklist />
          <LiveScorePreview />
          <div className="space-y-2">
            <SectionTitle icon={FileText}>Justifications</SectionTitle>
            {justifications.slice(0, 2).map((j) => (
              <div key={j.id}>
                <Label>
                  {j.topic} ({j.regRef})
                </Label>
                <Textarea
                  value={j.text}
                  placeholder="Explain SFARP decision, hierarchy of controls, residual risk…"
                  onChange={(e) =>
                    updateJustification(j.id, { text: e.target.value })
                  }
                />
              </div>
            ))}
          </div>
          <label className="flex items-start gap-2 text-sm text-muted cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--color-primary)]"
              checked={phase1Complete}
              onChange={(e) => setPhase1Complete(e.target.checked)}
            />
            <span>
              I confirm site establishment is complete and welfare/security are
              in place before construction works commence (Reg 12 / client
              authorisation principle).
            </span>
          </label>
          <Button
            className="w-full"
            disabled={!phase1Complete}
            onClick={() => setPhase(2)}
          >
            Continue to RAMS
          </Button>
        </aside>
      </div>
    </div>
  );
}

export function Phase2Panel({ scenario }: { scenario: Scenario }) {
  const rams = useGameStore((s) => s.rams);
  const upsertRams = useGameStore((s) => s.upsertRams);
  const twRegister = useGameStore((s) => s.twRegister);
  const twRegisterNotes = useGameStore((s) => s.twRegisterNotes);
  const setTwRegister = useGameStore((s) => s.setTwRegister);
  const phase2Complete = useGameStore((s) => s.phase2Complete);
  const setPhase2Complete = useGameStore((s) => s.setPhase2Complete);
  const setPhase = useGameStore((s) => s.setPhase);
  const justifications = useGameStore((s) => s.justifications);
  const updateJustification = useGameStore((s) => s.updateJustification);

  const included = rams.filter((r) => r.included).length;

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1 overflow-hidden">
      <Callout>
        Assess at least 4 significant hazards. Prefer elimination / engineering
        controls over PPE. Reference BS 5975 for Temporary Works.
      </Callout>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {scenario.hazards.map((h) => {
          const entry = rams.find((r) => r.hazardId === h.id);
          if (!entry) return null;
          return (
            <div
              key={h.id}
              className={cn(
                "rounded-xl border bg-surface p-4 card-elevated",
                entry.included ? "border-primary/40" : "border-border",
              )}
            >
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-[var(--color-primary)]"
                  checked={entry.included}
                  onChange={(e) =>
                    upsertRams({ hazardId: h.id, included: e.target.checked })
                  }
                />
                <div>
                  <div className="font-semibold text-fg">{h.name}</div>
                  <div className="text-xs text-subtle">
                    Focus regs: {h.regs.join(", ")}
                  </div>
                </div>
              </label>
              {entry.included && (
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Who might be harmed</Label>
                    <Input
                      value={entry.whoHarmed}
                      onChange={(e) =>
                        upsertRams({ hazardId: h.id, whoHarmed: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Hierarchy level</Label>
                    <select
                      className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm"
                      value={entry.hierarchyLevel}
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          hierarchyLevel: e.target.value as HierarchyLevel,
                        })
                      }
                    >
                      {HIERARCHY.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Controls</Label>
                    <Textarea
                      value={entry.controls}
                      onChange={(e) =>
                        upsertRams({ hazardId: h.id, controls: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Method statement steps</Label>
                    <Textarea
                      value={entry.methodSteps}
                      placeholder="Sequence of work, permits, inspections…"
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          methodSteps: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Residual risk</Label>
                    <Textarea
                      value={entry.residualRisk}
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          residualRisk: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Reg / standard refs</Label>
                    <Input
                      value={entry.regRefs}
                      placeholder="e.g. Reg 22, BS 5975"
                      onChange={(e) =>
                        upsertRams({ hazardId: h.id, regRefs: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <div className="rounded-xl border border-border bg-surface p-4">
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--color-primary)]"
              checked={twRegister}
              onChange={(e) => setTwRegister(e.target.checked)}
            />
            <span>
              Temporary Works Register in place (design check, permit to load,
              inspection) — BS 5975
            </span>
          </label>
          <Textarea
            className="mt-2"
            placeholder="TW categories on this project…"
            value={twRegisterNotes}
            onChange={(e) => setTwRegister(twRegister, e.target.value)}
          />
        </div>

        {justifications[2] && (
          <div>
            <Label>
              {justifications[2].topic} ({justifications[2].regRef})
            </Label>
            <Textarea
              value={justifications[2].text}
              onChange={(e) =>
                updateJustification(justifications[2].id, {
                  text: e.target.value,
                })
              }
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={included >= 4 ? "success" : "warn"}>
            {included} hazards assessed
          </Badge>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={phase2Complete}
              onChange={(e) => setPhase2Complete(e.target.checked)}
            />
            RAMS complete for assessed hazards
          </label>
          <Button disabled={!phase2Complete || included < 4} onClick={() => setPhase(3)}>
            Continue to Part 4 layout
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Phase3Panel({ scenario }: { scenario: Scenario }) {
  const phase3Complete = useGameStore((s) => s.phase3Complete);
  const setPhase3Complete = useGameStore((s) => s.setPhase3Complete);
  const setPhase = useGameStore((s) => s.setPhase);
  const placeMainWorksKit = useGameStore((s) => s.placeMainWorksKit);
  const outcomes = useGameStore((s) => s.outcomes);

  return (
    <div className="flex flex-col gap-3 min-h-0 flex-1">
      <Callout>
        Draw and place Part 4 controls: traffic, excavations, Temporary Works,
        lifting envelopes, emergency routes. Dimensions and hatch zones improve
        clarity. Critical spatial conflicts block a clean pass.
      </Callout>
      <div className="grid lg:grid-cols-[1fr_220px] gap-3 min-h-0 flex-1">
        <CadWorkspace scenario={scenario} />
        <aside className="space-y-3 overflow-y-auto">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => placeMainWorksKit()}
          >
            <Wand2 className="size-3.5" /> Place main works kit
          </Button>
          <RegChecklist />
          <LiveScorePreview />
          {outcomes.filter((o) => o.severity === "critical").length > 0 && (
            <div className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-fg">
              <strong>Critical failures open</strong>
              <ul className="mt-1 space-y-1 text-muted">
                {outcomes
                  .filter((o) => o.severity === "critical")
                  .map((o) => (
                    <li key={o.id}>· {o.title}</li>
                  ))}
              </ul>
            </div>
          )}
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1"
              checked={phase3Complete}
              onChange={(e) => setPhase3Complete(e.target.checked)}
            />
            Layout addresses CDM Part 4 requirements for this scenario
          </label>
          <Button
            className="w-full"
            disabled={!phase3Complete}
            onClick={() => setPhase(4)}
          >
            Continue to emergencies
          </Button>
        </aside>
      </div>
    </div>
  );
}

export function Phase4Panel({ scenario }: { scenario: Scenario }) {
  const injectEmergencies = useGameStore((s) => s.injectEmergencies);
  const emergenciesInjected = useGameStore((s) => s.emergenciesInjected);
  const emergencyIds = useGameStore((s) => s.emergencyIds);
  const activeEmergencyId = useGameStore((s) => s.activeEmergencyId);
  const setActiveEmergency = useGameStore((s) => s.setActiveEmergency);
  const emergencyResponses = useGameStore((s) => s.emergencyResponses);
  const saveEmergencyResponse = useGameStore((s) => s.saveEmergencyResponse);
  const emergencyProcedures = useGameStore((s) => s.emergencyProcedures);
  const setEmergencyProcedures = useGameStore((s) => s.setEmergencyProcedures);
  const hsFileNotes = useGameStore((s) => s.hsFileNotes);
  const setHsFileNotes = useGameStore((s) => s.setHsFileNotes);
  const submit = useGameStore((s) => s.submit);

  useEffect(() => {
    if (!emergenciesInjected) injectEmergencies();
  }, [emergenciesInjected, injectEmergencies]);

  const active = EMERGENCIES.find((e) => e.id === activeEmergencyId);
  const resp = emergencyResponses.find((r) => r.emergencyId === activeEmergencyId);

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1 overflow-y-auto">
      <Callout tone="warn">
        Two random emergencies for <strong>{scenario.title}</strong>. Document
        actions against Regs 30–32 and update the plan if needed.
      </Callout>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <SectionTitle icon={AlertTriangle}>Injected emergencies</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {emergencyIds.map((id) => {
              const e = EMERGENCIES.find((x) => x.id === id);
              const done = emergencyResponses.some((r) => r.emergencyId === id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveEmergency(id)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left text-sm min-h-11",
                    activeEmergencyId === id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-surface",
                  )}
                >
                  {e?.title}
                  {done && (
                    <CheckCircle2 className="inline size-3.5 ml-1 text-success" />
                  )}
                </button>
              );
            })}
          </div>
          {active && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="font-semibold text-fg">{active.title}</div>
              <p className="text-sm text-muted">{active.description}</p>
              <div className="text-xs text-subtle">
                Regs: {active.regs.join(", ")}
              </div>
              <Label>Actions you take</Label>
              <Textarea
                value={resp?.actions ?? ""}
                placeholder="Alarm, evacuate, muster, isolate, notify…"
                onChange={(e) =>
                  saveEmergencyResponse({
                    emergencyId: active.id,
                    actions: e.target.value,
                    justification: resp?.justification ?? "",
                    layoutUpdated: resp?.layoutUpdated ?? false,
                  })
                }
              />
              <Label>Justification / evidence</Label>
              <Textarea
                value={resp?.justification ?? ""}
                onChange={(e) =>
                  saveEmergencyResponse({
                    emergencyId: active.id,
                    actions: resp?.actions ?? "",
                    justification: e.target.value,
                    layoutUpdated: resp?.layoutUpdated ?? false,
                  })
                }
              />
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={resp?.layoutUpdated ?? false}
                  onChange={(e) =>
                    saveEmergencyResponse({
                      emergencyId: active.id,
                      actions: resp?.actions ?? "",
                      justification: resp?.justification ?? "",
                      layoutUpdated: e.target.checked,
                    })
                  }
                />
                Layout / routes updated on plan
              </label>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <SectionTitle icon={ClipboardList}>Standing procedures</SectionTitle>
          <Textarea
            value={emergencyProcedures}
            placeholder="Site-wide emergency procedures (Regs 30–32)…"
            className="min-h-[140px]"
            onChange={(e) => setEmergencyProcedures(e.target.value)}
          />
          <SectionTitle icon={FileText}>H&S File residual notes</SectionTitle>
          <Textarea
            value={hsFileNotes}
            placeholder="Information for future work / residual risks…"
            onChange={(e) => setHsFileNotes(e.target.value)}
          />
          <LiveScorePreview />
          <Button className="w-full" size="lg" onClick={() => submit()}>
            Submit Construction Phase Plan for scoring
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-border overflow-hidden min-h-[320px]">
        <CadWorkspace scenario={scenario} />
      </div>
    </div>
  );
}

export function PhaseTabs() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const phase1Complete = useGameStore((s) => s.phase1Complete);
  const phase2Complete = useGameStore((s) => s.phase2Complete);
  const phase3Complete = useGameStore((s) => s.phase3Complete);

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {PHASES.map((p) => {
        const unlocked =
          p.id === 1 ||
          (p.id === 2 && phase1Complete) ||
          (p.id === 3 && phase2Complete) ||
          (p.id === 4 && phase3Complete);
        return (
          <button
            key={p.id}
            type="button"
            disabled={!unlocked && p.id > phase}
            onClick={() => unlocked && setPhase(p.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border min-h-9",
              phase === p.id
                ? "bg-primary text-primary-fg border-primary"
                : unlocked
                  ? "bg-surface text-fg border-border"
                  : "bg-surface-2 text-subtle border-border opacity-60",
            )}
            title={p.title}
          >
            {p.id}. {p.title.split("—")[0].trim()}
          </button>
        );
      })}
    </div>
  );
}

function Callout({
  children,
  tone = "info",
}: {
  children: React.ReactNode;
  tone?: "info" | "warn";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2 text-sm leading-relaxed",
        tone === "warn"
          ? "border-warn/30 bg-warn/10 text-fg"
          : "border-info/25 bg-info/10 text-fg",
      )}
    >
      {children}
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-bold text-fg">
      <Icon className="size-3.5 text-primary" />
      {children}
    </div>
  );
}
