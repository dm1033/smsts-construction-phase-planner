import {
  EMERGENCIES,
  getPlaceable,
  PLACEABLES,
  REGS,
  type Scenario,
  type ScenarioId,
} from "./cdm-data";
import type {
  EmergencyResponse,
  PlacedItem,
  RamsEntry,
  Justification,
} from "@/store/game-store";

export interface ScoreBreakdown {
  layout: number;
  layoutMax: number;
  rams: number;
  ramsMax: number;
  justifications: number;
  justificationsMax: number;
  sequencing: number;
  sequencingMax: number;
  emergency: number;
  emergencyMax: number;
  total: number;
  pass: boolean;
  gaps: string[];
  strengths: string[];
  regStatus: { n: number; title: string; met: boolean; note: string }[];
}

function hasType(items: PlacedItem[], typeId: string) {
  return items.some((i) => i.typeId === typeId);
}

function countType(items: PlacedItem[], typeId: string) {
  return items.filter((i) => i.typeId === typeId).length;
}

function scoreTextQuality(text: string, keywords: string[]): number {
  if (!text || text.trim().length < 40) return 0;
  const lower = text.toLowerCase();
  let hits = 0;
  for (const k of keywords) {
    if (lower.includes(k.toLowerCase())) hits++;
  }
  const lengthBonus = Math.min(1, text.trim().length / 180);
  const kwScore = keywords.length ? hits / keywords.length : 0;
  return Math.min(1, kwScore * 0.7 + lengthBonus * 0.3);
}

