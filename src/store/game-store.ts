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
import type { CadLayerId, CadToolId, ZoneCategory } from "@/lib/cad-catalog";
import { getCadTool } from "@/lib/cad-catalog";
import {
  evaluateOutcomes,
  type PlanningOutcome,
} from "@/lib/outcomes";

export type HierarchyLevel =
  | "eliminate"
  | "substitute"
  | "engineering"
  | "admin"
  | "ppe";

export interface Point {
  x: number;
  y: number;
}

export interface PlacedItem {
  id: string;
  typeId: string;
  x: number;
  y: number;
  rot: number;
  kind?: "stamp" | "polyline" | "rect" | "zone" | "dimension" | "sign" | "note";
  w?: number;
  h?: number;
  depth?: number;
  layer?: CadLayerId;
  toolId?: CadToolId | string;
  label?: string;
  material?: string;
  heightM?: number;
  routeWidth?: number;
  direction?: "one-way" | "two-way" | "ped";
  points?: Point[];
  zoneCategory?: ZoneCategory;
  justification?: string;
  locked?: boolean;
  needsTwDesign?: boolean;
  dimValueM?: number;
  meta?: Record<string, string | number | boolean>;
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
export type SaveStatus = "idle" | "saving" | "saved" | "error";

export type LayerState = Record<CadLayerId, { visible: boolean; locked: boolean }>;

const DEFAULT_LAYERS: LayerState = {
  base: { visible: true, locked: true },
  boundary: { visible: true, locked: false },
  hoarding: { visible: true, locked: false },
  roads: { visible: true, locked: false },
  pedestrian: { visible: true, locked: false },
  welfare: { visible: true, locked: false },
  storage: { visible: true, locked: false },
  excavations: { visible: true, locked: false },
  "temporary-works": { visible: true, locked: false },
  lifting: { visible: true, locked: false },
  fire: { visible: true, locked: false },
  environmental: { visible: true, locked: false },
  dimensions: { visible: true, locked: false },
  signage: { visible: true, locked: false },
  annotations: { visible: true, locked: false },
  hazards: { visible: true, locked: false },
};

interface GameState {
  screen: Screen;
  scenarioId: ScenarioId | null;
  phase: PhaseId;
  demoMode: boolean;
  startedAt: number | null;
  durationMs: number;
  items: PlacedItem[];
  selectedTypeId: string | null;
  selectedItemIds: string[];
  activeTool: CadToolId;
  stampPlaceableId: string | null;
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
  gridOn: boolean;
  snapOn: boolean;
  units: "m" | "mm";
  layers: LayerState;
  past: PlacedItem[][];
  future: PlacedItem[][];
  saveStatus: SaveStatus;
  lastSavedAt: number | null;
  outcomes: PlanningOutcome[];
  showOutcomes: boolean;

  setScreen: (s: Screen) => void;
  setDemoMode: (v: boolean) => void;
  startScenario: (id: ScenarioId) => void;
  setPhase: (p: PhaseId) => void;
  setSelectedType: (id: string | null) => void;
  setActiveTool: (t: CadToolId) => void;
  setStampPlaceable: (id: string | null) => void;
  setSelectedItemIds: (ids: string[]) => void;
  placeItem: (typeId: string, x: number, y: number) => void;
  addCadItem: (item: Omit<PlacedItem, "id"> & { id?: string }) => void;
  removeItem: (id: string) => void;
  removeSelected: () => void;
  moveItem: (id: string, x: number, y: number) => void;
  rotateItem: (id: string) => void;
  updateItem: (id: string, patch: Partial<PlacedItem>) => void;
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
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  setGridOn: (v: boolean) => void;
  setSnapOn: (v: boolean) => void;
  setUnits: (u: "m" | "mm") => void;
  setLayerVisible: (id: CadLayerId, v: boolean) => void;
  setLayerLocked: (id: CadLayerId, v: boolean) => void;
  refreshOutcomes: () => void;
  markSaving: () => void;
  markSaved: () => void;
  duplicateSelected: () => void;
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

function kitPositions(scenarioId: ScenarioId): Record<string, { x: number; y: number; rot?: number }> {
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

function withHistory(
  get: () => GameState,
  nextItems: PlacedItem[],
  extra: Partial<GameState> = {},
) {
  const s = get();
  const past = [...s.past.slice(-40), s.items];
  const outcomes = evaluateOutcomes(nextItems);
  useGameStore.setState({
    past,
    future: [],
    items: nextItems,
    outcomes,
    saveStatus: "saving",
    ...extra,
  });
  window.setTimeout(() => {
    useGameStore.setState({ saveStatus: "saved", lastSavedAt: Date.now() });
  }, 120);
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
      selectedItemIds: [],
      activeTool: "select",
      stampPlaceableId: null,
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
      gridOn: true,
      snapOn: true,
      units: "m",
      layers: { ...DEFAULT_LAYERS },
      past: [],
      future: [],
      saveStatus: "idle",
      lastSavedAt: null,
      outcomes: [],
      showOutcomes: true,

      setScreen: (s) => set({ screen: s }),
      setDemoMode: (v) =>
        set({
          demoMode: v,
          durationMs: v ? DEMO_SESSION_MS : SESSION_MS,
        }),
      setToast: (t) => set({ toast: t }),
      setActiveTool: (t) => set({ activeTool: t }),
      setStampPlaceable: (id) =>
        set({ stampPlaceableId: id, activeTool: id ? "stamp" : get().activeTool }),
      setSelectedItemIds: (ids) => set({ selectedItemIds: ids }),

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
          selectedItemIds: [],
          activeTool: "select",
          stampPlaceableId: null,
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
          past: [],
          future: [],
          outcomes: [],
          saveStatus: "idle",
          layers: { ...DEFAULT_LAYERS },
        });
      },

