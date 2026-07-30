export type ScenarioId = "urban" | "highway" | "industrial";
export type PhaseId = 1 | 2 | 3 | 4;

export type PlaceCategory =
  | "perimeter"
  | "access"
  | "welfare"
  | "temporary-works"
  | "logistics"
  | "services"
  | "emergency"
  | "inspection";

export interface PlaceableType {
  id: string;
  name: string;
  category: PlaceCategory;
  regs: number[];
  w: number;
  h: number;
  color: string;
  icon: string;
  phaseMin: PhaseId;
  requiredFor?: ScenarioId[] | "all";
  critical?: boolean;
  description: string;
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  subtitle: string;
  description: string;
  peakWorkforce: number;
  focusRegs: number[];
  constraints: string[];
  residualRisks: string[];
  hazards: HazardDef[];
  mapW: number;
  mapH: number;
  lockedZones: LockedZone[];
}

export interface LockedZone {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "building" | "road" | "services" | "water" | "soft-ground" | "public";
  label: string;
}

export interface HazardDef {
  id: string;
  name: string;
  regs: number[];
  suggestedControls: string[];
}

export interface EmergencyDef {
  id: string;
  title: string;
  description: string;
  regs: number[];
  expectedActions: string[];
  keywords: string[];
}

export const REGS: { n: number; title: string; short: string }[] = [
  { n: 16, title: "Application of Part 4", short: "Application" },
  { n: 17, title: "Safe places of construction work", short: "Safe access" },
  { n: 18, title: "Good order and site security", short: "Security" },
  { n: 19, title: "Stability of structures", short: "Stability / TW" },
  { n: 20, title: "Demolition or dismantling", short: "Demolition" },
  { n: 21, title: "Explosives", short: "Explosives" },
  { n: 22, title: "Excavations", short: "Excavations" },
  { n: 23, title: "Cofferdams and caissons", short: "Cofferdams" },
  { n: 24, title: "Reports of inspections", short: "Inspections" },
  { n: 25, title: "Energy distribution installations", short: "Services" },
  { n: 26, title: "Prevention of drowning", short: "Drowning" },
  { n: 27, title: "Traffic routes", short: "Traffic routes" },
  { n: 28, title: "Vehicles", short: "Vehicles" },
  { n: 29, title: "Fire, flooding or asphyxiation", short: "Fire/flood" },
  { n: 30, title: "Emergency procedures", short: "Emerg. procedures" },
  { n: 31, title: "Emergency routes and exits", short: "Emerg. routes" },
  { n: 32, title: "Fire detection and fire-fighting", short: "Fire fighting" },
  { n: 33, title: "Fresh air", short: "Fresh air" },
  { n: 34, title: "Temperature and weather protection", short: "Weather" },
  { n: 35, title: "Lighting", short: "Lighting" },
];

