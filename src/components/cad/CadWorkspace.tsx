import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CAD_LAYERS,
  CAD_TOOLS,
  TOOL_GROUPS,
  TW_DESIGN_URL,
  ZONE_STYLES,
  getCadTool,
  type CadToolId,
  type ZoneCategory,
} from "@/lib/cad-catalog";
import {
  CATEGORY_LABELS,
  PLACEABLES,
  getPlaceable,
  type PlaceCategory,
  type Scenario,
} from "@/lib/cdm-data";
import { sitePlanCompleteness } from "@/lib/outcomes";
import { useGameStore, type PlacedItem } from "@/store/game-store";
import { Badge, Button, Input, Label, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  Download,
  Grid3x3,
  HelpCircle,
  Magnet,
  Redo2,
  Save,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Copy,
  MousePointer2,
  ExternalLink,
  AlertTriangle,
  Layers,
} from "lucide-react";

const BASE_CELL = 22;
const BLOCKED = new Set(["building", "road", "public", "water"]);

function shade(hex: string, amt: number) {
  const n = hex.replace("#", "");
  const full = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
  const num = parseInt(full, 16);
  let r = (num >> 16) + amt;
  let g = ((num >> 8) & 0xff) + amt;
  let b = (num & 0xff) + amt;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function polyLength(pts: { x: number; y: number }[]) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return L;
}

