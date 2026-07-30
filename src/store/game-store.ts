import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEMO_SESSION_MS,
  getScenario,
  SESSION_MS,
  type PhaseId,
  type ScenarioId,
} from "@/lib/cdm-data";
import { computeScore, pickEmergencies, type ScoreBreakdown } from "@/lib/scoring";

export type HierarchyLevel =
  | "eliminate"
  | "substitute"
  | "engineering"
  | "admin"
  | "ppe";

export interface PlacedItem {
  id: string;
  typeId: string;
  x: number;
  y: number;
  rot: 0 | 90;
}

export interface RamsEntry {
  hazardId: string;
  included: boolean;
  whoHarmed: string;
  likelihood: number;
  severity: number;
  hierarchyLevel: HierarchyLevel;
  controls: string;
  methodSteps: string;
  residualRisk: string;
  regRefs: string;
  monitoring: string;
}

export interface Justification {
  id: string;
  topic: string;
  regRef: string;
  text: string;
}

export interface EmergencyResponse {
  emergencyId: string;
  actions: string;
  justification: string;
  layoutUpdated: boolean;
}

export type Screen = "home" | "briefing" | "play" | "report";

interface GameState {
  screen: Screen;
  scenarioId: ScenarioId | null;
  phase: PhaseId;
  demoMode: boolean;
  startedAt: number | null;
  durationMs: number;
  items: PlacedItem[];
  selectedTypeId: string | null;
  rams: RamsEntry[];
  justifications: Justification[];
  phase1Complete: boolean;
  phase2Complete: boolean;
  phase3Complete: boolean;
  twRegister: boolean;
  twRegisterNotes: string;
  emergencyProcedures: string;
  hsFileNotes: string;
  emergencyIds: string[];
  emergenciesInjected: boolean;
  emergencyResponses: EmergencyResponse[];
  activeEmergencyId: string | null;
  score: ScoreBreakdown | null;
  now: number;
  toast: string | null;

  setScreen: (s: Screen) => void;
  setDemoMode: (v: boolean) => void;
  startScenario: (id: ScenarioId) => void;
  setPhase: (p: PhaseId) => void;
  setSelectedType: (id: string | null) => void;
  placeItem: (typeId: string, x: number, y: number) => void;
  removeItem: (id: string) => void;
  moveItem: (id: string, x: number, y: number) => void;
  rotateItem: (id: string) => void;
  clearItemsOfType: (typeId: string) => void;
  placeEstablishmentKit: () => void;
  placeMainWorksKit: () => void;
  upsertRams: (entry: Partial<RamsEntry> & { hazardId: string }) => void;
  addJustification: (j: Omit<Justification, "id">) => void;
  updateJustification: (id: string, patch: Partial<Justification>) => void;
  removeJustification: (id: string) => void;
  setPhase1Complete: (v: boolean) => void;
  setPhase2Complete: (v: boolean) => void;
  setPhase3Complete: (v: boolean) => void;
  setTwRegister: (v: boolean, notes?: string) => void;
  setEmergencyProcedures: (t: string) => void;
  setHsFileNotes: (t: string) => void;
  injectEmergencies: () => void;
  setActiveEmergency: (id: string | null) => void;
  saveEmergencyResponse: (r: EmergencyResponse) => void;
  setToast: (t: string | null) => void;
  tick: () => void;
  submit: () => void;
  reset: () => void;
  remainingMs: () => number;
}