export const PLACEABLES: PlaceableType[] = [
  {
    id: "hoarding",
    name: "Perimeter hoarding",
    category: "perimeter",
    regs: [18],
    w: 2,
    h: 1,
    color: "#5b8fb9",
    icon: "H",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Site boundary security (Reg 18)",
  },
  {
    id: "gate",
    name: "Controlled gate",
    category: "perimeter",
    regs: [18, 17],
    w: 2,
    h: 2,
    color: "#3d9be9",
    icon: "G",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Authorised access point",
  },
  {
    id: "signage",
    name: "Site signage / rules board",
    category: "perimeter",
    regs: [18],
    w: 1,
    h: 1,
    color: "#7eb6e8",
    icon: "S",
    phaseMin: 1,
    requiredFor: "all",
    description: "Site rules and induction notices",
  },
  {
    id: "cctv",
    name: "CCTV / security post",
    category: "perimeter",
    regs: [18],
    w: 1,
    h: 1,
    color: "#3d9be9",
    icon: "C",
    phaseMin: 1,
    description: "Monitoring unauthorised access",
  },
  {
    id: "ped-route",
    name: "Pedestrian route",
    category: "access",
    regs: [17, 27],
    w: 2,
    h: 1,
    color: "#ffb020",
    icon: "P",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Segregated walkway (Reg 17)",
  },
  {
    id: "vehicle-route",
    name: "Vehicle route",
    category: "access",
    regs: [27, 28],
    w: 3,
    h: 1,
    color: "#4a90c8",
    icon: "V",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Plant / delivery route (Reg 27/28)",
  },
  {
    id: "banksman",
    name: "Banksman position",
    category: "access",
    regs: [28],
    w: 1,
    h: 1,
    color: "#ff9f1a",
    icon: "B",
    phaseMin: 3,
    description: "Vehicle marshalling point",
  },
  {
    id: "wheel-wash",
    name: "Wheel wash",
    category: "access",
    regs: [18, 28],
    w: 2,
    h: 2,
    color: "#3d9be9",
    icon: "W",
    phaseMin: 1,
    description: "Mud / good order control",
  },
  {
    id: "welfare-toilet",
    name: "Welfare toilets",
    category: "welfare",
    regs: [13],
    w: 2,
    h: 2,
    color: "#3ec6ff",
    icon: "T",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Schedule 2 toilets",
  },
  {
    id: "welfare-canteen",
    name: "Canteen / rest",
    category: "welfare",
    regs: [13],
    w: 3,
    h: 2,
    color: "#1a9fff",
    icon: "R",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Rest and eating facilities",
  },
  {
    id: "welfare-drying",
    name: "Drying / changing",
    category: "welfare",
    regs: [13],
    w: 2,
    h: 2,
    color: "#0d7fd6",
    icon: "D",
    phaseMin: 1,
    requiredFor: "all",
    description: "Drying room / changing",
  },
  {
    id: "first-aid",
    name: "First aid station",
    category: "welfare",
    regs: [13, 30],
    w: 1,
    h: 1,
    color: "#ff5a5a",
    icon: "+",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "First aid provision",
  },
  {
    id: "induction",
    name: "Induction cabin",
    category: "welfare",
    regs: [13, 14],
    w: 2,
    h: 2,
    color: "#3ec6ff",
    icon: "I",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Site induction area",
  },
  {
    id: "exc-support",
    name: "Excavation support",
    category: "temporary-works",
    regs: [19, 22],
    w: 3,
    h: 2,
    color: "#9b7cff",
    icon: "E",
    phaseMin: 2,
    requiredFor: "all",
    critical: true,
    description: "Trench box / shoring (Reg 22 + BS 5975)",
  },
  {
    id: "propping",
    name: "Structural propping",
    category: "temporary-works",
    regs: [19],
    w: 2,
    h: 2,
    color: "#8a6cff",
    icon: "Pr",
    phaseMin: 2,
    description: "Temporary propping (Reg 19)",
  },
  {
    id: "scaffold",
    name: "Scaffold / access TW",
    category: "temporary-works",
    regs: [19],
    w: 2,
    h: 3,
    color: "#7b5cff",
    icon: "Sc",
    phaseMin: 3,
    description: "Scaffold system (TG20/TG30)",
  },
  {
    id: "formwork",
    name: "Formwork / falsework",
    category: "temporary-works",
    regs: [19],
    w: 3,
    h: 2,
    color: "#6b4dff",
    icon: "F",
    phaseMin: 3,
    description: "Formwork with design check",
  },
  {
    id: "cofferdam",
    name: "Cofferdam / caisson",
    category: "temporary-works",
    regs: [23, 26],
    w: 4,
    h: 3,
    color: "#5a3de0",
    icon: "Cf",
    phaseMin: 2,
    requiredFor: ["highway"],
    description: "Cofferdam (Reg 23)",
  },
  {
    id: "compound",
    name: "Site compound",
    category: "logistics",
    regs: [18],
    w: 4,
    h: 3,
    color: "#5c7a96",
    icon: "Co",
    phaseMin: 1,
    requiredFor: "all",
    description: "Main compound / offices",
  },
  {
    id: "storage",
    name: "Material storage",
    category: "logistics",
    regs: [18, 29],
    w: 3,
    h: 2,
    color: "#4a90c8",
    icon: "St",
    phaseMin: 3,
    description: "Segregated material store",
  },
  {
    id: "plant-park",
    name: "Plant park",
    category: "logistics",
    regs: [28],
    w: 3,
    h: 2,
    color: "#3d5a73",
    icon: "Pl",
    phaseMin: 3,
    description: "Plant parking zone",
  },
  {
    id: "crane",
    name: "Tower crane base",
    category: "logistics",
    regs: [19, 28],
    w: 3,
    h: 3,
    color: "#2c4a63",
    icon: "Cr",
    phaseMin: 3,
    requiredFor: ["urban", "industrial"],
    description: "Crane with exclusion zone",
  },
  {
    id: "temp-power",
    name: "Temporary power",
    category: "services",
    regs: [25],
    w: 1,
    h: 1,
    color: "#ffb020",
    icon: "Pw",
    phaseMin: 1,
    requiredFor: "all",
    description: "Temp electrical distribution",
  },
  {
    id: "service-mark",
    name: "Services marked",
    category: "services",
    regs: [25],
    w: 2,
    h: 1,
    color: "#ff9f1a",
    icon: "Sv",
    phaseMin: 2,
    requiredFor: "all",
    critical: true,
    description: "Located / protected services",
  },
  {
    id: "lighting",
    name: "Task / site lighting",
    category: "services",
    regs: [35],
    w: 1,
    h: 1,
    color: "#ffe08a",
    icon: "L",
    phaseMin: 1,
    requiredFor: "all",
    description: "Adequate lighting (Reg 35)",
  },
  {
    id: "weather-prot",
    name: "Weather protection",
    category: "services",
    regs: [34],
    w: 2,
    h: 1,
    color: "#7eb6e8",
    icon: "Wp",
    phaseMin: 3,
    description: "Weather protection for work",
  },
  {
    id: "assembly",
    name: "Assembly point",
    category: "emergency",
    regs: [30, 31],
    w: 2,
    h: 2,
    color: "#3dd68c",
    icon: "A",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Emergency assembly (Reg 31)",
  },
  {
    id: "fire-point",
    name: "Fire point",
    category: "emergency",
    regs: [32, 29],
    w: 1,
    h: 1,
    color: "#ff5a5a",
    icon: "Fp",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Fire extinguisher / detection",
  },
  {
    id: "emerg-route",
    name: "Emergency route",
    category: "emergency",
    regs: [31],
    w: 2,
    h: 1,
    color: "#5ee89a",
    icon: "Er",
    phaseMin: 1,
    requiredFor: "all",
    critical: true,
    description: "Clear emergency egress route",
  },
  {
    id: "spill-kit",
    name: "Spill / rescue kit",
    category: "emergency",
    regs: [26, 29, 30],
    w: 1,
    h: 1,
    color: "#8ef5b0",
    icon: "Sk",
    phaseMin: 3,
    description: "Spill or water rescue equipment",
  },
  {
    id: "inspection-board",
    name: "Inspection board",
    category: "inspection",
    regs: [24],
    w: 1,
    h: 1,
    color: "#b4f03a",
    icon: "Ib",
    phaseMin: 2,
    requiredFor: "all",
    description: "Inspection records (Reg 24)",
  },
  {
    id: "permit-station",
    name: "Permit-to-work station",
    category: "inspection",
    regs: [19, 24],
    w: 1,
    h: 1,
    color: "#9adb1f",
    icon: "Pt",
    phaseMin: 2,
    description: "TW permit / PTW station",
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "urban",
    title: "Urban High-Rise Residential",
    subtitle: "City centre basement + multi-storey",
    description:
      "Constrained city-centre site with deep basement excavation, tower crane, public interface and adjacent occupied structures. You are Principal Contractor for the construction phase.",
    peakWorkforce: 85,
    focusRegs: [18, 19, 22, 27, 28],
    constraints: [
      "Two access gates only (north and east)",
      "Adjacent listed building within 3 m of west boundary",
      "Underground services corridor along south edge",
      "Public pavement and highway on north frontage",
    ],
    residualRisks: [
      "Deep excavation adjacent to existing foundations",
      "Public interface and unauthorised access",
      "Tower crane oversailing risk",
      "Soft ground pockets in basement dig",
    ],
    mapW: 36,
    mapH: 28,
    lockedZones: [
      { x: 0, y: 0, w: 36, h: 2, kind: "road", label: "Public highway" },
      { x: 0, y: 2, w: 36, h: 1, kind: "public", label: "Pavement / public interface" },
      { x: 0, y: 10, w: 4, h: 14, kind: "building", label: "Adjacent building" },
      { x: 8, y: 22, w: 20, h: 2, kind: "services", label: "Services corridor" },
      { x: 12, y: 12, w: 10, h: 8, kind: "soft-ground", label: "Basement excavation zone" },
    ],
    hazards: [
      {
        id: "u1",
        name: "Deep excavation collapse",
        regs: [19, 22, 24],
        suggestedControls: ["Designed temporary works support", "Edge protection", "Shift inspections", "Permit to dig"],
      },
      {
        id: "u2",
        name: "Struck by plant / vehicle",
        regs: [27, 28],
        suggestedControls: ["Segregated routes", "Banksman", "One-way system", "Speed limits"],
      },
      {
        id: "u3",
        name: "Public / unauthorised access",
        regs: [18],
        suggestedControls: ["Full hoarding", "Controlled gates", "CCTV", "Site rules"],
      },
      {
        id: "u4",
        name: "Adjacent structure instability",
        regs: [19],
        suggestedControls: ["Structural monitoring", "Propping design", "Surcharge control", "TWC oversight"],
      },
      {
        id: "u5",
        name: "Contact with buried services",
        regs: [25],
        suggestedControls: ["CAT & Genny", "Trial holes", "Marked services", "Permit to dig"],
      },
      {
        id: "u6",
        name: "Lifting / crane operations",
        regs: [19, 28],
        suggestedControls: ["Lift plan", "Exclusion zones", "Competent appointed person", "Weather limits"],
      },
    ],
  },
  {
    id: "highway",
    title: "Highway Bridge Widening",
    subtitle: "Live traffic + temporary works",
    description:
      "Live carriageway interface, temporary works for abutment support, excavations near traffic, plant movements and watercourse risk. Principal Contractor for infrastructure works.",
    peakWorkforce: 45,
    focusRegs: [19, 22, 23, 26, 27, 28],
    constraints: [
      "Live dual carriageway on north boundary",
      "River / watercourse on south side",
      "Limited night possession windows",
      "Narrow site compound strip only",
    ],
    residualRisks: [
      "Live traffic interface",
      "Excavation near carriageway surcharge",
      "Drowning / water ingress",
      "Temporary works under traffic loading",
    ],
    mapW: 40,
    mapH: 24,
    lockedZones: [
      { x: 0, y: 0, w: 40, h: 4, kind: "road", label: "Live dual carriageway" },
      { x: 0, y: 20, w: 40, h: 4, kind: "water", label: "River / watercourse" },
      { x: 14, y: 10, w: 12, h: 6, kind: "soft-ground", label: "Abutment excavation" },
      { x: 4, y: 8, w: 8, h: 2, kind: "services", label: "Utility diversion zone" },
    ],
    hazards: [
      {
        id: "h1",
        name: "Live traffic collision",
        regs: [27, 28],
        suggestedControls: ["TMP", "Barriers", "Temporary traffic management", "Night works lighting"],
      },
      {
        id: "h2",
        name: "Excavation near surcharge",
        regs: [19, 22],
        suggestedControls: ["Designed support", "Surcharge exclusion", "Monitoring", "TWC checks"],
      },
      {
        id: "h3",
        name: "Drowning / water ingress",
        regs: [26, 23, 29],
        suggestedControls: ["Edge protection", "Life jackets", "Rescue plan", "Pumping"],
      },
      {
        id: "h4",
        name: "Temporary works failure under load",
        regs: [19, 24],
        suggestedControls: ["BS 5975 design check", "Permit to load", "Inspection regime", "CAT 2/3 design"],
      },
      {
        id: "h5",
        name: "Utility strike during diversion",
        regs: [25],
        suggestedControls: ["Service location", "Trial holes", "Isolation", "Permit to dig"],
      },
      {
        id: "h6",
        name: "Plant interface on narrow site",
        regs: [27, 28],
        suggestedControls: ["One-way haul", "Banksman", "Exclusion zones", "Delivery booking"],
      },
    ],
  },
  {
    id: "industrial",
    title: "Large Industrial New-Build",
    subtitle: "Multi-contractor logistics + formwork",
    description:
      "Large footprint industrial facility with multi-contractor coordination, significant plant, large formwork/temporary works, energy installations and hot-works fire risk.",
    peakWorkforce: 120,
    focusRegs: [19, 25, 27, 28, 29, 32],
    constraints: [
      "Single heavy-goods access from east",
      "Overhead HV line corridor on west",
      "Multiple simultaneous trade packages",
      "Hot works in steel erection zone",
    ],
    residualRisks: [
      "Multi-contractor interface collisions",
      "Hot works fire",
      "Large formwork collapse",
      "Energy distribution / isolation",
    ],
    mapW: 42,
    mapH: 30,
    lockedZones: [
      { x: 0, y: 0, w: 3, h: 30, kind: "services", label: "HV corridor / exclusion" },
      { x: 38, y: 12, w: 4, h: 6, kind: "road", label: "HGV access" },
      { x: 12, y: 8, w: 18, h: 14, kind: "building", label: "Main building footprint" },
      { x: 8, y: 24, w: 10, h: 3, kind: "soft-ground", label: "Service yard dig" },
    ],
    hazards: [
      {
        id: "i1",
        name: "Hot works fire",
        regs: [29, 32, 30],
        suggestedControls: ["Hot works permit", "Fire watch", "Fire points", "Combustible control"],
      },
      {
        id: "i2",
        name: "Formwork / falsework collapse",
        regs: [19, 24],
        suggestedControls: ["Design check", "Permit to pour", "Inspection", "Sequential loading"],
      },
      {
        id: "i3",
        name: "Multi-contractor plant conflict",
        regs: [27, 28, 13],
        suggestedControls: ["Coordination meetings", "Shared TMP", "Banksman", "Zoning"],
      },
      {
        id: "i4",
        name: "Energy isolation failure",
        regs: [25],
        suggestedControls: ["LOTO", "Authorised persons", "Marked installations", "Permit"],
      },
      {
        id: "i5",
        name: "Work at height on steel",
        regs: [17, 19],
        suggestedControls: ["MEWPs", "Edge protection", "Rescue plan", "Competence"],
      },
      {
        id: "i6",
        name: "Material storage fire load",
        regs: [18, 29, 32],
        suggestedControls: ["Segregated storage", "Separation distances", "Fire points", "Housekeeping"],
      },
    ],
  },
];

