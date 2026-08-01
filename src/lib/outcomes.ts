import { getPlaceable } from "./cdm-data";
import { getCadTool, TW_DESIGN_MESSAGE, type ZoneCategory } from "./cad-catalog";
import type { PlacedItem } from "@/store/game-store";

export type OutcomeSeverity =
  | "outstanding"
  | "good"
  | "acceptable"
  | "incomplete"
  | "poor"
  | "unsafe"
  | "critical";

export interface PlanningOutcome {
  id: string;
  severity: OutcomeSeverity;
  title: string;
  detail: string;
  domains: ("safety" | "programme" | "cost" | "environment" | "quality")[];
  immediate: boolean;
  itemIds?: string[];
  requiresTutorReview?: boolean;
}

export interface ItemBounds {
  id: string;
  typeId: string;
  kind: NonNullable<PlacedItem["kind"]>;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  depth?: number;
  toolId?: string;
  zoneCategory?: ZoneCategory;
  needsTwDesign?: boolean;
  meta?: PlacedItem["meta"];
}

function boundsOf(item: PlacedItem): ItemBounds {
  const t = item.typeId ? getPlaceable(item.typeId) : undefined;
  const w = item.w ?? (item.rot === 90 ? (t?.h ?? 2) : (t?.w ?? 2));
  const h = item.h ?? (item.rot === 90 ? (t?.w ?? 2) : (t?.h ?? 2));
  if (item.points && item.points.length >= 2) {
    const xs = item.points.map((p) => p.x);
    const ys = item.points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const rw = item.routeWidth ?? 2;
    return {
      id: item.id,
      typeId: item.typeId,
      kind: item.kind ?? "stamp",
      x: minX,
      y: minY,
      w: Math.max(1, maxX - minX + rw),
      h: Math.max(1, maxY - minY + rw),
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      depth: item.depth,
      toolId: item.toolId,
      zoneCategory: item.zoneCategory,
      needsTwDesign: item.needsTwDesign,
      meta: item.meta,
    };
  }
  return {
    id: item.id,
    typeId: item.typeId,
    kind: item.kind ?? "stamp",
    x: item.x,
    y: item.y,
    w,
    h,
    cx: item.x + w / 2,
    cy: item.y + h / 2,
    depth: item.depth,
    toolId: item.toolId,
    zoneCategory: item.zoneCategory,
    needsTwDesign: item.needsTwDesign,
    meta: item.meta,
  };
}

function overlaps(a: ItemBounds, b: ItemBounds, pad = 0) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function dist(a: ItemBounds, b: ItemBounds) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy);
}

function isWelfare(b: ItemBounds) {
  return (
    b.typeId.startsWith("welfare") ||
    b.typeId === "induction" ||
    b.typeId === "first-aid" ||
    b.zoneCategory === "welfare" ||
    b.toolId === "welfare-base"
  );
}

function isCrane(b: ItemBounds) {
  return b.typeId === "crane" || b.toolId === "crane-base";
}

function isExcavation(b: ItemBounds) {
  return (
    b.toolId === "open-excavation" ||
    b.toolId === "trench" ||
    b.toolId === "trench-box" ||
    b.toolId === "basement-exc" ||
    b.zoneCategory === "excavation"
  );
}

function isPed(b: ItemBounds) {
  return (
    b.typeId === "ped-route" ||
    b.toolId === "ped-walkway" ||
    b.zoneCategory === "pedestrian"
  );
}

function isVehicle(b: ItemBounds) {
  return (
    b.typeId === "vehicle-route" ||
    b.toolId === "temp-road" ||
    b.toolId === "haul-road" ||
    b.toolId === "one-way" ||
    b.toolId === "two-way" ||
    b.toolId === "delivery-route" ||
    b.zoneCategory === "vehicle"
  );
}

