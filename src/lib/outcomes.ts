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

const WELFARE_STAMPS = new Set([
  "stamp-office",
  "stamp-canteen",
  "stamp-toilets",
  "stamp-drying",
  "stamp-first-aid",
  "stamp-induction",
]);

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
    b.toolId === "welfare-base" ||
    b.toolId === "office-base" ||
    (!!b.toolId && WELFARE_STAMPS.has(b.toolId))
  );
}

function isCrane(b: ItemBounds) {
  return (
    b.typeId === "crane" ||
    b.toolId === "crane-base" ||
    b.toolId === "plant-mobile-crane" ||
    b.toolId === "plant-tower-crane" ||
    b.toolId === "outrigger-area"
  );
}

function isExcavation(b: ItemBounds) {
  return (
    b.toolId === "open-excavation" ||
    b.toolId === "trench" ||
    b.toolId === "trench-box" ||
    b.toolId === "basement-exc" ||
    b.toolId === "foundation-exc" ||
    b.toolId === "sheet-frame" ||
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

function isFuel(b: ItemBounds) {
  const tool = getCadTool(b.toolId);
  return (
    tool?.isFuel === true ||
    b.toolId === "fuel-base" ||
    b.toolId === "stamp-fuel" ||
    b.meta?.fuel === true
  );
}

function isIgnition(b: ItemBounds) {
  const tool = getCadTool(b.toolId);
  return (
    tool?.isIgnition === true ||
    b.toolId === "generator-base" ||
    b.typeId === "fire-point" ||
    b.toolId === "stamp-fire" ||
    b.toolId === "sign-fire"
  );
}

function isHoarding(b: ItemBounds) {
  return (
    b.typeId === "hoarding" ||
    b.toolId === "timber-hoarding" ||
    b.toolId === "steel-hoarding" ||
    b.toolId === "temp-fence" ||
    b.toolId === "heras-fence" ||
    b.toolId === "solid-screening" ||
    b.toolId === "public-barrier" ||
    b.toolId === "security-barrier" ||
    b.toolId === "site-boundary"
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
      b.toolId === "crane-base" ||
      (typeof b.toolId === "string" && b.toolId.startsWith("plant-")) ||
      b.toolId === "plant-parking",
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
  const assembly = bs.filter(
    (b) =>
      b.typeId === "assembly" ||
      b.toolId === "stamp-assembly" ||
      b.toolId === "sign-assembly",
  );
  const fire = bs.filter(
    (b) =>
      b.typeId === "fire-point" ||
      b.toolId === "stamp-fire" ||
      b.toolId === "sign-fire",
  );
  const storage = bs.filter(
    (b) =>
      b.typeId === "storage" ||
      b.toolId === "laydown" ||
      b.typeId === "compound" ||
      b.toolId === "storage-base",
  );
  const hoarding = bs.filter(isHoarding);
  const edgeProt = bs.filter(
    (b) => b.toolId === "exc-edge-prot" || b.toolId === "edge-protection",
  );
  const accessLadder = bs.filter((b) => b.toolId === "access-ladder");
  const fuels = bs.filter(isFuel);
  const ignitions = bs.filter(isIgnition);
  const reversing = bs.filter((b) => b.toolId === "reversing-area");
  const washout = bs.filter((b) => b.toolId === "washout");
  const twItems = bs.filter(
    (b) =>
      b.needsTwDesign ||
      !!getCadTool(b.toolId)?.needsTwDesign ||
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
    for (const a of assembly) {
      if (dist(c, a) < radius * 0.6) {
        outs.push({
          id: `unsafe-crane-assembly-${c.id}-${a.id}`,
          severity: "unsafe",
          title: "Assembly point too close to lifting zone",
          detail:
            "Muster points must remain clear of crane operating envelopes and plant exclusion zones.",
          domains: ["safety"],
          immediate: true,
          itemIds: [c.id, a.id],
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
    for (const pl of [...plant, ...storage, ...fuels]) {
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
        ex.toolId === "sheet-frame" ||
        items.some(
          (i) => i.typeId === "exc-support" && dist(boundsOf(i), ex) < 10,
        );
      const hasAccess = accessLadder.some((a) => dist(a, ex) < 10);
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
      if (!hasAccess && depth >= 1.2) {
        outs.push({
          id: `poor-exc-access-${ex.id}`,
          severity: "poor",
          title: "Excavation access/egress not shown",
          detail:
            "Show safe means of access/egress (ladder, ramp or stair tower).",
          domains: ["safety"],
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
    for (const pl of plant) {
      if (dist(pl, ex) < 2) {
        outs.push({
          id: `unsafe-plant-edge-${ex.id}-${pl.id}`,
          severity: "unsafe",
          title: "Plant too close to excavation edge",
          detail:
            "Heavy plant near an open edge increases surcharge and collapse risk. Set exclusion zones.",
          domains: ["safety"],
          immediate: true,
          itemIds: [ex.id, pl.id],
        });
      }
    }
    for (const v of veh) {
      if (overlaps(v, ex, 0)) {
        outs.push({
          id: `crit-route-exc-${ex.id}-${v.id}`,
          severity: "critical",
          title: "Vehicle route crosses excavation without control",
          detail:
            "Do not run haul routes through open excavations without designed temporary crossings and edge protection.",
          domains: ["safety", "programme"],
          immediate: true,
          itemIds: [ex.id, v.id],
          requiresTutorReview: true,
        });
      }
    }
  }

  for (const f of fuels) {
    for (const ig of ignitions) {
      if (f.id !== ig.id && dist(f, ig) < 6) {
        outs.push({
          id: `crit-fuel-ignition-${f.id}-${ig.id}`,
          severity: "critical",
          title: "Fuel storage near ignition source",
          detail:
            "Separate fuel stores from generators, hot works and fire points with bunding, distance and controls. Critical fire risk.",
          domains: ["safety", "environment"],
          immediate: true,
          itemIds: [f.id, ig.id],
          requiresTutorReview: true,
        });
      }
    }
    for (const w of washout) {
      if (dist(f, w) < 4) {
        outs.push({
          id: `poor-fuel-washout-${f.id}-${w.id}`,
          severity: "poor",
          title: "Fuel near washout / drainage risk",
          detail:
            "Protect drains and washout points from hydrocarbon pollution with bunding and spill kits.",
          domains: ["environment", "quality"],
          immediate: true,
          itemIds: [f.id, w.id],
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

  if (hoarding.length === 0 && welfare.length > 0) {
    outs.push({
      id: "crit-no-public-protection",
      severity: "critical",
      title: "No public protection with occupied site establishment",
      detail:
        "Providing no public protection while establishing welfare is a critical failure for Reg 18 site security and public safety.",
      domains: ["safety", "quality"],
      immediate: true,
      requiresTutorReview: true,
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
    (bs.some((b) => b.typeId === "banksman") ||
      bs.some((b) => b.toolId === "sign-banksman"))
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

  if (reversing.length >= 2 && !veh.some((v) => v.toolId === "one-way")) {
    outs.push({
      id: "delayed-reversing",
      severity: "poor",
      title: "Programme risk: excessive reversing",
      detail:
        "Multiple reversing areas without one-way flow often cause delivery delay, banksman overload and near-miss trends later in the project.",
      domains: ["programme", "safety", "cost"],
      immediate: false,
    });
  }
  if (veh.length && !ped.length) {
    outs.push({
      id: "delayed-ped-missing",
      severity: "unsafe",
      title: "Workforce confidence risk: no pedestrian routes",
      detail:
        "Missing walkways typically surface as near misses and stop-work interventions during peak logistics.",
      domains: ["safety", "programme", "quality"],
      immediate: false,
    });
  }
  if (
    washout.length === 0 &&
    items.some((i) => i.toolId === "plant-formwork" || i.typeId === "formwork")
  ) {
    outs.push({
      id: "delayed-env-washout",
      severity: "poor",
      title: "Environmental complaint risk: no washout",
      detail:
        "Concrete operations without a designated washout raise pollution and enforcement risk mid-programme.",
      domains: ["environment", "cost", "quality"],
      immediate: false,
    });
  }
  if (hoarding.length >= 4 && ped.length && emerg.length && welfare.length >= 2) {
    outs.push({
      id: "outstanding-cpp",
      severity: "outstanding",
      title: "Robust construction phase plan layout",
      detail:
        "Public protection, segregation, welfare and emergency access form a coherent site system.",
      domains: ["safety", "quality", "programme"],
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
        i.toolId === "site-boundary" ||
        i.toolId === "heras-fence" ||
        i.toolId === "public-barrier",
    ),
    items.some((i) => i.typeId === "gate" || i.toolId?.includes("gate")),
    items.some(
      (i) =>
        i.typeId?.startsWith("welfare") ||
        i.toolId === "welfare-base" ||
        (typeof i.toolId === "string" && i.toolId.startsWith("stamp-")),
    ),
    items.some((i) => i.typeId === "ped-route" || i.toolId === "ped-walkway"),
    items.some(
      (i) =>
        i.typeId === "vehicle-route" ||
        i.toolId === "temp-road" ||
        i.toolId === "two-way" ||
        i.toolId === "haul-road",
    ),
    items.some(
      (i) =>
        i.typeId === "assembly" ||
        i.toolId === "sign-assembly" ||
        i.toolId === "stamp-assembly",
    ),
    items.some(
      (i) =>
        i.typeId === "fire-point" ||
        i.toolId === "sign-fire" ||
        i.toolId === "stamp-fire",
    ),
    items.some((i) => i.typeId === "emerg-route" || i.toolId === "emergency-route"),
    items.some((i) => i.kind === "dimension"),
    items.some((i) => !!i.justification && i.justification.length > 20),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