      setPhase: (p) => set({ phase: p, selectedTypeId: null, activeTool: "select" }),
      setSelectedType: (id) =>
        set({ selectedTypeId: id, stampPlaceableId: id, activeTool: id ? "stamp" : "select" }),

      placeItem: (typeId, x, y) => {
        const id = uid(typeId);
        const next = [
          ...get().items,
          {
            id,
            typeId,
            x,
            y,
            rot: 0,
            kind: "stamp" as const,
            layer: "annotations" as CadLayerId,
          },
        ];
        withHistory(get, next, { selectedItemIds: [id], toast: null });
      },

      addCadItem: (item) => {
        const prefix = item.toolId ?? item.typeId ?? "obj";
        const id = item.id ?? uid(String(prefix));
        const tool = item.toolId ? getCadTool(item.toolId as CadToolId) : undefined;
        const full: PlacedItem = {
          kind: item.kind ?? "stamp",
          rot: item.rot ?? 0,
          layer: item.layer ?? tool?.layer ?? "annotations",
          needsTwDesign: item.needsTwDesign ?? tool?.needsTwDesign,
          typeId: item.typeId,
          x: item.x,
          y: item.y,
          id,
          w: item.w,
          h: item.h,
          depth: item.depth,
          toolId: item.toolId,
          label: item.label,
          material: item.material,
          heightM: item.heightM,
          routeWidth: item.routeWidth,
          direction: item.direction,
          points: item.points,
          zoneCategory: item.zoneCategory,
          justification: item.justification,
          locked: item.locked,
          dimValueM: item.dimValueM,
          meta: item.meta,
        };
        const next = [...get().items, full];
        withHistory(get, next, {
          selectedItemIds: [id],
          toast: full.needsTwDesign
            ? "Item may require professional Temporary Works design"
            : null,
        });
      },

      removeItem: (id) => {
        const next = get().items.filter((i) => i.id !== id);
        withHistory(get, next, {
          selectedItemIds: get().selectedItemIds.filter((x) => x !== id),
        });
      },

      removeSelected: () => {
        const ids = new Set(get().selectedItemIds);
        if (!ids.size) return;
        const next = get().items.filter((i) => !ids.has(i.id) || i.locked);
        withHistory(get, next, { selectedItemIds: [] });
      },

      moveItem: (id, x, y) => {
        const next = get().items.map((i) =>
          i.id === id && !i.locked
            ? {
                ...i,
                x,
                y,
                points: i.points
                  ? i.points.map((p) => ({
                      x: p.x + (x - i.x),
                      y: p.y + (y - i.y),
                    }))
                  : i.points,
              }
            : i,
        );
        set({ items: next, saveStatus: "saving" });
      },

      rotateItem: (id) => {
        const next = get().items.map((i) =>
          i.id === id && !i.locked
            ? { ...i, rot: (i.rot + 90) % 360 }
            : i,
        );
        withHistory(get, next);
      },

      updateItem: (id, patch) => {
        const next = get().items.map((i) => (i.id === id ? { ...i, ...patch } : i));
        withHistory(get, next);
      },

