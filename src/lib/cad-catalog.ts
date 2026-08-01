/** Original construction-planning CAD catalogue — not Autodesk IP. */

export type CadLayerId =
  | "base"
  | "boundary"
  | "hoarding"
  | "roads"
  | "pedestrian"
  | "welfare"
  | "storage"
  | "excavations"
  | "temporary-works"
  | "lifting"
  | "fire"
  | "environmental"
  | "dimensions"
  | "signage"
  | "annotations"
  | "hazards";

export const CAD_LAYERS: {
  id: CadLayerId;
  name: string;
  color: string;
}[] = [
  { id: "base", name: "Base Drawing", color: "#9aa8b8" },
  { id: "boundary", name: "Site Boundary", color: "#0f2744" },
  { id: "hoarding", name: "Hoardings and Fencing", color: "#5b8fb9" },
  { id: "roads", name: "Roads and Vehicles", color: "#6d737a" },
  { id: "pedestrian", name: "Pedestrian Routes", color: "#ffb020" },
  { id: "welfare", name: "Welfare", color: "#3ec6ff" },
  { id: "storage", name: "Storage", color: "#5c7a96" },
  { id: "excavations", name: "Excavations", color: "#c49a48" },
  { id: "temporary-works", name: "Temporary Works", color: "#8a6cff" },
  { id: "lifting", name: "Lifting", color: "#2c4a63" },
  { id: "fire", name: "Fire and Emergency", color: "#ff5a5a" },
  { id: "environmental", name: "Environmental Controls", color: "#3dd68c" },
  { id: "dimensions", name: "Dimensions", color: "#0f2744" },
  { id: "signage", name: "Signage", color: "#ff9f1a" },
  { id: "annotations", name: "Annotations", color: "#4a6a88" },
  { id: "hazards", name: "Hazards", color: "#e04b4b" },
];

export type ToolGroupId =
  | "select"
  | "boundaries"
  | "roads"
  | "bases"
  | "excavations"
  | "signs"
  | "welfare"
  | "plant"
  | "draw";

export type CadToolId =
  | "select"
  | "multi-select"
  | "move"
  | "rotate"
  | "copy"
  | "delete"
  | "undo"
  | "redo"
  | "lock-object"
  | "unlock-object"
  | "site-boundary"
  | "timber-hoarding"
  | "steel-hoarding"
  | "temp-fence"
  | "heras-fence"
  | "solid-screening"
  | "public-barrier"
  | "security-barrier"
  | "edge-protection"
  | "ped-gate"
  | "vehicle-gate"
  | "gate-swing"
  | "temp-road"
  | "haul-road"
  | "one-way"
  | "two-way"
  | "delivery-route"
  | "emergency-route"
  | "ped-walkway"
  | "crossing"
  | "turning-area"
  | "reversing-area"
  | "waiting-area"
  | "vehicle-parking"
  | "plant-parking"
  | "wheel-wash"
  | "road-closure"
  | "welfare-base"
  | "office-base"
  | "storage-base"
  | "crane-base"
  | "outrigger-area"
  | "piling-mat"
  | "working-platform"
  | "mewp-platform"
  | "plant-platform"
  | "generator-base"
  | "fuel-base"
  | "scaffold-base"
  | "laydown"
  | "washout"
  | "open-excavation"
  | "trench"
  | "foundation-exc"
  | "basement-exc"
  | "trench-box"
  | "sheet-frame"
  | "dewatering"
  | "sump"
  | "spoil-area"
  | "exc-edge-prot"
  | "plant-exclusion"
  | "access-ladder"
  | "sign-entrance"
  | "sign-exit"
  | "sign-no-entry"
  | "sign-one-way"
  | "sign-speed"
  | "sign-stop"
  | "sign-ped"
  | "sign-vehicle"
  | "sign-banksman"
  | "sign-ppe"
  | "sign-hardhat"
  | "sign-excavation"
  | "sign-overhead"
  | "sign-buried"
  | "sign-fire"
  | "sign-first-aid"
  | "sign-assembly"
  | "sign-exclusion"
  | "sign-confined"
  | "sign-tw-permit"
  | "stamp-office"
  | "stamp-canteen"
  | "stamp-toilets"
  | "stamp-drying"
  | "stamp-first-aid"
  | "stamp-induction"
  | "stamp-security"
  | "stamp-storage"
  | "stamp-fuel"
  | "stamp-waste"
  | "stamp-assembly"
  | "stamp-fire"
  | "plant-mobile-crane"
  | "plant-tower-crane"
  | "plant-excavator"
  | "plant-mewp"
  | "plant-telehandler"
  | "plant-dumper"
  | "plant-scaffold"
  | "plant-propping"
  | "plant-formwork"
  | "plant-loading-bay"
  | "line"
  | "polyline"
  | "rect"
  | "circle"
  | "arrow"
  | "text-note"
  | "hazard-marker"
  | "revision-cloud"
  | "dimension"
  | "measure"
  | "hatch-zone"
  | "north"
  | "scale-bar"
  | "stamp";