export const EMERGENCIES: EmergencyDef[] = [
  {
    id: "e1",
    title: "Excavation partial collapse",
    description:
      "Unexpected soft ground has caused partial side-wall movement in an open excavation. Workers are clear but the face is unstable.",
    regs: [19, 22, 24],
    expectedActions: [
      "Evacuate and barrier the area",
      "Competent inspection (Reg 24)",
      "Redesign / install temporary support",
      "Update Temporary Works Register and permit",
      "No re-entry until safe",
    ],
    keywords: ["evacuate", "barrier", "inspection", "support", "temporary works", "permit", "reg 22", "reg 19", "reg 24"],
  },
  {
    id: "e2",
    title: "Vehicle / traffic conflict",
    description:
      "A delivery vehicle ignored the banksman and nearly struck a pedestrian on the haul road.",
    regs: [27, 28],
    expectedActions: [
      "Stop plant movements",
      "Revise traffic management plan",
      "Reinforce segregation and banksman positions",
      "Re-brief operatives",
      "Update layout of routes",
    ],
    keywords: ["stop", "traffic", "banksman", "segregat", "tmp", "re-brief", "reg 27", "reg 28", "one-way"],
  },
  {
    id: "e3",
    title: "Hot works / compound fire",
    description:
      "Sparks from hot works ignited stored packaging in the compound. Small fire, now extinguished by first aid fire fighting.",
    regs: [29, 30, 32],
    expectedActions: [
      "Raise alarm and evacuate if needed",
      "Use fire points",
      "Isolate energy sources",
      "Review hot works permit failure",
      "Enhance fire watch and storage controls",
    ],
    keywords: ["alarm", "evacuate", "fire", "permit", "hot work", "fire watch", "reg 32", "reg 30", "reg 29", "storage"],
  },
  {
    id: "e4",
    title: "Utility strike",
    description:
      "During excavation a previously unmarked electric cable was struck. Power isolated; no injuries.",
    regs: [25],
    expectedActions: [
      "Stop work and secure area",
      "Confirm isolation",
      "Emergency services if required",
      "Investigate CAT/scan and trial hole failures",
      "Update service records and RAMS",
    ],
    keywords: ["stop", "isolate", "service", "cat", "trial", "reg 25", "utility", "permit to dig", "investigate"],
  },
  {
    id: "e5",
    title: "Temporary works instability",
    description:
      "Monitoring indicates movement on a propped temporary support. Design load may have been exceeded by plant surcharge.",
    regs: [19],
    expectedActions: [
      "Unload / evacuate zone",
      "Stop permit to load",
      "TWC and designer assessment",
      "Additional support or redesign",
      "Confirm check category before re-load",
    ],
    keywords: ["unload", "evacuate", "twc", "permit", "redesign", "bs 5975", "reg 19", "surcharge", "inspection"],
  },
  {
    id: "e6",
    title: "Flooding of excavation",
    description:
      "Heavy rain has flooded the basement excavation. Pump capacity is insufficient; edge protection is under strain.",
    regs: [26, 29, 30],
    expectedActions: [
      "Stop work in flooded areas",
      "Increase pumping",
      "Review drowning prevention",
      "Edge protection and rescue plan",
      "Update weather monitoring in CPP",
    ],
    keywords: ["pump", "stop", "drown", "edge", "rescue", "reg 26", "weather", "flood", "reg 29", "reg 30"],
  },
  {
    id: "e7",
    title: "Perimeter breach",
    description:
      "Members of the public (including a child) entered the site through a damaged hoarding panel.",
    regs: [18],
    expectedActions: [
      "Secure the breach immediately",
      "Escort public off site",
      "Repair / upgrade hoarding",
      "Review locks, guards, CCTV",
      "Near-miss report and induction update",
    ],
    keywords: ["secure", "hoarding", "public", "cctv", "reg 18", "near-miss", "repair", "access"],
  },
  {
    id: "e8",
    title: "Crane near-miss / overload",
    description:
      "A lift approached rated capacity with wind rising. Banksman signalled emergency stop; load lowered safely.",
    regs: [19, 28],
    expectedActions: [
      "Stop further lifts",
      "Lower load safely",
      "Review exclusion zone and lift plan",
      "Competent person inspection",
      "Update weather and load limits",
    ],
    keywords: ["stop", "lift plan", "exclusion", "inspection", "wind", "loler", "reg 19", "banksman", "overload"],
  },
  {
    id: "e9",
    title: "Serious injury evacuation",
    description:
      "A worker has sustained a serious injury requiring ambulance evacuation from the workface.",
    regs: [30, 31],
    expectedActions: [
      "First aid and call emergency services",
      "Keep emergency route clear",
      "Muster at assembly point",
      "Preserve scene for investigation",
      "Review access/egress and first-aid provision",
    ],
    keywords: ["first aid", "emergency", "ambulance", "route", "assembly", "reg 30", "reg 31", "muster", "investigate"],
  },
  {
    id: "e10",
    title: "Suspected asbestos discovery",
    description:
      "During soft strip / groundworks, suspected ACM has been uncovered. Area not yet fully characterised.",
    regs: [20],
    expectedActions: [
      "Stop work and isolate area",
      "Prevent disturbance",
      "Specialist survey / analysis",
      "Update RAMS and residual risk",
      "Inform dutyholders and H&S File notes",
    ],
    keywords: ["stop", "isolate", "asbestos", "specialist", "rams", "contain", "reg 20", "disturb", "survey"],
  },
];