export function computeScore(input: {
  scenario: Scenario;
  phase: number;
  items: PlacedItem[];
  rams: RamsEntry[];
  justifications: Justification[];
  emergencyResponses: EmergencyResponse[];
  emergencyIds: string[];
  phase1Complete: boolean;
  twRegister: boolean;
  emergencyProcedures: string;
  hsFileNotes: string;
}): ScoreBreakdown {
  const gaps: string[] = [];
  const strengths: string[] = [];
  const items = input.items;

  // --- Layout (35 pts) ---
  const layoutMax = 35;
  let layoutPts = 0;
  const requiredIds = PLACEABLES.filter(
    (p) =>
      p.requiredFor === "all" ||
      (Array.isArray(p.requiredFor) && p.requiredFor.includes(input.scenario.id)),
  ).map((p) => p.id);

  let requiredMet = 0;
  for (const id of requiredIds) {
    if (hasType(items, id)) {
      requiredMet++;
    } else {
      const p = getPlaceable(id);
      if (p?.critical) {
        gaps.push(`Missing critical element: ${p.name} (Regs ${p.regs.join(", ")})`);
      } else if (p) {
        gaps.push(`Missing recommended element: ${p.name}`);
      }
    }
  }
  const reqRatio = requiredIds.length ? requiredMet / requiredIds.length : 1;
  layoutPts += reqRatio * 20;

  // Spatial / quantity heuristics
  const welfareOk =
    hasType(items, "welfare-toilet") &&
    hasType(items, "welfare-canteen") &&
    hasType(items, "first-aid") &&
    hasType(items, "induction");
  if (welfareOk) {
    layoutPts += 3;
    strengths.push("Welfare suite (Schedule 2) present");
  } else {
    gaps.push("Welfare incomplete before works — Schedule 2 / Reg 13");
  }

  const securityOk =
    countType(items, "hoarding") >= 4 && hasType(items, "gate");
  if (securityOk) {
    layoutPts += 3;
    strengths.push("Perimeter security / controlled access (Reg 18)");
  } else {
    gaps.push("Perimeter hoarding/gates insufficient for Reg 18 site security");
  }

  const accessOk =
    hasType(items, "ped-route") && hasType(items, "vehicle-route");
  if (accessOk) {
    layoutPts += 3;
    strengths.push("Pedestrian/vehicle segregation indicated (Regs 17/27/28)");
  } else {
    gaps.push("Missing segregated pedestrian and vehicle routes (Regs 17/27/28)");
  }

  const emergOk =
    hasType(items, "assembly") &&
    hasType(items, "fire-point") &&
    hasType(items, "emerg-route");
  if (emergOk) {
    layoutPts += 3;
    strengths.push("Emergency routes, assembly and fire points (Regs 30–32)");
  } else {
    gaps.push("Emergency layout incomplete (Regs 30–32)");
  }

  const twOk = hasType(items, "exc-support") || hasType(items, "propping") || hasType(items, "formwork");
  if (twOk) {
    layoutPts += 2;
    strengths.push("Temporary Works elements placed (Reg 19)");
  } else if (input.phase >= 3) {
    gaps.push("No Temporary Works support shown for high-risk activities (Reg 19/22)");
  }

  if (hasType(items, "service-mark")) {
    layoutPts += 1;
  } else if (input.phase >= 3) {
    gaps.push("Services not marked/protected (Reg 25)");
  }

  layoutPts = Math.min(layoutMax, Math.round(layoutPts * 10) / 10);

  // --- RAMS (25 pts) ---
  const ramsMax = 25;
  let ramsPts = 0;
  const selected = input.rams.filter((r) => r.included);
  const minHazards = 4;
  if (selected.length >= minHazards) {
    ramsPts += 8;
    strengths.push(`${selected.length} significant hazards assessed in RAMS`);
  } else {
    gaps.push(`Only ${selected.length} hazards assessed — aim for at least ${minHazards}`);
    ramsPts += (selected.length / minHazards) * 8;
  }

  let controlQuality = 0;
  for (const r of selected) {
    const hierarchyBonus =
      r.hierarchyLevel === "eliminate"
        ? 1
        : r.hierarchyLevel === "substitute"
          ? 0.9
          : r.hierarchyLevel === "engineering"
            ? 0.8
            : r.hierarchyLevel === "admin"
              ? 0.55
              : 0.3;
    const methodOk = r.methodSteps.trim().length >= 60 ? 1 : r.methodSteps.trim().length / 60;
    const residualOk = r.residualRisk.trim().length >= 20 ? 1 : 0.4;
    const regOk = r.regRefs.trim().length >= 3 ? 1 : 0.3;
    controlQuality += (hierarchyBonus + methodOk + residualOk + regOk) / 4;
  }
  if (selected.length) {
    ramsPts += (controlQuality / selected.length) * 12;
  }

  const twRams = selected.some(
    (r) =>
      r.regRefs.toLowerCase().includes("5975") ||
      r.regRefs.toLowerCase().includes("19") ||
      r.methodSteps.toLowerCase().includes("temporary works") ||
      r.methodSteps.toLowerCase().includes("permit to load"),
  );
  if (twRams || input.twRegister) {
    ramsPts += 5;
    strengths.push("Temporary Works / BS 5975 process referenced");
  } else {
    gaps.push("Temporary Works process (BS 5975 design check / permit) not evidenced in RAMS");
  }
  ramsPts = Math.min(ramsMax, Math.round(ramsPts * 10) / 10);

  // --- Justifications (20 pts) ---
  const justificationsMax = 20;
  let justPts = 0;
  const justs = input.justifications.filter((j) => j.text.trim().length > 0);
  if (justs.length >= 3) {
    justPts += 6;
  } else {
    justPts += (justs.length / 3) * 6;
    if (justs.length < 3) gaps.push("Fewer than 3 written justifications provided");
  }

  let jq = 0;
  for (const j of justs) {
    jq += scoreTextQuality(j.text, [
      "reg",
      "sfarp",
      "reasonably practicable",
      "hierarchy",
      "residual",
      "coordinate",
      "principal",
      "welfare",
      "temporary works",
      "inspection",
      "bs 5975",
      "access",
      "emergency",
    ]);
  }
  if (justs.length) justPts += (jq / justs.length) * 14;
  justPts = Math.min(justificationsMax, Math.round(justPts * 10) / 10);
  if (justPts >= 14) strengths.push("Justifications show regulatory linkage and SFARP thinking");

  // --- Sequencing (10 pts) ---
  const sequencingMax = 10;
  let seqPts = 0;
  if (input.phase1Complete || welfareOk) {
    seqPts += 4;
  } else {
    gaps.push("Site establishment (Phase 1) not confirmed before later works");
  }
  if (input.twRegister) {
    seqPts += 3;
    strengths.push("Temporary Works Register acknowledged");
  } else {
    gaps.push("Temporary Works Register not completed");
  }
  if (input.hsFileNotes.trim().length >= 40) {
    seqPts += 3;
  } else if (input.phase >= 4) {
    gaps.push("H&S File residual notes incomplete");
    seqPts += Math.min(3, input.hsFileNotes.trim().length / 40);
  }
  seqPts = Math.min(sequencingMax, Math.round(seqPts * 10) / 10);

  // --- Emergency (10 pts) ---
  const emergencyMax = 10;
  let emergPts = 0;
  const procScore = scoreTextQuality(input.emergencyProcedures, [
    "alarm",
    "evacuate",
    "assembly",
    "fire",
    "first aid",
    "route",
    "reg 30",
    "reg 31",
    "reg 32",
    "muster",
  ]);
  emergPts += procScore * 3;

  for (const eid of input.emergencyIds) {
    const def = EMERGENCIES.find((e) => e.id === eid);
    const resp = input.emergencyResponses.find((r) => r.emergencyId === eid);
    if (!def || !resp) {
      gaps.push(`No response recorded for emergency: ${def?.title ?? eid}`);
      continue;
    }
    const q = scoreTextQuality(resp.actions + " " + resp.justification, def.keywords);
    emergPts += q * 3.5;
    if (q >= 0.55) {
      strengths.push(`Sound response to: ${def.title}`);
    } else {
      gaps.push(`Weak or incomplete response to: ${def.title}`);
    }
  }
  emergPts = Math.min(emergencyMax, Math.round(emergPts * 10) / 10);

  const total = Math.round((layoutPts + ramsPts + justPts + seqPts + emergPts) * 10) / 10;
  const pass = total >= 80;

  // Reg checklist
  const regStatus = REGS.map((reg) => {
    const related = PLACEABLES.filter((p) => p.regs.includes(reg.n));
    const placed = related.some((p) => hasType(items, p.id));
    // soft mapping for regs without direct placeables
    let met = placed;
    let note = placed ? "Addressed by layout element(s)" : "No direct layout element";
    if (reg.n === 16) {
      met = true;
      note = "Part 4 applies to construction site";
    }
    if (reg.n === 21) {
      met = true;
      note = "N/A unless explosives used — default N/A";
    }
    if (reg.n === 13 || reg.n === 14) {
      met = welfareOk || hasType(items, "induction");
      note = met ? "Welfare / induction present" : "Induction/welfare gap";
    }
    if (reg.n === 30) {
      met = procScore > 0.4 || hasType(items, "assembly");
      note = met ? "Emergency procedures / assembly" : "Procedures incomplete";
    }
    if (reg.n === 24) {
      met = hasType(items, "inspection-board") || input.twRegister;
      note = met ? "Inspection regime indicated" : "No inspection board / TW register";
    }
    if (reg.n === 33) {
      met = true;
      note = "Assumed via open site / documented in CPP";
    }
    if (reg.n === 20 && input.scenario.id === "urban") {
      met = selected.some((r) => r.hazardId.includes("u") && r.included) || met;
    }
    if (!met && reg.n >= 17 && reg.n <= 35 && ![16, 21, 33].includes(reg.n)) {
      // already noted
    }
    return { n: reg.n, title: reg.title, met, note };
  });

  return {
    layout: layoutPts,
    layoutMax,
    rams: ramsPts,
    ramsMax,
    justifications: justPts,
    justificationsMax,
    sequencing: seqPts,
    sequencingMax,
    emergency: emergPts,
    emergencyMax,
    total,
    pass,
    gaps,
    strengths,
    regStatus,
  };
}

export function pickEmergencies(scenarioId: ScenarioId, seed?: number): string[] {
  // Prefer scenario-relevant + random mix
  const preferred: Record<ScenarioId, string[]> = {
    urban: ["e1", "e5", "e7", "e8", "e4", "e9"],
    highway: ["e2", "e6", "e1", "e5", "e4", "e8"],
    industrial: ["e3", "e5", "e2", "e8", "e4", "e10"],
  };
  const pool = preferred[scenarioId];
  const s = seed ?? Date.now();
  const a = pool[s % pool.length];
  const b = pool[(s + 3) % pool.length];
  if (a === b) return [a, pool[(s + 1) % pool.length]];
  return [a, b];
}