export interface CadToolDef {
  id: CadToolId;
  label: string;
  group: ToolGroupId;
  icon: string;
  mode: "select" | "polyline" | "rect" | "point" | "dimension" | "stamp" | "action";
  layer?: CadLayerId;
  placeableId?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  defaultDepth?: number;
  needsTwDesign?: boolean;
  zoneCategory?: ZoneCategory;
  description?: string;
  isFuel?: boolean;
  isIgnition?: boolean;
}

export type ZoneCategory =
  | "pedestrian"
  | "vehicle"
  | "restricted"
  | "exclusion"
  | "lifting"
  | "excavation"
  | "storage"
  | "welfare"
  | "temporary-works"
  | "environmental"
  | "fire-route"
  | "emergency-access"
  | "public-interface"
  | "no-go";

export const ZONE_STYLES: Record<
  ZoneCategory,
  { label: string; fill: string; hatch: string; pattern: string }
> = {
  pedestrian: {
    label: "Pedestrian area",
    fill: "rgba(255,176,32,0.28)",
    hatch: "///",
    pattern: "diagonal",
  },
  vehicle: {
    label: "Vehicle area",
    fill: "rgba(109,115,122,0.3)",
    hatch: "===",
    pattern: "horizontal",
  },
  restricted: {
    label: "Restricted area",
    fill: "rgba(224,75,75,0.25)",
    hatch: "XXX",
    pattern: "cross",
  },
  exclusion: {
    label: "Exclusion zone",
    fill: "rgba(224,75,75,0.35)",
    hatch: "###",
    pattern: "cross",
  },
  lifting: {
    label: "Lifting zone",
    fill: "rgba(44,74,99,0.28)",
    hatch: "ooo",
    pattern: "dots",
  },
  excavation: {
    label: "Excavation zone",
    fill: "rgba(196,154,72,0.35)",
    hatch: "\\\\\\",
    pattern: "diagonal",
  },
  storage: {
    label: "Storage area",
    fill: "rgba(92,122,150,0.3)",
    hatch: "|||",
    pattern: "vertical",
  },
  welfare: {
    label: "Welfare area",
    fill: "rgba(62,198,255,0.28)",
    hatch: "...",
    pattern: "dots",
  },
  "temporary-works": {
    label: "Temporary works area",
    fill: "rgba(138,108,255,0.28)",
    hatch: "TW",
    pattern: "cross",
  },
  environmental: {
    label: "Environmental protection",
    fill: "rgba(61,214,140,0.28)",
    hatch: "~~~",
    pattern: "horizontal",
  },
  "fire-route": {
    label: "Fire route",
    fill: "rgba(255,90,90,0.22)",
    hatch: ">>>",
    pattern: "diagonal",
  },
  "emergency-access": {
    label: "Emergency access",
    fill: "rgba(255,90,90,0.18)",
    hatch: "EA",
    pattern: "horizontal",
  },
  "public-interface": {
    label: "Public interface",
    fill: "rgba(240,160,160,0.3)",
    hatch: "PUB",
    pattern: "cross",
  },
  "no-go": {
    label: "No-go zone",
    fill: "rgba(15,39,68,0.35)",
    hatch: "NO",
    pattern: "cross",
  },
};

