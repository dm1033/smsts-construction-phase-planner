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
  | "delete"
  | "undo"
  | "redo"
  | "site-boundary"
  | "timber-hoarding"
  | "steel-hoarding"
  | "temp-fence"
  | "ped-gate"
  | "vehicle-gate"
  | "temp-road"
  | "haul-road"
  | "one-way"
  | "two-way"
  | "delivery-route"
  | "emergency-route"
  | "ped-walkway"
  | "crossing"
  | "turning-area"
  | "wheel-wash"
  | "welfare-base"
  | "crane-base"
  | "piling-mat"
  | "working-platform"
  | "mewp-platform"
  | "scaffold-base"
  | "laydown"
  | "washout"
  | "open-excavation"
  | "trench"
  | "basement-exc"
  | "trench-box"
  | "spoil-area"
  | "exc-edge-prot"
  | "plant-exclusion"
  | "sign-entrance"
  | "sign-no-entry"
  | "sign-one-way"
  | "sign-speed"
  | "sign-ped"
  | "sign-vehicle"
  | "sign-ppe"
  | "sign-excavation"
  | "sign-overhead"
  | "sign-buried"
  | "sign-fire"
  | "sign-first-aid"
  | "sign-assembly"
  | "sign-exclusion"
  | "sign-tw-permit"
  | "line"
  | "rect"
  | "circle"
  | "text-note"
  | "dimension"
  | "measure"
  | "hatch-zone"
  | "north"
  | "scale-bar"
  | "stamp"; // place catalogue placeable

export interface CadToolDef {
  id: CadToolId;
  label: string;
  group: ToolGroupId;
  icon: string; // short glyph
  mode: "select" | "polyline" | "rect" | "point" | "dimension" | "stamp" | "action";
  layer?: CadLayerId;
  /** Maps to existing PLACEABLES typeId where relevant */
  placeableId?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  defaultDepth?: number;
  needsTwDesign?: boolean;
  zoneCategory?: ZoneCategory;
  description?: string;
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

export const CAD_TOOLS: CadToolDef[] = [
  // Select
  { id: "select", label: "Select", group: "select", icon: "↖", mode: "select" },
  { id: "multi-select", label: "Multi-Select", group: "select", icon: "▢", mode: "select" },
  { id: "move", label: "Move", group: "select", icon: "✥", mode: "select" },
  { id: "rotate", label: "Rotate", group: "select", icon: "↻", mode: "action" },
  { id: "delete", label: "Delete", group: "select", icon: "⌫", mode: "action" },
  { id: "undo", label: "Undo", group: "select", icon: "↶", mode: "action" },
  { id: "redo", label: "Redo", group: "select", icon: "↷", mode: "action" },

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
    icon: "🚨",
    mode: "polyline",
    layer: "fire",
    placeableId: "emerg-route",
    defaultWidth: 4,
  },
  {
    id: "ped-walkway",
    label: "Pedestrian Walkway",
    group: "roads",
    icon: "🚶",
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
    id: "wheel-wash",
    label: "Wheel Wash",
    group: "roads",
    icon: "💧",
    mode: "stamp",
    layer: "environmental",
    placeableId: "wheel-wash",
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
    id: "spoil-area",
    label: "Spoil Area",
    group: "excavations",
    icon: "⛰",
    mode: "rect",
    layer: "excavations",
    defaultWidth: 6,
    defaultHeight: 4,
  },
  {
    id: "exc-edge-prot",
    label: "Edge Protection",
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

  // Signs
  ...([
    ["sign-entrance", "Site Entrance", "EN"],
    ["sign-no-entry", "No Entry", "NE"],
    ["sign-one-way", "One Way", "1W"],
    ["sign-speed", "Speed Limit", "SL"],
    ["sign-ped", "Pedestrian Route", "PR"],
    ["sign-vehicle", "Vehicle Route", "VR"],
    ["sign-ppe", "PPE Required", "PPE"],
    ["sign-excavation", "Danger Excavation", "EX"],
    ["sign-overhead", "Overhead Services", "OH"],
    ["sign-buried", "Buried Services", "BS"],
    ["sign-fire", "Fire Point", "FP"],
    ["sign-first-aid", "First Aid", "FA"],
    ["sign-assembly", "Assembly Point", "AP"],
    ["sign-exclusion", "Exclusion Zone", "EZ"],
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
          : "signage",
  })),

  // Welfare stamps (use existing placeables)
  {
    id: "stamp",
    label: "Catalogue Place…",
    group: "welfare",
    icon: "＋",
    mode: "stamp",
    description: "Use object catalogue below",
  },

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
    id: "rect",
    label: "Rectangle",
    group: "draw",
    icon: "□",
    mode: "rect",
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
];

export function getCadTool(id: CadToolId): CadToolDef | undefined {
  return CAD_TOOLS.find((t) => t.id === id);
}

export const TW_DESIGN_URL = "https://www.temporaryworksconsulting.com";

export const TW_DESIGN_MESSAGE =
  "Professional Temporary Works Design Likely to Be Required. This educational tool does not complete structural design or verification.";