      clearItemsOfType: (typeId) => {
        const next = get().items.filter((i) => i.typeId !== typeId);
        withHistory(get, next);
      },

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
          newItems.push({
            id: uid(typeId),
            typeId,
            x: p.x,
            y: p.y,
            rot: p.rot ?? 0,
            kind: "stamp",
            layer:
              typeId.startsWith("welfare") || typeId === "induction" || typeId === "first-aid"
                ? "welfare"
                : typeId === "hoarding" || typeId === "gate"
                  ? "hoarding"
                  : typeId === "ped-route"
                    ? "pedestrian"
                    : typeId === "vehicle-route"
                      ? "roads"
                      : typeId === "assembly" || typeId === "fire-point" || typeId === "emerg-route"
                        ? "fire"
                        : "annotations",
          });
        });
        const estTypes = new Set(establishment);
        const kept = get().items.filter((i) => !estTypes.has(i.typeId));
        withHistory(get, [...kept, ...newItems], {
          toast:
            "Establishment kit placed — adjust with CAD tools (Reg 17/18 + welfare)",
        });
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
            kind: "stamp",
            layer:
              typeId === "crane"
                ? "lifting"
                : typeId === "exc-support" ||
                    typeId === "propping" ||
                    typeId === "scaffold" ||
                    typeId === "formwork"
                  ? "temporary-works"
                  : "annotations",
            needsTwDesign:
              typeId === "crane" ||
              typeId === "scaffold" ||
              typeId === "propping" ||
              typeId === "formwork",
          });
        }
        withHistory(
          get,
          [...get().items.filter((i) => !types.includes(i.typeId)), ...newItems],
          {
            toast:
              "Main works / Temporary Works kit placed — verify soft ground and services",
          },
        );
      },

      upsertRams: (entry) =>
        set((s) => ({
          rams: s.rams.map((r) =>
            r.hazardId === entry.hazardId ? { ...r, ...entry } : r,
          ),
          saveStatus: "saving",
        })),

      addJustification: (j) =>
        set((s) => ({
          justifications: [...s.justifications, { ...j, id: `j-${Date.now()}` }],
        })),

      updateJustification: (id, patch) =>
        set((s) => ({
          justifications: s.justifications.map((j) =>
            j.id === id ? { ...j, ...patch } : j,
          ),
          saveStatus: "saving",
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
        const outcomes = evaluateOutcomes(s.items);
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
          outcomes,
        });
        set({ score, outcomes, screen: "report", toast: null, saveStatus: "saved" });
      },

      reset: () =>
        set({
          screen: "home",
          scenarioId: null,
          phase: 1,
          startedAt: null,
          items: [],
          selectedTypeId: null,
          selectedItemIds: [],
          activeTool: "select",
          stampPlaceableId: null,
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
          past: [],
          future: [],
          outcomes: [],
          saveStatus: "idle",
        }),

      pushHistory: () => {
        const s = get();
        set({
          past: [...s.past.slice(-40), s.items.map((i) => ({ ...i }))],
          future: [],
          outcomes: evaluateOutcomes(s.items),
          saveStatus: "saved",
          lastSavedAt: Date.now(),
        });
      },

      undo: () => {
        const s = get();
        if (!s.past.length) return;
        const prev = s.past[s.past.length - 1];
        set({
          past: s.past.slice(0, -1),
          future: [s.items, ...s.future].slice(0, 40),
          items: prev,
          outcomes: evaluateOutcomes(prev),
          selectedItemIds: [],
          saveStatus: "saved",
        });
      },

      redo: () => {
        const s = get();
        if (!s.future.length) return;
        const [next, ...rest] = s.future;
        set({
          past: [...s.past, s.items],
          future: rest,
          items: next,
          outcomes: evaluateOutcomes(next),
          selectedItemIds: [],
          saveStatus: "saved",
        });
      },

      setGridOn: (v) => set({ gridOn: v }),
      setSnapOn: (v) => set({ snapOn: v }),
      setUnits: (u) => set({ units: u }),
      setLayerVisible: (id, v) =>
        set((s) => ({ layers: { ...s.layers, [id]: { ...s.layers[id], visible: v } } })),
      setLayerLocked: (id, v) =>
        set((s) => ({ layers: { ...s.layers, [id]: { ...s.layers[id], locked: v } } })),
      refreshOutcomes: () => set({ outcomes: evaluateOutcomes(get().items) }),
      markSaving: () => set({ saveStatus: "saving" }),
      markSaved: () => set({ saveStatus: "saved", lastSavedAt: Date.now() }),
      duplicateSelected: () => {
        const s = get();
        const copies: PlacedItem[] = [];
        for (const id of s.selectedItemIds) {
          const it = s.items.find((i) => i.id === id);
          if (!it || it.locked) continue;
          copies.push({
            ...it,
            id: uid(it.typeId || "copy"),
            x: it.x + 1,
            y: it.y + 1,
            points: it.points?.map((p) => ({ x: p.x + 1, y: p.y + 1 })),
          });
        }
        if (!copies.length) return;
        withHistory(get, [...s.items, ...copies], {
          selectedItemIds: copies.map((c) => c.id),
        });
      },
    }),
    {
      name: "cdm-site-planner-v3",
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
        gridOn: s.gridOn,
        snapOn: s.snapOn,
        units: s.units,
        layers: s.layers,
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