export const PHASES: {
  id: PhaseId;
  title: string;
  short: string;
  objective: string;
}[] = [
  {
    id: 1,
    title: "Site Establishment & Logistics",
    short: "Establishment",
    objective:
      "Place welfare (Schedule 2), perimeter security (Reg 18), safe access/egress (Reg 17), induction area, site rules and initial emergency arrangements before any ground disturbance.",
  },
  {
    id: 2,
    title: "Risk Assessments & Method Statements",
    short: "RAMS",
    objective:
      "Identify significant hazards, apply the hierarchy of controls, link controls to CDM Regulations / BS 5975, and produce proportionate method statements with justifications.",
  },
  {
    id: 3,
    title: "Construction Phase Site Layout",
    short: "Layout",
    objective:
      "Complete the 2D site plan so that Part 4 (Regs 16–35) requirements are spatially satisfied: traffic segregation, Temporary Works, emergency routes, fire points, services, lighting and good order.",
  },
  {
    id: 4,
    title: "Emergency Response & Close-out",
    short: "Emergency",
    objective:
      "Document emergency procedures, respond to two injected emergencies with layout/procedure updates and justifications, and record demobilisation / H&S File residual notes.",
  },
];

export const SESSION_MS = 4 * 60 * 60 * 1000; // 4 hours
export const DEMO_SESSION_MS = 45 * 60 * 1000; // practical demo length option

export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  perimeter: "Perimeter & security",
  access: "Access & traffic",
  welfare: "Welfare",
  "temporary-works": "Temporary works",
  logistics: "Logistics & plant",
  services: "Services & lighting",
  emergency: "Emergency",
  inspection: "Inspection & permits",
};

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id)!;
}

export function getPlaceable(id: string): PlaceableType | undefined {
  return PLACEABLES.find((p) => p.id === id);
}