function emptyRams(hazardId: string): RamsEntry {
  return {
    hazardId,
    included: false,
    whoHarmed: "Workers, public, adjacent occupiers",
    likelihood: 3,
    severity: 4,
    hierarchyLevel: "engineering",
    controls: "",
    methodSteps: "",
    residualRisk: "",
    regRefs: "",
    monitoring: "",
  };
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Scenario-aware open-ground positions for starter kits */
function kitPositions(scenarioId: ScenarioId): Record<string, { x: number; y: number; rot?: 0 | 90 }> {
  if (scenarioId === "highway") {
    return {
      hoarding: { x: 2, y: 8, rot: 0 },
      "hoarding-2": { x: 8, y: 8 },
      "hoarding-3": { x: 14, y: 8 },
      "hoarding-4": { x: 20, y: 8 },
      "hoarding-5": { x: 2, y: 16, rot: 90 },
      gate: { x: 6, y: 6 },
      signage: { x: 5, y: 6 },
      "ped-route": { x: 10, y: 10 },
      "vehicle-route": { x: 10, y: 12 },
      "welfare-toilet": { x: 28, y: 10 },
      "welfare-canteen": { x: 28, y: 13 },
      "welfare-drying": { x: 32, y: 10 },
      "first-aid": { x: 32, y: 13 },
      induction: { x: 24, y: 10 },
      assembly: { x: 34, y: 16 },
      "fire-point": { x: 27, y: 10 },
      "emerg-route": { x: 24, y: 16 },
      lighting: { x: 16, y: 10 },
      compound: { x: 28, y: 16 },
      "exc-support": { x: 14, y: 14 },
      "service-mark": { x: 12, y: 18 },
      "inspection-board": { x: 24, y: 13 },
      cofferdam: { x: 16, y: 18 },
      crane: { x: 18, y: 10 },
      banksman: { x: 9, y: 12 },
    };
  }
  if (scenarioId === "industrial") {
    return {
      hoarding: { x: 2, y: 4 },
      "hoarding-2": { x: 8, y: 4 },
      "hoarding-3": { x: 14, y: 4 },
      "hoarding-4": { x: 20, y: 4 },
      "hoarding-5": { x: 2, y: 20, rot: 90 },
      gate: { x: 4, y: 6 },
      signage: { x: 3, y: 6 },
      "ped-route": { x: 8, y: 8 },
      "vehicle-route": { x: 8, y: 10 },
      "welfare-toilet": { x: 30, y: 6 },
      "welfare-canteen": { x: 30, y: 9 },
      "welfare-drying": { x: 34, y: 6 },
      "first-aid": { x: 34, y: 9 },
      induction: { x: 26, y: 6 },
      assembly: { x: 36, y: 12 },
      "fire-point": { x: 29, y: 6 },
      "emerg-route": { x: 26, y: 12 },
      lighting: { x: 16, y: 8 },
      compound: { x: 30, y: 14 },
      "exc-support": { x: 14, y: 14 },
      formwork: { x: 18, y: 14 },
      "service-mark": { x: 12, y: 18 },
      "inspection-board": { x: 26, y: 9 },
      crane: { x: 20, y: 8 },
      banksman: { x: 7, y: 10 },
      "permit-station": { x: 25, y: 9 },
    };
  }
  // urban default
  return {
    hoarding: { x: 5, y: 4 },
    "hoarding-2": { x: 10, y: 4 },
    "hoarding-3": { x: 15, y: 4 },
    "hoarding-4": { x: 20, y: 4 },
    "hoarding-5": { x: 5, y: 5, rot: 90 },
    "hoarding-6": { x: 30, y: 5, rot: 90 },
    gate: { x: 6, y: 4 },
    signage: { x: 8, y: 5 },
    cctv: { x: 9, y: 5 },
    "ped-route": { x: 6, y: 7 },
    "vehicle-route": { x: 6, y: 9 },
    "welfare-toilet": { x: 26, y: 5 },
    "welfare-canteen": { x: 26, y: 8 },
    "welfare-drying": { x: 30, y: 5 },
    "first-aid": { x: 30, y: 8 },
    induction: { x: 22, y: 5 },
    assembly: { x: 32, y: 14 },
    "fire-point": { x: 25, y: 5 },
    "emerg-route": { x: 22, y: 14 },
    lighting: { x: 18, y: 6 },
    compound: { x: 26, y: 16 },
    "exc-support": { x: 13, y: 13 },
    propping: { x: 6, y: 14 },
    "service-mark": { x: 10, y: 21 },
    "inspection-board": { x: 22, y: 8 },
    crane: { x: 18, y: 8 },
    banksman: { x: 5, y: 9 },
    "permit-station": { x: 21, y: 8 },
    scaffold: { x: 16, y: 14 },
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: "home",
      scenarioId: null,
      phase: 1,
      demoMode: true,
      startedAt: null,
      durationMs: DEMO_SESSION_MS,
      items: [],
      selectedTypeId: null,
      rams: [],
      justifications: [],
      phase1Complete: false,
      phase2Complete: false,
      phase3Complete: false,
      twRegister: false,
      twRegisterNotes: "",
      emergencyProcedures: "",
      hsFileNotes: "",
      emergencyIds: [],
      emergenciesInjected: false,
      emergencyResponses: [],
      activeEmergencyId: null,
      score: null,
      now: Date.now(),
      toast: null,

      setScreen: (s) => set({ screen: s }),
      setDemoMode: (v) =>
        set({
          demoMode: v,
          durationMs: v ? DEMO_SESSION_MS : SESSION_MS,
        }),
      setToast: (t) => set({ toast: t }),

      startScenario: (id) => {
        const scenario = getScenario(id);
        const rams = scenario.hazards.map((h) => emptyRams(h.id));
        const emergencyIds = pickEmergencies(id);
        set({
          screen: "briefing",
          scenarioId: id,
          phase: 1,
          startedAt: null,
          items: [],
          selectedTypeId: null,
          rams,
          justifications: [
            {
              id: "j-default-1",
              topic: "Site perimeter & security",
              regRef: "Reg 18",
              text: "",
            },
            {
              id: "j-default-2",
              topic: "Safe access / traffic segregation",
              regRef: "Regs 17, 27, 28",
              text: "",
            },
            {
              id: "j-default-3",
              topic: "Temporary Works approach",
              regRef: "Reg 19 / BS 5975",
              text: "",
            },
          ],
          phase1Complete: false,
          phase2Complete: false,
          phase3Complete: false,
          twRegister: false,
          twRegisterNotes: "",
          emergencyProcedures: "",
          hsFileNotes: "",
          emergencyIds,
          emergenciesInjected: false,
          emergencyResponses: [],
          activeEmergencyId: null,
          score: null,
          durationMs: get().demoMode ? DEMO_SESSION_MS : SESSION_MS,
          now: Date.now(),
          toast: null,
        });
      },

      setPhase: (p) => set({ phase: p, selectedTypeId: null }),
      setSelectedType: (id) => set({ selectedTypeId: id }),

      placeItem: (typeId, x, y) => {
        const id = uid(typeId);
        set((s) => ({
          items: [...s.items, { id, typeId, x, y, rot: 0 }],
          toast: null,
        }));
      },

      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      moveItem: (id, x, y) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, x, y } : i)),
        })),

      rotateItem: (id) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, rot: i.rot === 0 ? 90 : 0 } : i,
          ),
        })),

      clearItemsOfType: (typeId) =>
        set((s) => ({ items: s.items.filter((i) => i.typeId !== typeId) })),

      placeEstablishmentKit: () => {
        const sid = get().scenarioId;
        if (!sid) return;
        const pos = kitPositions(sid);
        const establishment = [
          "hoarding",
          "hoarding",
          "hoarding",
          "hoarding",
          "gate",
          "signage",
          "cctv",
          "ped-route",
          "vehicle-route",
          "welfare-toilet",
          "welfare-canteen",
          "welfare-drying",
          "first-aid",
          "induction",
          "assembly",
          "fire-point",
          "emerg-route",
          "lighting",
          "compound",
        ];
        const keys = [
          "hoarding",
          "hoarding-2",
          "hoarding-3",
          "hoarding-4",
          "gate",
          "signage",
          "cctv",
          "ped-route",
          "vehicle-route",
          "welfare-toilet",
          "welfare-canteen",
          "welfare-drying",
          "first-aid",
          "induction",
          "assembly",
          "fire-point",
          "emerg-route",
          "lighting",
          "compound",
        ];
        const newItems: PlacedItem[] = [];
        establishment.forEach((typeId, idx) => {
          const key = keys[idx];
          const p = pos[key] ?? pos[typeId];
          if (!p) return;
          // skip if type not in map for scenario (cctv optional)
          newItems.push({
            id: uid(typeId),
            typeId,
            x: p.x,
            y: p.y,
            rot: p.rot ?? 0,
          });
        });
        set((s) => ({
          items: [
            ...s.items.filter(
              (i) => !establishment.includes(i.typeId) || i.typeId === "hoarding",
            ).filter((i) => {
              // replace establishment types cleanly
              const estTypes = new Set(establishment);
              return !estTypes.has(i.typeId);
            }),
            ...newItems,
          ],
          toast: "Establishment kit placed — adjust positions as needed (Reg 17/18 + welfare)",
        }));
      },

      placeMainWorksKit: () => {
        const sid = get().scenarioId;
        if (!sid) return;
        const pos = kitPositions(sid);
        const types = [
          "exc-support",
          "propping",
          "service-mark",
          "inspection-board",
          "permit-station",
          "crane",
          "banksman",
          "scaffold",
          "formwork",
        ];
        if (sid === "highway") types.push("cofferdam");
        const newItems: PlacedItem[] = [];
        for (const typeId of types) {
          const p = pos[typeId];
          if (!p) continue;
          newItems.push({
            id: uid(typeId),
            typeId,
            x: p.x,
            y: p.y,
            rot: p.rot ?? 0,
          });
        }
        set((s) => ({
          items: [
            ...s.items.filter((i) => !types.includes(i.typeId)),
            ...newItems,
          ],
          toast: "Main works / Temporary Works kit placed — verify against soft ground and services",
        }));
      },

      upsertRams: (entry) =>
        set((s) => ({
          rams: s.rams.map((r) =>
            r.hazardId === entry.hazardId ? { ...r, ...entry } : r,
          ),
        })),

      addJustification: (j) =>
        set((s) => ({
          justifications: [
            ...s.justifications,
            { ...j, id: `j-${Date.now()}` },
          ],
        })),

      updateJustification: (id, patch) =>
        set((s) => ({
          justifications: s.justifications.map((j) =>
            j.id === id ? { ...j, ...patch } : j,
          ),
        })),

      removeJustification: (id) =>
        set((s) => ({
          justifications: s.justifications.filter((j) => j.id !== id),
        })),

      setPhase1Complete: (v) => set({ phase1Complete: v }),
      setPhase2Complete: (v) => set({ phase2Complete: v }),
      setPhase3Complete: (v) => set({ phase3Complete: v }),
      setTwRegister: (v, notes) =>
        set({
          twRegister: v,
          twRegisterNotes: notes ?? get().twRegisterNotes,
        }),
      setEmergencyProcedures: (t) => set({ emergencyProcedures: t }),
      setHsFileNotes: (t) => set({ hsFileNotes: t }),

      injectEmergencies: () => {
        if (get().emergenciesInjected) return;
        set({
          emergenciesInjected: true,
          activeEmergencyId: get().emergencyIds[0] ?? null,
          toast: "Two emergencies injected — document responses under Regs 30–32",
        });
      },

      setActiveEmergency: (id) => set({ activeEmergencyId: id }),

      saveEmergencyResponse: (r) =>
        set((s) => {
          const rest = s.emergencyResponses.filter(
            (x) => x.emergencyId !== r.emergencyId,
          );
          return { emergencyResponses: [...rest, r] };
        }),

      tick: () => set({ now: Date.now() }),

      remainingMs: () => {
        const { startedAt, durationMs, now } = get();
        if (!startedAt) return durationMs;
        return Math.max(0, durationMs - (now - startedAt));
      },

      submit: () => {
        const s = get();
        if (!s.scenarioId) return;
        const scenario = getScenario(s.scenarioId);
        const score = computeScore({
          scenario,
          phase: s.phase,
          items: s.items,
          rams: s.rams,
          justifications: s.justifications,
          emergencyResponses: s.emergencyResponses,
          emergencyIds: s.emergencyIds,
          phase1Complete: s.phase1Complete,
          twRegister: s.twRegister,
          emergencyProcedures: s.emergencyProcedures,
          hsFileNotes: s.hsFileNotes,
        });
        set({ score, screen: "report", toast: null });
      },

      reset: () =>
        set({
          screen: "home",
          scenarioId: null,
          phase: 1,
          startedAt: null,
          items: [],
          selectedTypeId: null,
          rams: [],
          justifications: [],
          phase1Complete: false,
          phase2Complete: false,
          phase3Complete: false,
          twRegister: false,
          twRegisterNotes: "",
          emergencyProcedures: "",
          hsFileNotes: "",
          emergencyIds: [],
          emergenciesInjected: false,
          emergencyResponses: [],
          activeEmergencyId: null,
          score: null,
          now: Date.now(),
          toast: null,
        }),
    }),
    {
      name: "cdm-site-planner-v2",
      partialize: (s) => ({
        scenarioId: s.scenarioId,
        phase: s.phase,
        demoMode: s.demoMode,
        startedAt: s.startedAt,
        durationMs: s.durationMs,
        items: s.items,
        rams: s.rams,
        justifications: s.justifications,
        phase1Complete: s.phase1Complete,
        phase2Complete: s.phase2Complete,
        phase3Complete: s.phase3Complete,
        twRegister: s.twRegister,
        twRegisterNotes: s.twRegisterNotes,
        emergencyProcedures: s.emergencyProcedures,
        hsFileNotes: s.hsFileNotes,
        emergencyIds: s.emergencyIds,
        emergenciesInjected: s.emergenciesInjected,
        emergencyResponses: s.emergencyResponses,
        screen: s.screen === "report" ? "report" : s.screen,
        score: s.score,
      }),
    },
  ),
);

export function beginPlay() {
  useGameStore.setState({
    screen: "play",
    startedAt: Date.now(),
    now: Date.now(),
  });
}