export function evaluateOutcomes(items: PlacedItem[]): PlanningOutcome[] {
  const outs: PlanningOutcome[] = [];
  const bs = items.filter((i) => i.kind !== "dimension").map(boundsOf);

  const cranes = bs.filter(isCrane);
  const welfare = bs.filter(isWelfare);
  const excavations = bs.filter(isExcavation);
  const spoil = bs.filter((b) => b.toolId === "spoil-area");
  const plant = bs.filter(
    (b) =>
      b.typeId === "plant-park" ||
      b.typeId === "crane" ||
      b.toolId === "working-platform" ||
      b.toolId === "crane-base",
  );
  const ped = bs.filter(isPed);
  const veh = bs.filter(isVehicle);
  const emerg = bs.filter(
    (b) =>
      b.typeId === "emerg-route" ||
      b.toolId === "emergency-route" ||
      b.zoneCategory === "emergency-access" ||
      b.zoneCategory === "fire-route",
  );
  const assembly = bs.filter((b) => b.typeId === "assembly");
  const fire = bs.filter((b) => b.typeId === "fire-point");
  const storage = bs.filter(
    (b) => b.typeId === "storage" || b.toolId === "laydown" || b.typeId === "compound",
  );
  const hoarding = bs.filter(
    (b) =>
      b.typeId === "hoarding" ||
      b.toolId === "timber-hoarding" ||
      b.toolId === "steel-hoarding" ||
      b.toolId === "temp-fence" ||
      b.toolId === "site-boundary",
  );
  const edgeProt = bs.filter((b) => b.toolId === "exc-edge-prot");
  const twItems = bs.filter(
    (b) =>
      b.needsTwDesign ||
      !!getCadTool(b.toolId as never)?.needsTwDesign ||
      b.typeId === "crane" ||
      b.typeId === "scaffold" ||
      b.typeId === "propping" ||
      b.typeId === "formwork",
  );

  for (const c of cranes) {
    const radius = Number(c.meta?.radius ?? 12);
    for (const w of welfare) {
      if (dist(c, w) < radius) {
        outs.push({
          id: `crit-crane-welfare-${c.id}-${w.id}`,
          severity: "critical",
          title: "Welfare inside crane operating radius",
          detail: `Welfare/induction is within an indicative ${radius} m of a crane/base. Relocate welfare outside the lifting envelope. Critical safety failure.`,
          domains: ["safety", "programme"],
          immediate: true,
          itemIds: [c.id, w.id],
          requiresTutorReview: true,
        });
      }
    }
  }

  for (const p of ped) {
    for (const pl of plant) {
      if (overlaps(p, pl, 0)) {
        outs.push({
          id: `unsafe-ped-plant-${p.id}-${pl.id}`,
          severity: "unsafe",
          title: "Pedestrian route through plant area",
          detail:
            "Segregate pedestrians from plant with physical barriers and controlled crossings (Regs 17, 27, 28).",
          domains: ["safety"],
          immediate: true,
          itemIds: [p.id, pl.id],
        });
      }
    }
  }

  for (const p of ped) {
    for (const v of veh) {
      if (overlaps(p, v, 0)) {
        const hasCrossing = bs.some(
          (b) => b.toolId === "crossing" && overlaps(b, p, 2),
        );
        if (!hasCrossing) {
          outs.push({
            id: `poor-cross-${p.id}-${v.id}`,
            severity: "poor",
            title: "Vehicle/pedestrian conflict without controlled crossing",
            detail:
              "Provide a managed crossing, banksman control and signage where routes meet.",
            domains: ["safety", "programme"],
            immediate: true,
            itemIds: [p.id, v.id],
          });
        }
      }
    }
  }

  for (const e of emerg) {
    for (const pl of [...plant, ...storage]) {
      if (overlaps(e, pl, 0)) {
        outs.push({
          id: `crit-emerg-block-${e.id}-${pl.id}`,
          severity: "critical",
          title: "Emergency access obstructed",
          detail:
            "Emergency routes and exits must remain clear (Regs 30–31). Remove the obstruction or redesign the route.",
          domains: ["safety", "quality"],
          immediate: true,
          itemIds: [e.id, pl.id],
          requiresTutorReview: true,
        });
      }
    }
  }

  for (const ex of excavations) {
    const depth = ex.depth ?? Number(ex.meta?.depth ?? 0);
    if (depth >= 1.2) {
      const protectedOk = edgeProt.some((ep) => dist(ep, ex) < 8);
      const hasSupport =
        ex.meta?.support === true ||
        ex.toolId === "trench-box" ||
        items.some(
          (i) => i.typeId === "exc-support" && dist(boundsOf(i), ex) < 10,
        );
      if (!protectedOk) {
        outs.push({
          id: `crit-exc-edge-${ex.id}`,
          severity: "critical",
          title: "Deep excavation without edge protection consideration",
          detail:
            "Excavation geometry requires project-specific assessment of ground, groundwater, surcharge, duration and consequence. Add edge protection and record support method.",
          domains: ["safety"],
          immediate: true,
          itemIds: [ex.id],
          requiresTutorReview: true,
        });
      }
      if (!hasSupport && depth >= 1.5) {
        outs.push({
          id: `unsafe-exc-support-${ex.id}`,
          severity: "unsafe",
          title: "Excavation support information absent",
          detail:
            "Record trench support / batter / bench strategy. Do not assume a universal safe slope.",
          domains: ["safety", "quality"],
          immediate: true,
          itemIds: [ex.id],
        });
      }
    }
    for (const s of spoil) {
      if (dist(s, ex) < 2) {
        outs.push({
          id: `unsafe-spoil-${ex.id}-${s.id}`,
          severity: "unsafe",
          title: "Spoil too close to excavation edge",
          detail:
            "Spoil surcharge near the edge increases collapse risk. Increase setback.",
          domains: ["safety"],
          immediate: true,
          itemIds: [ex.id, s.id],
        });
      }
    }
  }

  if (hoarding.length < 2) {
    outs.push({
      id: "incomplete-public",
      severity: "incomplete",
      title: "Limited public protection shown",
      detail:
        "Draw continuous hoarding/boundary and controlled gates for public interface (Reg 18).",
      domains: ["safety", "quality"],
      immediate: true,
    });
  }

  for (const tw of twItems) {
    const ack = items.find((i) => i.id === tw.id)?.meta?.twDesignAck === true;
    if (!ack) {
      outs.push({
        id: `tw-design-${tw.id}`,
        severity: "incomplete",
        title: "Professional temporary works design likely required",
        detail: TW_DESIGN_MESSAGE,
        domains: ["safety", "quality", "programme"],
        immediate: true,
        itemIds: [tw.id],
      });
    }
  }

  if (welfare.length >= 3 && hoarding.length >= 3 && ped.length && veh.length) {
    outs.push({
      id: "good-establishment",
      severity: "good",
      title: "Clear site establishment pattern",
      detail:
        "Perimeter, welfare and segregated access are indicated — strong construction phase plan foundation.",
      domains: ["safety", "quality"],
      immediate: true,
    });
  }
  if (emerg.length && assembly.length && fire.length) {
    outs.push({
      id: "good-emergency",
      severity: "good",
      title: "Emergency arrangements present",
      detail: "Assembly, fire point and emergency route support Regs 30–32.",
      domains: ["safety"],
      immediate: true,
    });
  }
  if (
    veh.some((v) => v.toolId === "one-way") &&
    bs.some((b) => b.typeId === "banksman")
  ) {
    outs.push({
      id: "good-traffic",
      severity: "good",
      title: "Reduced reversing potential",
      detail:
        "One-way flow with banksman control improves delivery safety and programme certainty.",
      domains: ["safety", "programme"],
      immediate: false,
    });
  }

  const seen = new Set<string>();
  return outs.filter((o) => {
    if (seen.has(o.id)) return false;
    seen.add(o.id);
    return true;
  });
}

export function hasCriticalFailure(outcomes: PlanningOutcome[]) {
  return outcomes.some((o) => o.severity === "critical");
}

export function sitePlanCompleteness(items: PlacedItem[]): number {
  const checks = [
    items.some(
      (i) =>
        i.typeId === "hoarding" ||
        i.toolId?.includes("hoarding") ||
        i.toolId === "site-boundary",
    ),
    items.some((i) => i.typeId === "gate" || i.toolId?.includes("gate")),
    items.some(
      (i) => i.typeId?.startsWith("welfare") || i.toolId === "welfare-base",
    ),
    items.some((i) => i.typeId === "ped-route" || i.toolId === "ped-walkway"),
    items.some(
      (i) =>
        i.typeId === "vehicle-route" ||
        i.toolId === "temp-road" ||
        i.toolId === "two-way",
    ),
    items.some((i) => i.typeId === "assembly" || i.toolId === "sign-assembly"),
    items.some((i) => i.typeId === "fire-point" || i.toolId === "sign-fire"),
    items.some(
      (i) => i.typeId === "emerg-route" || i.toolId === "emergency-route",
    ),
    items.some((i) => i.kind === "dimension"),
    items.some((i) => !!i.justification && i.justification.length > 20),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
