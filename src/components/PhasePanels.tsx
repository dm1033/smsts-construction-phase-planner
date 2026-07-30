import { useEffect } from "react";
import { EMERGENCIES, PHASES, type Scenario } from "@/lib/cdm-data";
import { useGameStore, type HierarchyLevel } from "@/store/game-store";
import { Badge, Button, Input, Label, Textarea } from "@/components/ui";
import { SiteCanvas } from "@/components/SiteCanvas";
import { LiveScorePreview, RegChecklist } from "@/components/RegChecklist";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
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
    <div className="flex flex-col gap-4 min-h-0 flex-1">
      <Callout>
        Establish welfare, perimeter security, safe access and induction before
        any groundworks. Peak workforce:{" "}
        <strong className="text-fg">{scenario.peakWorkforce}</strong>. Size
        welfare accordingly (Schedule 2).
      </Callout>
      <div className="grid lg:grid-cols-[1fr_260px] gap-4 min-h-0 flex-1">
        <SiteCanvas scenario={scenario} />
        <aside className="space-y-3">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => placeEstablishmentKit()}
          >
            <Wand2 className="size-3.5" /> Place establishment starter kit
          </Button>
          <p className="text-[11px] text-subtle leading-snug -mt-1">
            Seeds welfare, hoarding, access and emergency points. Drag to
            refine — still score for your justifications.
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
        controls over PPE-only. Link Temporary Works to BS 5975 (design brief,
        check category, permit to load/strike).
      </Callout>
      <div className="grid lg:grid-cols-2 gap-4 overflow-y-auto min-h-0 flex-1 pr-1">
        {scenario.hazards.map((h) => {
          const entry = rams.find((r) => r.hazardId === h.id);
          if (!entry) return null;
          return (
            <div
              key={h.id}
              className={cn(
                "rounded-[var(--radius-lg)] border p-4 space-y-3",
                entry.included
                  ? "border-primary/40 bg-surface"
                  : "border-border bg-surface-2/50",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-fg">{h.name}</div>
                  <div className="text-xs text-subtle">
                    Regs {h.regs.join(", ")} · Suggested:{" "}
                    {h.suggestedControls.slice(0, 2).join("; ")}
                  </div>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-muted shrink-0 min-h-11">
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--color-primary)]"
                    checked={entry.included}
                    onChange={(e) =>
                      upsertRams({ hazardId: h.id, included: e.target.checked })
                    }
                  />
                  Include
                </label>
              </div>
              {entry.included && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Likelihood (1–5)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={entry.likelihood}
                        onChange={(e) =>
                          upsertRams({
                            hazardId: h.id,
                            likelihood: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Severity (1–5)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={entry.severity}
                        onChange={(e) =>
                          upsertRams({
                            hazardId: h.id,
                            severity: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Hierarchy of controls</Label>
                    <select
                      className="h-11 w-full rounded-[var(--radius-md)] border border-border bg-bg px-3 text-sm text-fg"
                      value={entry.hierarchyLevel}
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          hierarchyLevel: e.target.value as HierarchyLevel,
                        })
                      }
                    >
                      {HIERARCHY.map((hLevel) => (
                        <option key={hLevel.id} value={hLevel.id}>
                          {hLevel.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Control measures</Label>
                    <Textarea
                      value={entry.controls}
                      placeholder="Describe controls (prefer engineering over PPE)…"
                      onChange={(e) =>
                        upsertRams({ hazardId: h.id, controls: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Method statement steps</Label>
                    <Textarea
                      value={entry.methodSteps}
                      placeholder="Sequence, competence, plant, permits, emergency stop…"
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          methodSteps: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <div>
                      <Label>Reg / standard refs</Label>
                      <Input
                        value={entry.regRefs}
                        placeholder="e.g. Reg 22, BS 5975 CAT 2"
                        onChange={(e) =>
                          upsertRams({
                            hazardId: h.id,
                            regRefs: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Monitoring</Label>
                      <Input
                        value={entry.monitoring}
                        placeholder="Shift inspections, TWC checks…"
                        onChange={(e) =>
                          upsertRams({
                            hazardId: h.id,
                            monitoring: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Residual risk</Label>
                    <Textarea
                      className="min-h-[60px]"
                      value={entry.residualRisk}
                      placeholder="What remains and how it is accepted / monitored…"
                      onChange={(e) =>
                        upsertRams({
                          hazardId: h.id,
                          residualRisk: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="grid lg:grid-cols-2 gap-4 border-t border-border pt-4">
        <div className="space-y-2">
          <SectionTitle icon={ClipboardList}>
            Temporary Works Register
          </SectionTitle>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--color-primary)]"
              checked={twRegister}
              onChange={(e) => setTwRegister(e.target.checked)}
            />
            TW Register opened: items listed with designer, checker, category,
            status (BS 5975).
          </label>
          <Textarea
            value={twRegisterNotes}
            placeholder="List key TW items (excavation support, crane base, formwork…) and check category…"
            onChange={(e) => setTwRegister(twRegister, e.target.value)}
          />
          <div>
            <Label>TW justification</Label>
            <Textarea
              value={
                justifications.find((j) => j.id === "j-default-3")?.text ?? ""
              }
              placeholder="How will Temporary Works be controlled under Reg 19 / BS 5975?"
              onChange={(e) =>
                updateJustification("j-default-3", { text: e.target.value })
              }
            />
          </div>
        </div>
        <div className="space-y-3 flex flex-col justify-end">
          <Badge tone={included >= 4 ? "success" : "warn"}>
            {included} hazards included (min 4)
          </Badge>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--color-primary)]"
              checked={phase2Complete}
              onChange={(e) => setPhase2Complete(e.target.checked)}
            />
            RAMS are proportionate and ready to support the Construction Phase
            Plan (Reg 12).
          </label>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPhase(1)}>
              Back
            </Button>
            <Button
              className="flex-1"
              disabled={!phase2Complete || included < 4}
              onClick={() => setPhase(3)}
            >
              Continue to Layout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Phase3Panel({ scenario }: { scenario: Scenario }) {
  const setPhase = useGameStore((s) => s.setPhase);
  const setPhase3Complete = useGameStore((s) => s.setPhase3Complete);
  const phase3Complete = useGameStore((s) => s.phase3Complete);
  const injectEmergencies = useGameStore((s) => s.injectEmergencies);
  const emergenciesInjected = useGameStore((s) => s.emergenciesInjected);
  const placeMainWorksKit = useGameStore((s) => s.placeMainWorksKit);

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1">
      <Callout>
        Complete the construction phase layout addressing Part 4. Ensure
        traffic segregation, Temporary Works, emergency routes, fire points,
        services marking and lighting. Critical gaps will reduce your score.
      </Callout>
      <div className="grid lg:grid-cols-[1fr_240px] gap-4 min-h-0 flex-1">
        <SiteCanvas scenario={scenario} />
        <aside className="space-y-3">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => placeMainWorksKit()}
          >
            <Layers className="size-3.5" /> Place main works / TW kit
          </Button>
          <SectionTitle icon={Shield}>Compliance board</SectionTitle>
          <RegChecklist />
          <LiveScorePreview />
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--color-primary)]"
              checked={phase3Complete}
              onChange={(e) => setPhase3Complete(e.target.checked)}
            />
            Layout is sufficiently developed for construction phase works.
          </label>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" onClick={() => setPhase(2)}>
              Back to RAMS
            </Button>
            <Button
              disabled={!phase3Complete}
              onClick={() => {
                if (!emergenciesInjected) injectEmergencies();
                setPhase(4);
              }}
            >
              Continue to Emergency
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function Phase4Panel({ scenario }: { scenario: Scenario }) {
  const setPhase = useGameStore((s) => s.setPhase);
  const emergencyIds = useGameStore((s) => s.emergencyIds);
  const emergencyResponses = useGameStore((s) => s.emergencyResponses);
  const saveEmergencyResponse = useGameStore((s) => s.saveEmergencyResponse);
  const activeEmergencyId = useGameStore((s) => s.activeEmergencyId);
  const setActiveEmergency = useGameStore((s) => s.setActiveEmergency);
  const emergencyProcedures = useGameStore((s) => s.emergencyProcedures);
  const setEmergencyProcedures = useGameStore((s) => s.setEmergencyProcedures);
  const hsFileNotes = useGameStore((s) => s.hsFileNotes);
  const setHsFileNotes = useGameStore((s) => s.setHsFileNotes);
  const submit = useGameStore((s) => s.submit);
  const injectEmergencies = useGameStore((s) => s.injectEmergencies);
  const emergenciesInjected = useGameStore((s) => s.emergenciesInjected);

  useEffect(() => {
    if (!emergenciesInjected) injectEmergencies();
  }, [emergenciesInjected, injectEmergencies]);

  const emergencies = emergencyIds
    .map((id) => EMERGENCIES.find((e) => e.id === id))
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1 overflow-y-auto">
      <Callout tone="warn">
        Two unplanned emergencies have been injected. Document site-wide
        emergency procedures, respond to each event, update the layout if
        needed, and record H&S File residual notes. Scenario: {scenario.title}.
      </Callout>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <SectionTitle icon={AlertTriangle}>
            Emergency procedures (Regs 30–32)
          </SectionTitle>
          <Textarea
            className="min-h-[120px]"
            value={emergencyProcedures}
            placeholder="Alarm, evacuation, assembly points, fire, first aid, who is called, muster, routes…"
            onChange={(e) => setEmergencyProcedures(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <SectionTitle icon={FileText}>H&S File residual notes</SectionTitle>
          <Textarea
            className="min-h-[120px]"
            value={hsFileNotes}
            placeholder="Buried services, structural principles, residual risks for future works / demobilisation sequence…"
            onChange={(e) => setHsFileNotes(e.target.value)}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {emergencies.map((em) => {
          if (!em) return null;
          const resp = emergencyResponses.find(
            (r) => r.emergencyId === em.id,
          ) ?? {
            emergencyId: em.id,
            actions: "",
            justification: "",
            layoutUpdated: false,
          };
          const active = activeEmergencyId === em.id;
          return (
            <div
              key={em.id}
              className={cn(
                "rounded-[var(--radius-lg)] border p-4 space-y-3",
                active
                  ? "border-danger/50 bg-danger/5"
                  : "border-border bg-surface",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge tone="danger">Emergency</Badge>
                  <h3 className="font-medium text-fg mt-1">{em.title}</h3>
                  <p className="text-xs text-muted mt-1">{em.description}</p>
                  <p className="text-[11px] text-subtle mt-1">
                    Regs {em.regs.join(", ")} · Expected themes:{" "}
                    {em.expectedActions.slice(0, 2).join("; ")}…
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setActiveEmergency(active ? null : em.id)}
                >
                  {active ? "Hide" : "Focus"}
                </Button>
              </div>
              <div>
                <Label>Immediate actions & layout updates</Label>
                <Textarea
                  value={resp.actions}
                  placeholder="Stop/evacuate, barriers, notifications, layout changes…"
                  onChange={(e) =>
                    saveEmergencyResponse({ ...resp, actions: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Justification (regs, residual risk, SFARP)</Label>
                <Textarea
                  value={resp.justification}
                  placeholder="Reference specific CDM regs and explain residual risk management…"
                  onChange={(e) =>
                    saveEmergencyResponse({
                      ...resp,
                      justification: e.target.value,
                    })
                  }
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-muted min-h-11">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--color-primary)]"
                  checked={resp.layoutUpdated}
                  onChange={(e) =>
                    saveEmergencyResponse({
                      ...resp,
                      layoutUpdated: e.target.checked,
                    })
                  }
                />
                Layout / procedures updated on plan
              </label>
            </div>
          );
        })}
      </div>

      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-3">
        <div className="text-sm font-medium text-fg mb-2">
          Optional: adjust layout after emergencies
        </div>
        <div className="min-h-[280px]">
          <SiteCanvas scenario={scenario} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 justify-between items-center pb-4">
        <Button variant="secondary" onClick={() => setPhase(3)}>
          Back to layout
        </Button>
        <Button variant="success" size="lg" onClick={() => submit()}>
          <CheckCircle2 className="size-4" /> Submit plan for scoring
        </Button>
      </div>
    </div>
  );
}

export function PhaseTabs() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const p1 = useGameStore((s) => s.phase1Complete);
  const p2 = useGameStore((s) => s.phase2Complete);
  const p3 = useGameStore((s) => s.phase3Complete);

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {PHASES.map((p) => {
        const locked =
          (p.id === 2 && !p1) || (p.id === 3 && !p2) || (p.id === 4 && !p3);
        const done =
          (p.id === 1 && p1) || (p.id === 2 && p2) || (p.id === 3 && p3);
        return (
          <button
            key={p.id}
            type="button"
            disabled={locked && p.id > phase}
            onClick={() => {
              if (!locked || p.id <= phase) setPhase(p.id);
            }}
            className={cn(
              "shrink-0 rounded-[var(--radius-md)] px-3 py-2 text-left text-xs border transition-colors min-w-[140px] min-h-11",
              phase === p.id
                ? "border-primary bg-primary/15 text-fg"
                : locked && p.id > phase
                  ? "border-border bg-surface-2/40 text-subtle opacity-60"
                  : "border-border bg-surface-2 text-muted hover:text-fg",
            )}
          >
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">Phase {p.id}</span>
              {done && <CheckCircle2 className="size-3 text-success" />}
            </div>
            <div className="text-[11px] opacity-80">{p.short}</div>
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
        "rounded-[var(--radius-md)] border px-3 py-2.5 text-sm leading-relaxed",
        tone === "info" && "border-info/30 bg-info/10 text-muted",
        tone === "warn" && "border-warn/30 bg-warn/10 text-muted",
      )}
    >
      <span className="text-fg">{children}</span>
    </div>
  );
}

function SectionTitle({
  children,
  icon: Icon,
}: {
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium text-fg">
      <Icon className="size-4 text-primary" />
      {children}
    </div>
  );
}