export function CadWorkspace({
  scenario,
  compact,
}: {
  scenario: Scenario;
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const items = useGameStore((s) => s.items);
  const phase = useGameStore((s) => s.phase);
  const activeTool = useGameStore((s) => s.activeTool);
  const setActiveTool = useGameStore((s) => s.setActiveTool);
  const stampPlaceableId = useGameStore((s) => s.stampPlaceableId);
  const setStampPlaceable = useGameStore((s) => s.setStampPlaceable);
  const selectedItemIds = useGameStore((s) => s.selectedItemIds);
  const setSelectedItemIds = useGameStore((s) => s.setSelectedItemIds);
  const addCadItem = useGameStore((s) => s.addCadItem);
  const placeItem = useGameStore((s) => s.placeItem);
  const moveItem = useGameStore((s) => s.moveItem);
  const removeSelected = useGameStore((s) => s.removeSelected);
  const rotateItem = useGameStore((s) => s.rotateItem);
  const updateItem = useGameStore((s) => s.updateItem);
  const pushHistory = useGameStore((s) => s.pushHistory);
  const undo = useGameStore((s) => s.undo);
  const redo = useGameStore((s) => s.redo);
  const gridOn = useGameStore((s) => s.gridOn);
  const snapOn = useGameStore((s) => s.snapOn);
  const setGridOn = useGameStore((s) => s.setGridOn);
  const setSnapOn = useGameStore((s) => s.setSnapOn);
  const units = useGameStore((s) => s.units);
  const setUnits = useGameStore((s) => s.setUnits);
  const layers = useGameStore((s) => s.layers);
  const setLayerVisible = useGameStore((s) => s.setLayerVisible);
  const outcomes = useGameStore((s) => s.outcomes);
  const saveStatus = useGameStore((s) => s.saveStatus);
  const submit = useGameStore((s) => s.submit);
  const scenarioId = useGameStore((s) => s.scenarioId);
  const duplicateSelected = useGameStore((s) => s.duplicateSelected);
  const setToast = useGameStore((s) => s.setToast);
  const refreshOutcomes = useGameStore((s) => s.refreshOutcomes);

  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [draftPts, setDraftPts] = useState<{ x: number; y: number }[]>([]);
  const [rectStart, setRectStart] = useState<{ x: number; y: number } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    select: true,
    boundaries: true,
    roads: true,
    bases: false,
    excavations: false,
    signs: false,
    welfare: true,
    plant: false,
    draw: true,
  });
  const [propTab, setPropTab] = useState<
    "properties" | "safety" | "evidence" | "outcome" | "comments"
  >("properties");
  const [zoneCat, setZoneCat] = useState<ZoneCategory>("restricted");
  const [catalogueCat, setCatalogueCat] = useState<PlaceCategory | "all">("all");
  const [mobileTab, setMobileTab] = useState<"tools" | "plan" | "props">("plan");

  const CELL = BASE_CELL * scale;
  const W = scenario.mapW;
  const H = scenario.mapH;
  const cssW = W * CELL;
  const cssH = H * CELL;

  const toolDef = getCadTool(activeTool);
  const selectedItem = items.find((i) => i.id === selectedItemIds[0]) ?? null;

  const snap = useCallback(
    (x: number, y: number) => {
      if (!snapOn) return { x, y };
      return { x: Math.round(x), y: Math.round(y) };
    },
    [snapOn],
  );

  const overlapsBlocked = useCallback(
    (x: number, y: number, w: number, h: number) => {
      for (const z of scenario.lockedZones) {
        if (!BLOCKED.has(z.kind)) continue;
        if (x < z.x + z.w && x + w > z.x && y < z.y + z.h && y + h > z.y) {
          return z.label;
        }
      }
      return null;
    },
    [scenario.lockedZones],
  );

  const visibleItems = useMemo(
    () =>
      items.filter((i) => {
        const layer = i.layer ?? "annotations";
        return layers[layer]?.visible !== false;
      }),
    [items, layers],
  );

  const completeness = sitePlanCompleteness(items);
  const criticalCount = outcomes.filter((o) => o.severity === "critical").length;
  const warnCount = outcomes.filter((o) =>
    ["unsafe", "poor", "critical"].includes(o.severity),
  ).length;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // grass
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#9ae07f" : "#86d46c";
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
    if (gridOn) {
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL + 0.5, 0);
        ctx.lineTo(x * CELL + 0.5, cssH);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL + 0.5);
        ctx.lineTo(cssW, y * CELL + 0.5);
        ctx.stroke();
      }
    }

    // locked zones
    for (const z of scenario.lockedZones) {
      const colors: Record<string, [string, string]> = {
        building: ["#b8c4d4", "#8a9aaf"],
        road: ["#9aa3ad", "#7a838d"],
        services: ["#ffd56a", "#ffb347"],
        water: ["#5ed4ff", "#2eb0e8"],
        "soft-ground": ["#e0b86a", "#c49a48"],
        public: ["#ffb0b0", "#f08080"],
      };
      const [c0, c1] = colors[z.kind] ?? ["#ccc", "#999"];
      const g = ctx.createLinearGradient(
        z.x * CELL,
        z.y * CELL,
        z.x * CELL,
        (z.y + z.h) * CELL,
      );
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      ctx.fillStyle = g;
      ctx.fillRect(z.x * CELL, z.y * CELL, z.w * CELL, z.h * CELL);
      if (z.kind === "road") {
        ctx.strokeStyle = "rgba(255,255,180,0.6)";
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 1.5;
        const midY = (z.y + z.h / 2) * CELL;
        ctx.beginPath();
        ctx.moveTo(z.x * CELL + 4, midY);
        ctx.lineTo((z.x + z.w) * CELL - 4, midY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = `600 ${Math.max(9, 10 * scale)}px system-ui`;
      const tw = ctx.measureText(z.label).width;
      roundRect(ctx, z.x * CELL + 3, z.y * CELL + 3, tw + 8, 14, 3);
      ctx.fill();
      ctx.fillStyle = "#0f2744";
      ctx.fillText(z.label, z.x * CELL + 7, z.y * CELL + 13);
    }

    // draft polyline
    if (draftPts.length) {
      ctx.strokeStyle = "#1d8f6a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      draftPts.forEach((p, i) => {
        const px = p.x * CELL + CELL / 2;
        const py = p.y * CELL + CELL / 2;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (hover) ctx.lineTo(hover.x * CELL + CELL / 2, hover.y * CELL + CELL / 2);
      ctx.stroke();
      draftPts.forEach((p) => {
        ctx.fillStyle = "#1d8f6a";
        ctx.beginPath();
        ctx.arc(p.x * CELL + CELL / 2, p.y * CELL + CELL / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // draft rect
    if (rectStart && hover) {
      const x0 = Math.min(rectStart.x, hover.x);
      const y0 = Math.min(rectStart.y, hover.y);
      const rw = Math.abs(hover.x - rectStart.x) + 1;
      const rh = Math.abs(hover.y - rectStart.y) + 1;
      ctx.fillStyle = "rgba(29,143,106,0.2)";
      ctx.strokeStyle = "#1d8f6a";
      ctx.lineWidth = 2;
      ctx.fillRect(x0 * CELL, y0 * CELL, rw * CELL, rh * CELL);
      ctx.strokeRect(x0 * CELL, y0 * CELL, rw * CELL, rh * CELL);
    }

    // items
    for (const item of visibleItems) {
      const selected = selectedItemIds.includes(item.id);
      drawItem(ctx, item, CELL, scale, selected);
    }

    // north arrow
    ctx.save();
    ctx.translate(cssW - 36, 36);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(ctx, -18, -18, 36, 40, 6);
    ctx.fill();
    ctx.fillStyle = "#0f2744";
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(6, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.font = "700 9px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("N", 0, 16);
    ctx.restore();

    // scale bar
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    roundRect(ctx, 8, cssH - 28, 150, 20, 4);
    ctx.fill();
    ctx.fillStyle = "#0f2744";
    ctx.font = "700 10px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(`${W}×${H} m · 1 cell = 1 m`, 14, cssH - 14);
  }, [
    CELL,
    H,
    W,
    cssH,
    cssW,
    draftPts,
    gridOn,
    hover,
    rectStart,
    scale,
    scenario.lockedZones,
    selectedItemIds,
    visibleItems,
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    refreshOutcomes();
  }, [items.length, refreshOutcomes]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "v" || e.key === "V") setActiveTool("select");
      if (e.key === "Delete" || e.key === "Backspace") removeSelected();
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.shiftKey && e.key === "z"))) {
        e.preventDefault();
        redo();
      }
      if (e.key === "Escape") {
        setDraftPts([]);
        setRectStart(null);
        setActiveTool("select");
      }
      if (e.key === "Enter" && draftPts.length >= 2) {
        commitPolyline();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftPts, removeSelected, undo, redo, setActiveTool]);

  function cellFromClient(clientX: number, clientY: number, el: HTMLCanvasElement) {
    const rect = el.getBoundingClientRect();
    const scaleX = cssW / rect.width;
    const scaleY = cssH / rect.height;
    const x = ((clientX - rect.left) * scaleX) / CELL;
    const y = ((clientY - rect.top) * scaleY) / CELL;
    return snap(Math.floor(x), Math.floor(y));
  }

  function hitTest(x: number, y: number): PlacedItem | null {
    for (let i = visibleItems.length - 1; i >= 0; i--) {
      const it = visibleItems[i];
      if (it.points && it.points.length >= 2) {
        // simple bbox
        const xs = it.points.map((p) => p.x);
        const ys = it.points.map((p) => p.y);
        const minX = Math.min(...xs) - 1;
        const maxX = Math.max(...xs) + 1;
        const minY = Math.min(...ys) - 1;
        const maxY = Math.max(...ys) + 1;
        if (x >= minX && x <= maxX && y >= minY && y <= maxY) return it;
        continue;
      }
      const t = getPlaceable(it.typeId);
      const w = it.w ?? (it.rot === 90 || it.rot === 270 ? t?.h ?? 2 : t?.w ?? 2);
      const h = it.h ?? (it.rot === 90 || it.rot === 270 ? t?.w ?? 2 : t?.h ?? 2);
      if (x >= it.x && x < it.x + w && y >= it.y && y < it.y + h) return it;
    }
    return null;
  }

  function commitPolyline() {
    if (draftPts.length < 2 || !toolDef) {
      setDraftPts([]);
      return;
    }
    const lengthM = polyLength(draftPts);
    addCadItem({
      typeId: toolDef.placeableId ?? toolDef.id,
      toolId: toolDef.id,
      kind: "polyline",
      x: draftPts[0].x,
      y: draftPts[0].y,
      rot: 0,
      points: draftPts,
      routeWidth: toolDef.defaultWidth ?? 2,
      layer: toolDef.layer,
      label: toolDef.label,
      material:
        toolDef.id === "timber-hoarding"
          ? "timber"
          : toolDef.id === "steel-hoarding"
            ? "steel"
            : undefined,
      heightM: toolDef.group === "boundaries" ? 2.4 : undefined,
      direction:
        toolDef.id === "one-way"
          ? "one-way"
          : toolDef.id === "ped-walkway"
            ? "ped"
            : "two-way",
      needsTwDesign: toolDef.needsTwDesign,
      meta: { lengthM: Math.round(lengthM * 10) / 10 },
    });
    setDraftPts([]);
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const c = cellFromClient(e.clientX, e.clientY, el);
    const mode = toolDef?.mode ?? "select";

    if (mode === "select" || activeTool === "move" || activeTool === "multi-select") {
      const hit = hitTest(c.x, c.y);
      if (hit) {
        if (activeTool === "multi-select" || e.shiftKey) {
          const set = new Set(selectedItemIds);
          if (set.has(hit.id)) set.delete(hit.id);
          else set.add(hit.id);
          setSelectedItemIds([...set]);
        } else {
          setSelectedItemIds([hit.id]);
          setDragId(hit.id);
        }
      } else {
        setSelectedItemIds([]);
      }
      return;
    }

    if (mode === "polyline") {
      setDraftPts((pts) => [...pts, c]);
      return;
    }

    if (mode === "dimension") {
      if (!rectStart) {
        setRectStart(c);
      } else {
        const dx = c.x - rectStart.x;
        const dy = c.y - rectStart.y;
        const len = Math.hypot(dx, dy);
        addCadItem({
          typeId: "dimension",
          toolId: "dimension",
          kind: "dimension",
          x: rectStart.x,
          y: rectStart.y,
          rot: 0,
          points: [rectStart, c],
          dimValueM: Math.round(len * 100) / 100,
          layer: "dimensions",
          label: `${(Math.round(len * 100) / 100).toFixed(2)} m`,
        });
        setRectStart(null);
      }
      return;
    }

    if (mode === "rect" || activeTool === "hatch-zone") {
      if (!rectStart) {
        setRectStart(c);
      } else {
        const x0 = Math.min(rectStart.x, c.x);
        const y0 = Math.min(rectStart.y, c.y);
        const rw = Math.abs(c.x - rectStart.x) + 1;
        const rh = Math.abs(c.y - rectStart.y) + 1;
        const isZone = activeTool === "hatch-zone" || activeTool === "plant-exclusion";
        const zc = toolDef?.zoneCategory ?? zoneCat;
        addCadItem({
          typeId: toolDef?.placeableId ?? toolDef?.id ?? "zone",
          toolId: activeTool,
          kind: isZone ? "zone" : "rect",
          x: x0,
          y: y0,
          w: rw,
          h: rh,
          depth: toolDef?.defaultDepth,
          rot: 0,
          layer: toolDef?.layer ?? "hazards",
          label: toolDef?.label ?? ZONE_STYLES[zc].label,
          zoneCategory: isZone ? zc : undefined,
          needsTwDesign: toolDef?.needsTwDesign,
          meta: {
            depth: toolDef?.defaultDepth ?? 0,
            area: rw * rh,
            volume:
              toolDef?.defaultDepth != null
                ? Math.round(rw * rh * toolDef.defaultDepth * 10) / 10
                : 0,
          },
        });
        setRectStart(null);
      }
      return;
    }

    if (mode === "point" || mode === "stamp" || activeTool === "stamp") {
      const placeableId =
        stampPlaceableId ||
        toolDef?.placeableId ||
        (activeTool.startsWith("sign-") ? "signage" : null);
      if (activeTool === "text-note") {
        const text = window.prompt("Annotation text");
        if (!text) return;
        addCadItem({
          typeId: "note",
          toolId: "text-note",
          kind: "note",
          x: c.x,
          y: c.y,
          rot: 0,
          label: text,
          layer: "annotations",
          w: 4,
          h: 2,
        });
        return;
      }
      if (placeableId) {
        const t = getPlaceable(placeableId);
        const w = t?.w ?? 2;
        const h = t?.h ?? 2;
        const blocked = overlapsBlocked(c.x, c.y, w, h);
        if (blocked) {
          setToast(`Cannot place on ${blocked}`);
          return;
        }
        if (t && t.phaseMin > phase) {
          setToast(`Unlocks in phase ${t.phaseMin}`);
          return;
        }
        if (activeTool.startsWith("sign-")) {
          addCadItem({
            typeId: placeableId,
            toolId: activeTool,
            kind: "sign",
            x: c.x,
            y: c.y,
            rot: 0,
            layer: "signage",
            label: toolDef?.label,
            w: 2,
            h: 2,
          });
        } else if (toolDef?.placeableId && toolDef.mode === "stamp") {
          addCadItem({
            typeId: placeableId,
            toolId: activeTool,
            kind: "stamp",
            x: c.x,
            y: c.y,
            rot: 0,
            layer: toolDef.layer,
            label: toolDef.label,
            needsTwDesign: toolDef.needsTwDesign,
          });
        } else {
          placeItem(placeableId, c.x, c.y);
        }
      }
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = cellFromClient(e.clientX, e.clientY, e.currentTarget);
    setHover(c);
    if (dragId) {
      const item = items.find((i) => i.id === dragId);
      if (!item || item.locked) return;
      const t = getPlaceable(item.typeId);
      const w = item.w ?? t?.w ?? 2;
      const h = item.h ?? t?.h ?? 2;
      const nx = Math.max(0, Math.min(W - w, c.x));
      const ny = Math.max(0, Math.min(H - h, c.y));
      if (!overlapsBlocked(nx, ny, w, h)) moveItem(dragId, nx, ny);
    }
  }

  function onPointerUp() {
    if (dragId) {
      pushHistory();
      setDragId(null);
    }
  }

  function onToolClick(id: CadToolId) {
    if (id === "undo") return undo();
    if (id === "redo") return redo();
    if (id === "delete") return removeSelected();
    if (id === "rotate") {
      selectedItemIds.forEach((sid) => rotateItem(sid));
      return;
    }
    setDraftPts([]);
    setRectStart(null);
    setActiveTool(id);
  }

  function exportJson() {
    const payload = {
      project: "SMSTS Construction Phase Plan",
      scenarioId,
      scenario: scenario.title,
      exportedAt: new Date().toISOString(),
      scale: "1 cell = 1 m",
      items,
      outcomes,
      completeness,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cpp-plan-${scenarioId ?? "site"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `cpp-plan-${scenarioId ?? "site"}.png`;
    a.click();
  }

  function printPlan() {
    exportPng();
    window.print();
  }

  const catalogue = PLACEABLES.filter((p) => {
    if (p.phaseMin > phase) return false;
    if (catalogueCat !== "all" && p.category !== catalogueCat) return false;
    if (p.requiredFor && p.requiredFor !== "all" && !p.requiredFor.includes(scenario.id))
      return false;
    return true;
  });

  const palette = (
    <div className="flex flex-col gap-2 min-h-0 overflow-hidden">
      <div className="text-xs font-bold text-fg px-1">CAD tool palette</div>
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {TOOL_GROUPS.map((g) => {
          if (g.id === "welfare") return null;
          const tools = CAD_TOOLS.filter((t) => t.group === g.id);
          const open = openGroups[g.id];
          return (
            <div key={g.id} className="border border-border rounded-lg bg-surface overflow-hidden">
              <button
                type="button"
                className="w-full flex items-center justify-between px-2 py-2 text-left text-xs font-bold text-fg hover:bg-surface-2 min-h-11"
                onClick={() => setOpenGroups((s) => ({ ...s, [g.id]: !s[g.id] }))}
              >
                {g.label}
                <ChevronDown className={cn("size-3.5 transition", open && "rotate-180")} />
              </button>
              {open && (
                <div className="grid grid-cols-2 gap-1 p-1.5 pt-0">
                  {tools.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      title={t.description ?? t.label}
                      aria-label={t.label}
                      onClick={() => onToolClick(t.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-2 text-[10px] font-semibold min-h-11 transition",
                        activeTool === t.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-surface-2 text-muted hover:border-primary/40",
                      )}
                    >
                      <span className="text-sm leading-none">{t.icon}</span>
                      <span className="text-center leading-tight line-clamp-2">{t.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <div className="border border-border rounded-lg bg-surface p-2">
          <div className="text-xs font-bold text-fg mb-1.5">Object catalogue</div>
          <div className="flex flex-wrap gap-1 mb-2">
            {(["all", "perimeter", "access", "welfare", "temporary-works", "logistics", "services", "emergency", "inspection"] as const).map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatalogueCat(c)}
                  className={cn(
                    "text-[10px] px-2 py-1 rounded-full border font-semibold",
                    catalogueCat === c
                      ? "bg-primary text-primary-fg border-primary"
                      : "border-border text-muted",
                  )}
                >
                  {c === "all" ? "All" : CATEGORY_LABELS[c]}
                </button>
              ),
            )}
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {catalogue.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setStampPlaceable(p.id);
                  setActiveTool("stamp");
                }}
                className={cn(
                  "w-full flex items-center gap-2 rounded-md border px-2 py-1.5 text-left min-h-10",
                  stampPlaceableId === p.id && activeTool === "stamp"
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/40",
                )}
              >
                <span
                  className="size-7 rounded flex items-center justify-center text-xs shrink-0"
                  style={{ background: p.color }}
                >
                  {p.icon}
                </span>
                <span className="text-[11px] font-semibold text-fg truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const propsPanel = (
    <div className="flex flex-col gap-2 min-h-0 overflow-hidden">
      <div className="flex gap-1 flex-wrap">
        {(
          [
            ["properties", "Properties"],
            ["safety", "Safety"],
            ["evidence", "Evidence"],
            ["outcome", "Outcome"],
            ["comments", "Comments"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setPropTab(id)}
            className={cn(
              "text-[10px] font-bold px-2 py-1.5 rounded-md border min-h-9",
              propTab === id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {!selectedItem ? (
          <p className="text-xs text-muted leading-relaxed">
            Select an object to edit properties, safety notes and justifications.
          </p>
        ) : propTab === "properties" ? (
          <div className="space-y-2">
            <div className="text-sm font-bold text-fg">
              {selectedItem.label || getPlaceable(selectedItem.typeId)?.name || selectedItem.toolId}
            </div>
            <div className="text-[11px] text-subtle">
              {selectedItem.kind ?? "stamp"} · layer {selectedItem.layer ?? "—"}
            </div>
            <Label>Label</Label>
            <Input
              value={selectedItem.label ?? ""}
              onChange={(e) => updateItem(selectedItem.id, { label: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>X (m)</Label>
                <Input
                  type="number"
                  value={selectedItem.x}
                  onChange={(e) =>
                    updateItem(selectedItem.id, { x: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Y (m)</Label>
                <Input
                  type="number"
                  value={selectedItem.y}
                  onChange={(e) =>
                    updateItem(selectedItem.id, { y: Number(e.target.value) })
                  }
                />
              </div>
              {(selectedItem.w != null || selectedItem.kind === "rect" || selectedItem.kind === "zone") && (
                <>
                  <div>
                    <Label>Width (m)</Label>
                    <Input
                      type="number"
                      value={selectedItem.w ?? 1}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { w: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>Height (m)</Label>
                    <Input
                      type="number"
                      value={selectedItem.h ?? 1}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { h: Number(e.target.value) })
                      }
                    />
                  </div>
                </>
              )}
              {(selectedItem.depth != null ||
                selectedItem.toolId?.includes("excav") ||
                selectedItem.toolId === "trench") && (
                <div className="col-span-2">
                  <Label>Depth (m)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={selectedItem.depth ?? 0}
                    onChange={(e) =>
                      updateItem(selectedItem.id, {
                        depth: Number(e.target.value),
                        meta: {
                          ...selectedItem.meta,
                          depth: Number(e.target.value),
                          volume:
                            Math.round(
                              (selectedItem.w ?? 1) *
                                (selectedItem.h ?? 1) *
                                Number(e.target.value) *
                                10,
                            ) / 10,
                        },
                      })
                    }
                  />
                </div>
              )}
            </div>
            {selectedItem.kind === "zone" && (
              <div>
                <Label>Zone category</Label>
                <select
                  className="h-11 w-full rounded-md border border-border bg-surface px-2 text-sm"
                  value={selectedItem.zoneCategory ?? "restricted"}
                  onChange={(e) =>
                    updateItem(selectedItem.id, {
                      zoneCategory: e.target.value as ZoneCategory,
                      label: ZONE_STYLES[e.target.value as ZoneCategory].label,
                    })
                  }
                >
                  {Object.entries(ZONE_STYLES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {selectedItem.meta?.area != null && (
              <p className="text-xs text-muted">
                Area: {String(selectedItem.meta.area)} m²
                {selectedItem.meta.volume
                  ? ` · Volume: ${String(selectedItem.meta.volume)} m³`
                  : ""}
              </p>
            )}
            {selectedItem.meta?.lengthM != null && (
              <p className="text-xs text-muted">
                Route/line length: {String(selectedItem.meta.lengthM)} m
              </p>
            )}
            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={!!selectedItem.locked}
                onChange={(e) => updateItem(selectedItem.id, { locked: e.target.checked })}
              />
              Lock object
            </label>
          </div>
        ) : propTab === "safety" ? (
          <div className="space-y-2">
            {selectedItem.needsTwDesign ||
            getCadTool(selectedItem.toolId as CadToolId)?.needsTwDesign ? (
              <div className="rounded-lg border border-warn/40 bg-warn/10 p-3 text-xs text-fg leading-relaxed">
                <strong>Professional Temporary Works Design Likely to Be Required</strong>
                <p className="mt-1 text-muted">
                  This educational tool does not complete structural design or verification.
                </p>
                <a
                  href={TW_DESIGN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-primary font-bold"
                >
                  Request Professional Design Support <ExternalLink className="size-3" />
                </a>
                <label className="mt-2 flex items-start gap-2 text-muted">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={selectedItem.meta?.twDesignAck === true}
                    onChange={(e) =>
                      updateItem(selectedItem.id, {
                        meta: { ...selectedItem.meta, twDesignAck: e.target.checked },
                      })
                    }
                  />
                  I acknowledge professional design / permit is required before load
                </label>
              </div>
            ) : (
              <p className="text-xs text-muted">No automatic TW design flag on this object.</p>
            )}
            {(selectedItem.toolId === "open-excavation" ||
              selectedItem.toolId === "trench" ||
              selectedItem.toolId === "basement-exc") && (
              <label className="flex items-start gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={selectedItem.meta?.support === true}
                  onChange={(e) =>
                    updateItem(selectedItem.id, {
                      meta: { ...selectedItem.meta, support: e.target.checked },
                    })
                  }
                />
                Support method recorded (box / frame / design)
              </label>
            )}
            <Label>Risk classification</Label>
            <select
              className="h-11 w-full rounded-md border border-border bg-surface px-2 text-sm"
              value={String(selectedItem.meta?.risk ?? "medium")}
              onChange={(e) =>
                updateItem(selectedItem.id, {
                  meta: { ...selectedItem.meta, risk: e.target.value },
                })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        ) : propTab === "evidence" ? (
          <div>
            <Label>Delegate justification for this placement</Label>
            <Textarea
              value={selectedItem.justification ?? ""}
              placeholder="Why here? Hierarchy of controls, SFARP, residual risk, inspection…"
              onChange={(e) =>
                updateItem(selectedItem.id, { justification: e.target.value })
              }
            />
          </div>
        ) : propTab === "outcome" ? (
          <div className="space-y-2">
            {outcomes
              .filter((o) => !o.itemIds || o.itemIds.includes(selectedItem.id))
              .map((o) => (
                <div
                  key={o.id}
                  className={cn(
                    "rounded-md border p-2 text-xs",
                    o.severity === "critical" || o.severity === "unsafe"
                      ? "border-danger/40 bg-danger/10"
                      : o.severity === "good"
                        ? "border-success/30 bg-success/10"
                        : "border-border bg-surface-2",
                  )}
                >
                  <div className="font-bold text-fg">{o.title}</div>
                  <div className="text-muted mt-0.5">{o.detail}</div>
                </div>
              ))}
            {!outcomes.some(
              (o) => !o.itemIds || o.itemIds.includes(selectedItem.id),
            ) && (
              <p className="text-xs text-subtle">No specific outcomes linked yet.</p>
            )}
          </div>
        ) : (
          <div>
            <Label>Comments / inspection notes</Label>
            <Textarea
              value={String(selectedItem.meta?.comments ?? "")}
              onChange={(e) =>
                updateItem(selectedItem.id, {
                  meta: { ...selectedItem.meta, comments: e.target.value },
                })
              }
            />
          </div>
        )}

        <div className="border-t border-border pt-2">
          <div className="flex items-center gap-1 text-xs font-bold text-fg mb-1">
            <Layers className="size-3.5" /> Layers
          </div>
          <div className="max-h-36 overflow-y-auto space-y-1">
            {CAD_LAYERS.map((L) => (
              <label
                key={L.id}
                className="flex items-center gap-2 text-[11px] text-muted min-h-8"
              >
                <input
                  type="checkbox"
                  checked={layers[L.id]?.visible !== false}
                  onChange={(e) => setLayerVisible(L.id, e.target.checked)}
                />
                <span
                  className="size-2.5 rounded-sm shrink-0"
                  style={{ background: L.color }}
                />
                {L.name}
              </label>
            ))}
          </div>
        </div>

        {activeTool === "hatch-zone" && (
          <div>
            <Label>Default hatch category</Label>
            <select
              className="h-11 w-full rounded-md border border-border bg-surface px-2 text-sm"
              value={zoneCat}
              onChange={(e) => setZoneCat(e.target.value as ZoneCategory)}
            >
              {Object.entries(ZONE_STYLES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );

  const canvasBlock = (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col">
      <div className="flex-1 overflow-auto rounded-xl border-2 border-border bg-sky/20 p-2 card-float">
        <canvas
          ref={canvasRef}
          className="touch-none mx-auto rounded-lg shadow-md max-w-full cursor-crosshair"
          style={{ width: cssW, height: cssH, maxWidth: "100%" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            setHover(null);
            if (dragId) {
              pushHistory();
              setDragId(null);
            }
          }}
          onDoubleClick={() => {
            if (draftPts.length >= 2) commitPolyline();
          }}
        />
      </div>
      {draftPts.length > 0 && (
        <div className="mt-1 flex gap-2 items-center text-xs text-muted">
          <span>Polyline: {draftPts.length} pts — double-click or Enter to finish</span>
          <Button size="sm" variant="secondary" onClick={() => commitPolyline()}>
            Finish line
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDraftPts([])}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-2 min-h-0 flex-1">
      {/* Command bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-surface px-2 py-1.5 card-elevated">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] text-subtle truncate">
            Stage {phase} · {scenario.title}
          </div>
          <div className="text-xs font-bold text-fg truncate">Site plan workspace</div>
        </div>
        <SaveBadge status={saveStatus} />
        <IconBtn label="Undo" onClick={() => undo()}>
          <Undo2 className="size-4" />
        </IconBtn>
        <IconBtn label="Redo" onClick={() => redo()}>
          <Redo2 className="size-4" />
        </IconBtn>
        <IconBtn label="Select" onClick={() => setActiveTool("select")} active={activeTool === "select"}>
          <MousePointer2 className="size-4" />
        </IconBtn>
        <IconBtn label="Delete" onClick={() => removeSelected()}>
          <Trash2 className="size-4" />
        </IconBtn>
        <IconBtn label="Duplicate" onClick={() => duplicateSelected()}>
          <Copy className="size-4" />
        </IconBtn>
        <IconBtn label="Zoom in" onClick={() => setScale((s) => Math.min(1.8, s + 0.15))}>
          <ZoomIn className="size-4" />
        </IconBtn>
        <IconBtn label="Zoom out" onClick={() => setScale((s) => Math.max(0.6, s - 0.15))}>
          <ZoomOut className="size-4" />
        </IconBtn>
        <IconBtn label="Fit" onClick={() => setScale(1)}>
          <Maximize2 className="size-4" />
        </IconBtn>
        <IconBtn label="Grid" onClick={() => setGridOn(!gridOn)} active={gridOn}>
          <Grid3x3 className="size-4" />
        </IconBtn>
        <IconBtn label="Snap" onClick={() => setSnapOn(!snapOn)} active={snapOn}>
          <Magnet className="size-4" />
        </IconBtn>
        <button
          type="button"
          className="text-[10px] font-bold px-2 py-1.5 rounded-md border border-border min-h-9"
          onClick={() => setUnits(units === "m" ? "mm" : "m")}
        >
          Units: {units}
        </button>
        <IconBtn label="Export PNG" onClick={exportPng}>
          <Download className="size-4" />
        </IconBtn>
        <Button size="sm" variant="secondary" onClick={exportJson}>
          JSON
        </Button>
        <Button size="sm" variant="secondary" onClick={printPlan}>
          Print/PDF
        </Button>
        <IconBtn
          label="Help"
          onClick={() =>
            setToast(
              "V=Select · Del=Delete · Ctrl+Z Undo · Esc cancel · Double-click finish polyline",
            )
          }
        >
          <HelpCircle className="size-4" />
        </IconBtn>
        <Button size="sm" onClick={() => submit()}>
          Submit plan
        </Button>
      </div>

      {/* Mobile tabs */}
      <div className="flex lg:hidden gap-1">
        {(["tools", "plan", "props"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setMobileTab(t)}
            className={cn(
              "flex-1 min-h-11 rounded-lg border text-xs font-bold capitalize",
              mobileTab === t
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Main 3-column (desktop) */}
      <div
        className={cn(
          "flex-1 min-h-0 gap-2",
          compact ? "flex flex-col" : "hidden lg:grid lg:grid-cols-[220px_1fr_240px]",
          !compact && "lg:flex-1",
        )}
      >
        <div className={cn("min-h-0", compact ? "hidden" : "hidden lg:flex lg:flex-col")}>
          {palette}
        </div>
        <div className={cn("min-h-0 flex flex-col", compact && "hidden")}>{canvasBlock}</div>
        <div className={cn("min-h-0", compact ? "hidden" : "hidden lg:flex lg:flex-col")}>
          {propsPanel}
        </div>
      </div>

      {/* Mobile body */}
      <div className="lg:hidden flex-1 min-h-0 flex flex-col">
        {mobileTab === "tools" && palette}
        {mobileTab === "plan" && canvasBlock}
        {mobileTab === "props" && propsPanel}
      </div>

      {/* Outcomes strip */}
      {warnCount > 0 && (
        <div className="rounded-lg border border-warn/30 bg-warn/10 px-3 py-2 text-xs flex flex-wrap gap-2 items-start">
          <AlertTriangle className="size-4 text-warn shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            {outcomes
              .filter((o) => ["critical", "unsafe", "poor"].includes(o.severity))
              .slice(0, 3)
              .map((o) => (
                <div key={o.id}>
                  <strong className="text-fg">{o.title}</strong>
                  <span className="text-muted"> — {o.detail}</span>
                </div>
              ))}
          </div>
          {criticalCount > 0 && (
            <Badge tone="danger">{criticalCount} critical</Badge>
          )}
        </div>
      )}

      {/* Status bar */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-[11px] text-muted">
        <span>
          Cursor:{" "}
          <strong className="text-fg tabular-nums">
            {hover ? `${hover.x}, ${hover.y} m` : "—"}
          </strong>
        </span>
        <span>
          Scale: <strong className="text-fg">1:{Math.round(1 / scale)}</strong>
        </span>
        <span>
          Snap: <strong className="text-fg">{snapOn ? "ON" : "OFF"}</strong>
        </span>
        <span className="truncate max-w-[140px]">
          Selected:{" "}
          <strong className="text-fg">
            {selectedItem
              ? selectedItem.label || selectedItem.toolId || selectedItem.typeId
              : "none"}
          </strong>
        </span>
        <span>
          Completeness: <strong className="text-fg">{completeness}%</strong>
        </span>
        <span>
          Warnings: <strong className="text-fg">{warnCount}</strong>
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Save className="size-3" />
          {saveStatus === "saved"
            ? "Saved"
            : saveStatus === "saving"
              ? "Saving…"
              : "—"}
        </span>
      </div>
    </div>
  );
}

function drawItem(
  ctx: CanvasRenderingContext2D,
  item: PlacedItem,
  CELL: number,
  scale: number,
  selected: boolean,
) {
  if (item.kind === "dimension" && item.points?.length === 2) {
    const [a, b] = item.points;
    const x1 = a.x * CELL + CELL / 2;
    const y1 = a.y * CELL + CELL / 2;
    const x2 = b.x * CELL + CELL / 2;
    const y2 = b.y * CELL + CELL / 2;
    ctx.strokeStyle = selected ? "#1d8f6a" : "#0f2744";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // ticks
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 6);
    ctx.lineTo(x1, y1 + 6);
    ctx.moveTo(x2, y2 - 6);
    ctx.lineTo(x2, y2 + 6);
    ctx.stroke();
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const label = item.label ?? `${item.dimValueM ?? ""} m`;
    ctx.font = `700 ${Math.max(9, 10 * scale)}px system-ui`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(ctx, mx - tw / 2 - 4, my - 10, tw + 8, 16, 3);
    ctx.fill();
    ctx.fillStyle = "#0f2744";
    ctx.textAlign = "center";
    ctx.fillText(label, mx, my + 2);
    ctx.textAlign = "left";
    return;
  }

  if (item.kind === "polyline" && item.points && item.points.length >= 2) {
    const width = (item.routeWidth ?? 2) * CELL * 0.35;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = item.toolId === "ped-walkway" ? "#ffb020" : item.toolId === "emergency-route" ? "#ff5a5a" : item.toolId?.includes("hoarding") || item.toolId === "site-boundary" || item.toolId === "temp-fence" ? "#5b8fb9" : "#5a6470";
    ctx.lineWidth = Math.max(3, width);
    ctx.beginPath();
    item.points.forEach((p, i) => {
      const px = p.x * CELL + CELL / 2;
      const py = p.y * CELL + CELL / 2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    if (selected) {
      ctx.strokeStyle = "#1d8f6a";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (item.label) {
      const mid = item.points[Math.floor(item.points.length / 2)];
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = `600 ${Math.max(8, 9 * scale)}px system-ui`;
      const tw = ctx.measureText(item.label).width;
      roundRect(ctx, mid.x * CELL, mid.y * CELL, tw + 6, 14, 3);
      ctx.fill();
      ctx.fillStyle = "#0f2744";
      ctx.fillText(item.label, mid.x * CELL + 3, mid.y * CELL + 11);
    }
    return;
  }

  if (item.kind === "zone" || item.kind === "rect") {
    const w = (item.w ?? 2) * CELL;
    const h = (item.h ?? 2) * CELL;
    const px = item.x * CELL;
    const py = item.y * CELL;
    if (item.kind === "zone" && item.zoneCategory) {
      const st = ZONE_STYLES[item.zoneCategory];
      ctx.fillStyle = st.fill;
      ctx.fillRect(px, py, w, h);
      // hatch pattern for a11y
      ctx.strokeStyle = "rgba(15,39,68,0.35)";
      ctx.lineWidth = 1;
      if (st.pattern === "diagonal" || st.pattern === "cross") {
        for (let i = -h; i < w + h; i += 8) {
          ctx.beginPath();
          ctx.moveTo(px + i, py);
          ctx.lineTo(px + i + h, py + h);
          ctx.stroke();
        }
      }
      if (st.pattern === "cross" || st.pattern === "vertical") {
        for (let i = 4; i < w; i += 8) {
          ctx.beginPath();
          ctx.moveTo(px + i, py);
          ctx.lineTo(px + i, py + h);
          ctx.stroke();
        }
      }
      if (st.pattern === "horizontal") {
        for (let i = 4; i < h; i += 8) {
          ctx.beginPath();
          ctx.moveTo(px, py + i);
          ctx.lineTo(px + w, py + i);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = selected ? "#1d8f6a" : "rgba(15,39,68,0.5)";
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.strokeRect(px + 0.5, py + 0.5, w - 1, h - 1);
      ctx.fillStyle = "#0f2744";
      ctx.font = `700 ${Math.max(9, 10 * scale)}px system-ui`;
      ctx.fillText(item.label || st.label, px + 4, py + 14);
      if (item.depth) {
        ctx.font = `600 ${Math.max(8, 9 * scale)}px system-ui`;
        ctx.fillText(`d=${item.depth}m`, px + 4, py + 26);
      }
      return;
    }
    // rect bases / excavations
    const col =
      item.toolId?.includes("excav") || item.toolId === "trench"
        ? "#c49a48"
        : item.needsTwDesign
          ? "#8a6cff"
          : "#5c7a96";
    const body = ctx.createLinearGradient(px, py, px, py + h);
    body.addColorStop(0, shade(col, 30));
    body.addColorStop(1, shade(col, -20));
    ctx.fillStyle = body;
    roundRect(ctx, px + 1, py + 1, w - 2, h - 2, 4);
    ctx.fill();
    ctx.strokeStyle = selected ? "#1d8f6a" : "rgba(15,39,68,0.3)";
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.strokeRect(px + 1, py + 1, w - 2, h - 2);
    ctx.fillStyle = "#0f2744";
    ctx.font = `700 ${Math.max(9, 10 * scale)}px system-ui`;
    ctx.fillText(item.label || item.toolId || "", px + 4, py + 14);
    if (item.depth) {
      ctx.font = `600 ${Math.max(8, 9 * scale)}px system-ui`;
      ctx.fillText(`depth ${item.depth} m`, px + 4, py + 26);
    }
    return;
  }

  // stamp / sign / note
  const t = getPlaceable(item.typeId);
  const w = (item.w ?? (item.rot === 90 || item.rot === 270 ? t?.h : t?.w) ?? 2) * CELL;
  const h = (item.h ?? (item.rot === 90 || item.rot === 270 ? t?.w : t?.h) ?? 2) * CELL;
  const px = item.x * CELL;
  const py = item.y * CELL;
  const color = t?.color ?? (item.kind === "sign" ? "#ff9f1a" : "#6b8cae");
  ctx.fillStyle = "rgba(15,50,30,0.18)";
  roundRect(ctx, px + 3, py + 3, w - 2, h - 2, 4);
  ctx.fill();
  const body = ctx.createLinearGradient(px, py, px, py + h);
  body.addColorStop(0, shade(color, 35));
  body.addColorStop(1, shade(color, -20));
  ctx.fillStyle = body;
  roundRect(ctx, px + 1, py + 1, w - 2, h - 2, 5);
  ctx.fill();
  ctx.fillStyle = shade(color, 50);
  roundRect(ctx, px + 1, py + 1, w - 2, Math.min(h * 0.28, 10), 5);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = "#1d8f6a";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 1, py + 1, w - 2, h - 2);
  }
  ctx.fillStyle = "#0f2744";
  ctx.textAlign = "center";
  ctx.font = `bold ${Math.max(11, 12 * scale)}px system-ui`;
  ctx.fillText(t?.icon ?? "■", px + w / 2, py + h / 2 - 4);
  ctx.font = `600 ${Math.max(7, 8 * scale)}px system-ui`;
  const name = (item.label || t?.name || item.toolId || "").slice(0, 14);
  ctx.fillText(name, px + w / 2, py + h / 2 + 10);
  ctx.textAlign = "left";
}

function IconBtn({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "size-9 inline-flex items-center justify-center rounded-md border transition",
        active
          ? "border-primary bg-primary/15 text-primary"
          : "border-border bg-surface text-muted hover:text-fg hover:border-primary/40",
      )}
    >
      {children}
    </button>
  );
}

function SaveBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border min-h-8",
        status === "saved"
          ? "border-success/30 bg-success/10 text-success"
          : status === "saving"
            ? "border-warn/30 bg-warn/10 text-warn"
            : "border-border text-subtle",
      )}
    >
      <Save className="size-3" />
      {status === "saved" ? "Saved" : status === "saving" ? "Saving…" : "Not saved"}
    </span>
  );
}