export const TOOL_GROUPS: { id: ToolGroupId; label: string }[] = [
  { id: "select", label: "Select and Edit" },
  { id: "boundaries", label: "Boundaries and Hoardings" },
  { id: "roads", label: "Roads and Routes" },
  { id: "bases", label: "Bases and Platforms" },
  { id: "excavations", label: "Excavations" },
  { id: "signs", label: "Traffic and Safety Signs" },
  { id: "welfare", label: "Welfare and Facilities" },
  { id: "plant", label: "Plant, Lifting and TW" },
  { id: "draw", label: "Drawing and Annotation" },
];

function stamp(
  id: CadToolId,
  label: string,
  group: ToolGroupId,
  icon: string,
  layer: CadLayerId,
  placeableId?: string,
  extra?: Partial<CadToolDef>,
): CadToolDef {
  return {
    id,
    label,
    group,
    icon,
    mode: "stamp",
    layer,
    placeableId,
    ...extra,
  };
}

export const CAD_TOOLS: CadToolDef[] = [
  // Select
  { id: "select", label: "Select", group: "select", icon: "↖", mode: "select" },
  { id: "multi-select", label: "Multi-Select", group: "select", icon: "▢", mode: "select" },
  { id: "move", label: "Move", group: "select", icon: "✥", mode: "select" },
  { id: "rotate", label: "Rotate", group: "select", icon: "↻", mode: "action" },
  { id: "copy", label: "Copy", group: "select", icon: "⧉", mode: "action" },
  { id: "delete", label: "Delete", group: "select", icon: "⌫", mode: "action" },
  { id: "undo", label: "Undo", group: "select", icon: "↶", mode: "action" },
  { id: "redo", label: "Redo", group: "select", icon: "↷", mode: "action" },
  { id: "lock-object", label: "Lock", group: "select", icon: "🔒", mode: "action" },
  { id: "unlock-object", label: "Unlock", group: "select", icon: "🔓", mode: "action" },

  // Boundaries
  {
    id: "site-boundary",
    label: "Site Boundary",
    group: "boundaries",
    icon: "▭",
    mode: "polyline",
    layer: "boundary",
    description: "Draw closed or open site boundary",
  },
  {
    id: "timber-hoarding",
    label: "Timber Hoarding",
    group: "boundaries",
    icon: "▬",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
    description: "Height, material, public side",
  },
  {
    id: "steel-hoarding",
    label: "Steel Hoarding",
    group: "boundaries",
    icon: "━",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "temp-fence",
    label: "Temporary Fencing",
    group: "boundaries",
    icon: "┼",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "heras-fence",
    label: "Heras-Type Fence",
    group: "boundaries",
    icon: "╫",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "solid-screening",
    label: "Solid Screening",
    group: "boundaries",
    icon: "█",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "public-barrier",
    label: "Public Protection",
    group: "boundaries",
    icon: "▌",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "security-barrier",
    label: "Security Barrier",
    group: "boundaries",
    icon: "▮",
    mode: "polyline",
    layer: "hoarding",
    placeableId: "hoarding",
  },
  {
    id: "edge-protection",
    label: "Edge Protection",
    group: "boundaries",
    icon: "╤",
    mode: "polyline",
    layer: "hazards",
  },
  {
    id: "ped-gate",
    label: "Pedestrian Gate",
    group: "boundaries",
    icon: "⊓",
    mode: "stamp",
    layer: "hoarding",
    placeableId: "gate",
  },
  {
    id: "vehicle-gate",
    label: "Vehicle Gate",
    group: "boundaries",
    icon: "⌂",
    mode: "stamp",
    layer: "hoarding",
    placeableId: "gate",
  },
  {
    id: "gate-swing",
    label: "Gate Swing Zone",
    group: "boundaries",
    icon: "◔",
    mode: "rect",
    layer: "hoarding",
    zoneCategory: "restricted",
    defaultWidth: 4,
    defaultHeight: 4,
  },

  // Roads
  {
    id: "temp-road",
    label: "Temporary Road",
    group: "roads",
    icon: "═",
    mode: "polyline",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 4,
  },
  {
    id: "haul-road",
    label: "Haul Road",
    group: "roads",
    icon: "≡",
    mode: "polyline",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 5,
  },
  {
    id: "one-way",
    label: "One-Way Route",
    group: "roads",
    icon: "→",
    mode: "polyline",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 3.5,
  },
  {
    id: "two-way",
    label: "Two-Way Route",
    group: "roads",
    icon: "↔",
    mode: "polyline",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 6,
  },
  {
    id: "delivery-route",
    label: "Delivery Route",
    group: "roads",
    icon: "⇢",
    mode: "polyline",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 4,
  },
  {
    id: "emergency-route",
    label: "Emergency Access",
    group: "roads",
    icon: "E",
    mode: "polyline",
    layer: "fire",
    placeableId: "emerg-route",
    defaultWidth: 4,
  },
  {
    id: "ped-walkway",
    label: "Pedestrian Walkway",
    group: "roads",
    icon: "P",
    mode: "polyline",
    layer: "pedestrian",
    placeableId: "ped-route",
    defaultWidth: 1.5,
  },
  {
    id: "crossing",
    label: "Crossing Point",
    group: "roads",
    icon: "✕",
    mode: "stamp",
    layer: "pedestrian",
    placeableId: "ped-route",
  },
  {
    id: "turning-area",
    label: "Turning Area",
    group: "roads",
    icon: "↻",
    mode: "rect",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 8,
    defaultHeight: 8,
  },
  {
    id: "reversing-area",
    label: "Reversing Area",
    group: "roads",
    icon: "↺",
    mode: "rect",
    layer: "roads",
    placeableId: "vehicle-route",
    defaultWidth: 6,
    defaultHeight: 6,
  },
  {
    id: "waiting-area",
    label: "Waiting Area",
    group: "roads",
    icon: "▭",
    mode: "rect",
    layer: "roads",
    defaultWidth: 6,
    defaultHeight: 4,
  },
  {
    id: "vehicle-parking",
    label: "Vehicle Parking",
    group: "roads",
    icon: "P",
    mode: "rect",
    layer: "roads",
    defaultWidth: 8,
    defaultHeight: 4,
  },
  {
    id: "plant-parking",
    label: "Plant Parking",
    group: "roads",
    icon: "PP",
    mode: "rect",
    layer: "roads",
    placeableId: "plant-park",
    defaultWidth: 8,
    defaultHeight: 6,
  },
  {
    id: "wheel-wash",
    label: "Wheel Wash",
    group: "roads",
    icon: "W",
    mode: "stamp",
    layer: "environmental",
    placeableId: "wheel-wash",
  },
  {
    id: "road-closure",
    label: "Road Closure",
    group: "roads",
    icon: "⛔",
    mode: "rect",
    layer: "roads",
    zoneCategory: "no-go",
    defaultWidth: 4,
    defaultHeight: 2,
  },

  // Bases
  {
    id: "welfare-base",
    label: "Welfare Unit Base",
    group: "bases",
    icon: "▦",
    mode: "rect",
    layer: "welfare",
    defaultWidth: 6,
    defaultHeight: 3,
    defaultDepth: 0.15,
  },
  {
    id: "office-base",
    label: "Site Office Base",
    group: "bases",
    icon: "▣",
    mode: "rect",
    layer: "welfare",
    defaultWidth: 6,
    defaultHeight: 3,
    defaultDepth: 0.15,
  },
  {
    id: "storage-base",
    label: "Storage Base",
    group: "bases",
    icon: "▤",
    mode: "rect",
    layer: "storage",
    placeableId: "storage",
    defaultWidth: 6,
    defaultHeight: 4,
    defaultDepth: 0.15,
  },
  {
    id: "crane-base",
    label: "Crane Base",
    group: "bases",
    icon: "⬡",
    mode: "rect",
    layer: "lifting",
    placeableId: "crane",
    defaultWidth: 6,
    defaultHeight: 6,
    defaultDepth: 0.4,
    needsTwDesign: true,
  },
  {
    id: "outrigger-area",
    label: "Outrigger Area",
    group: "bases",
    icon: "◇",
    mode: "rect",
    layer: "lifting",
    defaultWidth: 8,
    defaultHeight: 8,
    needsTwDesign: true,
  },
  {
    id: "piling-mat",
    label: "Piling Mat",
    group: "bases",
    icon: "▣",
    mode: "rect",
    layer: "temporary-works",
    defaultWidth: 12,
    defaultHeight: 10,
    defaultDepth: 0.45,
    needsTwDesign: true,
  },
  {
    id: "working-platform",
    label: "Working Platform",
    group: "bases",
    icon: "▤",
    mode: "rect",
    layer: "temporary-works",
    defaultWidth: 8,
    defaultHeight: 6,
    defaultDepth: 0.3,
    needsTwDesign: true,
  },
  {
    id: "mewp-platform",
    label: "MEWP Platform",
    group: "bases",
    icon: "▥",
    mode: "rect",
    layer: "temporary-works",
    defaultWidth: 4,
    defaultHeight: 4,
    defaultDepth: 0.2,
    needsTwDesign: true,
  },
  {
    id: "plant-platform",
    label: "Plant Platform",
    group: "bases",
    icon: "▦",
    mode: "rect",
    layer: "temporary-works",
    defaultWidth: 6,
    defaultHeight: 6,
    defaultDepth: 0.3,
    needsTwDesign: true,
  },
  {
    id: "generator-base",
    label: "Generator Base",
    group: "bases",
    icon: "⚡",
    mode: "rect",
    layer: "storage",
    defaultWidth: 3,
    defaultHeight: 2,
    isIgnition: true,
  },
  {
    id: "fuel-base",
    label: "Fuel Store Base",
    group: "bases",
    icon: "⛽",
    mode: "rect",
    layer: "storage",
    defaultWidth: 3,
    defaultHeight: 3,
    isFuel: true,
  },
  {
    id: "scaffold-base",
    label: "Scaffold Base",
    group: "bases",
    icon: "⬚",
    mode: "rect",
    layer: "temporary-works",
    placeableId: "scaffold",
    defaultWidth: 8,
    defaultHeight: 2,
    needsTwDesign: true,
  },
  {
    id: "laydown",
    label: "Material Laydown",
    group: "bases",
    icon: "▥",
    mode: "rect",
    layer: "storage",
    placeableId: "storage",
    defaultWidth: 8,
    defaultHeight: 6,
  },
  {
    id: "washout",
    label: "Concrete Washout",
    group: "bases",
    icon: "◌",
    mode: "rect",
    layer: "environmental",
    defaultWidth: 3,
    defaultHeight: 3,
  },

  // Excavations
  {
    id: "open-excavation",
    label: "Open Excavation",
    group: "excavations",
    icon: "▽",
    mode: "rect",
    layer: "excavations",
    placeableId: "exc-support",
    defaultWidth: 8,
    defaultHeight: 6,
    defaultDepth: 2.5,
  },
  {
    id: "trench",
    label: "Trench",
    group: "excavations",
    icon: "▭",
    mode: "rect",
    layer: "excavations",
    placeableId: "exc-support",
    defaultWidth: 12,
    defaultHeight: 1.2,
    defaultDepth: 1.8,
  },
  {
    id: "foundation-exc",
    label: "Foundation Excavation",
    group: "excavations",
    icon: "▾",
    mode: "rect",
    layer: "excavations",
    placeableId: "exc-support",
    defaultWidth: 10,
    defaultHeight: 4,
    defaultDepth: 2,
  },
  {
    id: "basement-exc",
    label: "Basement Excavation",
    group: "excavations",
    icon: "▼",
    mode: "rect",
    layer: "excavations",
    placeableId: "exc-support",
    defaultWidth: 14,
    defaultHeight: 10,
    defaultDepth: 4,
    needsTwDesign: true,
  },
  {
    id: "trench-box",
    label: "Trench Box",
    group: "excavations",
    icon: "▣",
    mode: "rect",
    layer: "temporary-works",
    placeableId: "exc-support",
    defaultWidth: 4,
    defaultHeight: 1.5,
    defaultDepth: 2,
    needsTwDesign: true,
  },
  {
    id: "sheet-frame",
    label: "Sheet-and-Frame",
    group: "excavations",
    icon: "╫",
    mode: "rect",
    layer: "temporary-works",
    placeableId: "exc-support",
    defaultWidth: 6,
    defaultHeight: 2,
    defaultDepth: 3,
    needsTwDesign: true,
  },
  {
    id: "dewatering",
    label: "Dewatering Point",
    group: "excavations",
    icon: "💧",
    mode: "stamp",
    layer: "excavations",
  },
  {
    id: "sump",
    label: "Sump",
    group: "excavations",
    icon: "○",
    mode: "rect",
    layer: "excavations",
    defaultWidth: 2,
    defaultHeight: 2,
    defaultDepth: 1.5,
  },
  {
    id: "spoil-area",
    label: "Spoil Area",
    group: "excavations",
    icon: "M",
    mode: "rect",
    layer: "excavations",
    defaultWidth: 6,
    defaultHeight: 4,
  },
  {
    id: "exc-edge-prot",
    label: "Exc. Edge Protection",
    group: "excavations",
    icon: "╤",
    mode: "polyline",
    layer: "hazards",
  },
  {
    id: "plant-exclusion",
    label: "Plant Exclusion Zone",
    group: "excavations",
    icon: "⊘",
    mode: "rect",
    layer: "hazards",
    zoneCategory: "exclusion",
    defaultWidth: 6,
    defaultHeight: 6,
  },
  {
    id: "access-ladder",
    label: "Access Ladder",
    group: "excavations",
    icon: "H",
    mode: "stamp",
    layer: "excavations",
  },

  // Signs
  ...([
    ["sign-entrance", "Site Entrance", "EN"],
    ["sign-exit", "Site Exit", "EX"],
    ["sign-no-entry", "No Entry", "NE"],
    ["sign-one-way", "One Way", "1W"],
    ["sign-speed", "Speed Limit", "SL"],
    ["sign-stop", "Stop", "ST"],
    ["sign-ped", "Pedestrian Route", "PR"],
    ["sign-vehicle", "Vehicle Route", "VR"],
    ["sign-banksman", "Banksman Required", "BK"],
    ["sign-ppe", "PPE Required", "PPE"],
    ["sign-hardhat", "Hard Hat Area", "HH"],
    ["sign-excavation", "Danger Excavation", "DX"],
    ["sign-overhead", "Overhead Services", "OH"],
    ["sign-buried", "Buried Services", "BS"],
    ["sign-fire", "Fire Point", "FP"],
    ["sign-first-aid", "First Aid", "FA"],
    ["sign-assembly", "Assembly Point", "AP"],
    ["sign-exclusion", "Exclusion Zone", "EZ"],
    ["sign-confined", "Confined Space", "CS"],
    ["sign-tw-permit", "TW Permit Required", "TW"],
  ] as const).map(([id, label, icon]) => ({
    id: id as CadToolId,
    label,
    group: "signs" as ToolGroupId,
    icon,
    mode: "stamp" as const,
    layer: "signage" as CadLayerId,
    placeableId: id.includes("fire")
      ? "fire-point"
      : id.includes("assembly")
        ? "assembly"
        : id.includes("first")
          ? "first-aid"
          : id.includes("banksman")
            ? "banksman"
            : "signage",
  })),

  // Welfare stamps
  stamp("stamp-office", "Site Office", "welfare", "SO", "welfare", "induction"),
  stamp("stamp-canteen", "Canteen", "welfare", "CN", "welfare", "welfare-canteen"),
  stamp("stamp-toilets", "Toilets", "welfare", "WC", "welfare", "welfare-toilet"),
  stamp("stamp-drying", "Drying Room", "welfare", "DR", "welfare", "welfare-drying"),
  stamp("stamp-first-aid", "First Aid Room", "welfare", "FA", "welfare", "first-aid"),
  stamp("stamp-induction", "Induction Room", "welfare", "IN", "welfare", "induction"),
  stamp("stamp-security", "Security Cabin", "welfare", "SC", "welfare", "cctv"),
  stamp("stamp-storage", "Storage Container", "welfare", "ST", "storage", "storage"),
  stamp("stamp-fuel", "Fuel Store", "welfare", "FS", "storage", "compound", {
    isFuel: true,
  }),
  stamp("stamp-waste", "Waste Skip", "welfare", "WS", "environmental", "storage"),
  stamp("stamp-assembly", "Assembly Point", "welfare", "AP", "fire", "assembly"),
  stamp("stamp-fire", "Fire Point", "welfare", "FP", "fire", "fire-point"),

  // Plant / lifting / TW
  stamp("plant-mobile-crane", "Mobile Crane", "plant", "MC", "lifting", "crane", {
    needsTwDesign: true,
  }),
  stamp("plant-tower-crane", "Tower Crane", "plant", "TC", "lifting", "crane", {
    needsTwDesign: true,
  }),
  stamp("plant-excavator", "Excavator", "plant", "EX", "roads", "plant-park"),
  stamp("plant-mewp", "MEWP", "plant", "MW", "lifting", "plant-park", {
    needsTwDesign: true,
  }),
  stamp("plant-telehandler", "Telehandler", "plant", "TH", "roads", "plant-park"),
  stamp("plant-dumper", "Dumper", "plant", "DP", "roads", "plant-park"),
  stamp("plant-scaffold", "Scaffold", "plant", "SC", "temporary-works", "scaffold", {
    needsTwDesign: true,
  }),
  stamp("plant-propping", "Temporary Propping", "plant", "PR", "temporary-works", "propping", {
    needsTwDesign: true,
  }),
  stamp("plant-formwork", "Formwork", "plant", "FW", "temporary-works", "formwork", {
    needsTwDesign: true,
  }),
  stamp("plant-loading-bay", "Loading Bay", "plant", "LB", "roads", "storage"),

  // Draw
  {
    id: "line",
    label: "Line",
    group: "draw",
    icon: "/",
    mode: "polyline",
    layer: "annotations",
  },
  {
    id: "polyline",
    label: "Polyline",
    group: "draw",
    icon: "≈",
    mode: "polyline",
    layer: "annotations",
  },
  {
    id: "rect",
    label: "Rectangle",
    group: "draw",
    icon: "□",
    mode: "rect",
    layer: "annotations",
  },
  {
    id: "circle",
    label: "Circle Zone",
    group: "draw",
    icon: "○",
    mode: "rect",
    layer: "annotations",
    zoneCategory: "restricted",
  },
  {
    id: "arrow",
    label: "Arrow",
    group: "draw",
    icon: "→",
    mode: "polyline",
    layer: "annotations",
  },
  {
    id: "hatch-zone",
    label: "Fill / Hatch Zone",
    group: "draw",
    icon: "▨",
    mode: "rect",
    layer: "hazards",
    zoneCategory: "restricted",
  },
  {
    id: "dimension",
    label: "Dimension",
    group: "draw",
    icon: "↔",
    mode: "dimension",
    layer: "dimensions",
  },
  {
    id: "measure",
    label: "Measure",
    group: "draw",
    icon: "┊",
    mode: "dimension",
    layer: "dimensions",
  },
  {
    id: "text-note",
    label: "Text Note",
    group: "draw",
    icon: "T",
    mode: "point",
    layer: "annotations",
  },
  {
    id: "hazard-marker",
    label: "Hazard Marker",
    group: "draw",
    icon: "!",
    mode: "point",
    layer: "hazards",
  },
  {
    id: "revision-cloud",
    label: "Revision Cloud",
    group: "draw",
    icon: "~",
    mode: "rect",
    layer: "annotations",
  },
  {
    id: "stamp",
    label: "Catalogue Place…",
    group: "draw",
    icon: "＋",
    mode: "stamp",
    description: "Use object catalogue",
  },
];

export function getCadTool(id: CadToolId | string | undefined): CadToolDef | undefined {
  if (!id) return undefined;
  return CAD_TOOLS.find((t) => t.id === id);
}

export const TW_DESIGN_URL = "https://www.temporaryworksconsulting.com";
export const TW_DESIGN_MESSAGE =
  "Professional temporary works design or verification may be required. This educational planner does not complete structural design.";

export const CAD_SHORTCUTS = [
  { key: "V", action: "Select tool" },
  { key: "M", action: "Move tool" },
  { key: "D", action: "Dimension" },
  { key: "Z", action: "Hatch / fill zone" },
  { key: "R", action: "Rotate selected" },
  { key: "Del / Backspace", action: "Delete selected" },
  { key: "Ctrl/Cmd+Z", action: "Undo" },
  { key: "Ctrl/Cmd+Y", action: "Redo" },
  { key: "Ctrl/Cmd+D", action: "Duplicate" },
  { key: "Esc", action: "Cancel draft / select" },
  { key: "Enter", action: "Finish polyline" },
  { key: "G", action: "Toggle grid" },
  { key: "S", action: "Toggle snap" },
  { key: "?", action: "Help" },
];
