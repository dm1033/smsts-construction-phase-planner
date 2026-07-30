import { useCallback, useEffect, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  getPlaceable,
  PLACEABLES,
  type PlaceCategory,
  type Scenario,
} from "@/lib/cdm-data";
import { useGameStore } from "@/store/game-store";
import { cn } from "@/lib/utils";
import { Button, Badge } from "@/components/ui";
import { Trash2, RotateCw, MousePointer2, ZoomIn, ZoomOut } from "lucide-react";

const BASE_CELL = 20;
const BLOCKED_KINDS = new Set(["building", "road", "public", "water"]);

const ZONE_COLORS: Record<string, string> = {
  building: "rgba(100,116,139,0.55)",
  road: "rgba(51,65,85,0.75)",
  services: "rgba(245,158,11,0.25)",
  water: "rgba(56,189,248,0.35)",
  "soft-ground": "rgba(167,139,250,0.28)",
  public: "rgba(248,113,113,0.22)",
};

export function SiteCanvas({ scenario }: { scenario: Scenario }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const items = useGameStore((s) => s.items);
  const selectedTypeId = useGameStore((s) => s.selectedTypeId);
  const setSelectedType = useGameStore((s) => s.setSelectedType);
  const placeItem = useGameStore((s) => s.placeItem);
  const removeItem = useGameStore((s) => s.removeItem);
  const moveItem = useGameStore((s) => s.moveItem);
  const rotateItem = useGameStore((s) => s.rotateItem);
  const phase = useGameStore((s) => s.phase);
  const setToast = useGameStore((s) => s.setToast);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [category, setCategory] = useState<PlaceCategory | "all">("all");
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [scale, setScale] = useState(1);

  const CELL = BASE_CELL * scale;
  const W = scenario.mapW;
  const H = scenario.mapH;
  const cssW = W * CELL;
  const cssH = H * CELL;

  function overlapsBlocked(x: number, y: number, w: number, h: number) {
    for (const z of scenario.lockedZones) {
      if (!BLOCKED_KINDS.has(z.kind)) continue;
      if (x < z.x + z.w && x + w > z.x && y < z.y + z.h && y + h > z.y) {
        return z.label;
      }
    }
    return null;
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#1a1f28";
    ctx.fillRect(0, 0, cssW, cssH);

    ctx.strokeStyle = "rgba(255,255,255,0.04)";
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

    for (const z of scenario.lockedZones) {
      ctx.fillStyle = ZONE_COLORS[z.kind] ?? "rgba(255,255,255,0.1)";
      ctx.fillRect(z.x * CELL, z.y * CELL, z.w * CELL, z.h * CELL);
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.strokeRect(
        z.x * CELL + 0.5,
        z.y * CELL + 0.5,
        z.w * CELL - 1,
        z.h * CELL - 1,
      );
      ctx.fillStyle = "rgba(238,240,244,0.75)";
      ctx.font = `${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
      ctx.fillText(z.label, z.x * CELL + 4, z.y * CELL + 12 * scale);
    }

    if (hover && selectedTypeId) {
      const t = getPlaceable(selectedTypeId);
      if (t) {
        const blocked = overlapsBlocked(hover.x, hover.y, t.w, t.h);
        ctx.fillStyle = blocked ? "rgba(212,93,93,0.45)" : t.color + "88";
        ctx.fillRect(hover.x * CELL, hover.y * CELL, t.w * CELL, t.h * CELL);
        ctx.strokeStyle = blocked ? "#d45d5d" : "#5b8def";
        ctx.lineWidth = 2;
        ctx.strokeRect(
          hover.x * CELL + 1,
          hover.y * CELL + 1,
          t.w * CELL - 2,
          t.h * CELL - 2,
        );
      }
    }

    for (const item of items) {
      const t = getPlaceable(item.typeId);
      if (!t) continue;
      const w = item.rot === 90 ? t.h : t.w;
      const h = item.rot === 90 ? t.w : t.h;
      const px = item.x * CELL;
      const py = item.y * CELL;
      const pw = w * CELL;
      const ph = h * CELL;

      ctx.fillStyle = t.color;
      ctx.beginPath();
      roundRect(ctx, px + 1, py + 1, pw - 2, ph - 2, 4);
      ctx.fill();

      if (item.id === selectedItemId) {
        ctx.strokeStyle = "#5b8def";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      } else {
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      }

      ctx.fillStyle = "#0a0b0d";
      ctx.font = `bold ${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.icon, px + pw / 2, py + ph / 2 - 5 * scale);
      ctx.font = `${Math.max(7, 8 * scale)}px Segoe UI, system-ui, sans-serif`;
      ctx.fillStyle = "rgba(10,11,13,0.85)";
      const label = t.name.length > 14 ? t.name.slice(0, 12) + "…" : t.name;
      ctx.fillText(label, px + pw / 2, py + ph / 2 + 7 * scale);
      ctx.textAlign = "left";
    }

    ctx.fillStyle = "rgba(238,240,244,0.5)";
    ctx.font = "10px ui-monospace, monospace";
    ctx.fillText(`${W} m × ${H} m  ·  1 cell = 1 m`, 8, cssH - 8);
  }, [
    CELL,
    cssH,
    cssW,
    hover,
    items,
    scenario.lockedZones,
    selectedItemId,
    selectedTypeId,
    H,
    W,
    scale,
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  function cellFromClient(clientX: number, clientY: number, el: HTMLCanvasElement) {
    const rect = el.getBoundingClientRect();
    const scaleX = cssW / rect.width;
    const scaleY = cssH / rect.height;
    const x = Math.floor(((clientX - rect.left) * scaleX) / CELL);
    const y = Math.floor(((clientY - rect.top) * scaleY) / CELL);
    return {
      x: Math.max(0, Math.min(W - 1, x)),
      y: Math.max(0, Math.min(H - 1, y)),
    };
  }

  function hitTest(x: number, y: number) {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      const t = getPlaceable(item.typeId);
      if (!t) continue;
      const w = item.rot === 90 ? t.h : t.w;
      const h = item.rot === 90 ? t.w : t.h;
      if (x >= item.x && x < item.x + w && y >= item.y && y < item.y + h) {
        return item;
      }
    }
    return null;
  }

  function tryPlace(x: number, y: number) {
    if (!selectedTypeId) return;
    const t = getPlaceable(selectedTypeId);
    if (!t) return;
    if (x + t.w > W || y + t.h > H) {
      setToast("Does not fit on site — move left/up");
      return;
    }
    const blocked = overlapsBlocked(x, y, t.w, t.h);
    if (blocked) {
      setToast(`Cannot place on ${blocked} — choose open site ground`);
      return;
    }
    placeItem(selectedTypeId, x, y);
  }

  const filtered = PLACEABLES.filter((p) => {
    if (p.phaseMin > phase) return false;
    if (category !== "all" && p.category !== category) return false;
    if (
      p.requiredFor &&
      p.requiredFor !== "all" &&
      !p.requiredFor.includes(scenario.id)
    ) {
      if (p.id === "cofferdam" && scenario.id !== "highway") return false;
    }
    return true;
  });

  const categories = Object.keys(CATEGORY_LABELS) as PlaceCategory[];

  return (
    <div className="flex flex-col lg:flex-row gap-3 min-h-0 flex-1">
      <div className="lg:w-64 shrink-0 flex flex-col gap-2 min-h-0">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "px-2 py-1 rounded-md text-xs border min-h-9",
              category === "all"
                ? "bg-primary text-primary-fg border-primary"
                : "bg-surface-2 text-muted border-border",
            )}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "px-2 py-1 rounded-md text-xs border min-h-9",
                category === c
                  ? "bg-primary text-primary-fg border-primary"
                  : "bg-surface-2 text-muted border-border",
              )}
            >
              {CATEGORY_LABELS[c].split(" ")[0]}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto flex-1 max-h-[200px] lg:max-h-[min(52vh,480px)] space-y-1 pr-1">
          <button
            type="button"
            onClick={() => {
              setSelectedType(null);
              setSelectedItemId(null);
            }}
            className={cn(
              "w-full text-left px-2 py-2 rounded-[var(--radius-md)] border text-xs flex items-center gap-2 min-h-11",
              !selectedTypeId
                ? "border-primary bg-primary/10 text-fg"
                : "border-border bg-surface-2 text-muted",
            )}
          >
            <MousePointer2 className="size-3.5 shrink-0" />
            Select / move
          </button>
          {filtered.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedType(p.id);
                setSelectedItemId(null);
              }}
              className={cn(
                "w-full text-left px-2 py-2 rounded-[var(--radius-md)] border text-xs min-h-11",
                selectedTypeId === p.id
                  ? "border-primary bg-primary/10 text-fg"
                  : "border-border bg-surface-2 text-muted hover:text-fg",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-6 rounded flex items-center justify-center text-[10px] font-bold text-bg shrink-0"
                  style={{ background: p.color }}
                >
                  {p.icon}
                </span>
                <div className="min-w-0">
                  <div className="font-medium truncate text-fg">{p.name}</div>
                  <div className="text-[10px] text-subtle truncate">
                    {p.w}×{p.h}m · Reg {p.regs.join(",")}
                    {p.critical ? " · critical" : ""}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
        {selectedItemId && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => rotateItem(selectedItemId)}
            >
              <RotateCw className="size-3.5" /> Rotate
            </Button>
            <Button
              size="sm"
              variant="danger"
              className="flex-1"
              onClick={() => {
                removeItem(selectedItemId);
                setSelectedItemId(null);
              }}
            >
              <Trash2 className="size-3.5" /> Delete
            </Button>
          </div>
        )}
        <div className="text-[11px] text-subtle leading-snug">
          Select a palette item, then tap the map to place. Drag to move. Red
          ghost = blocked zone (road / building / public).
        </div>
      </div>

      <div className="flex-1 min-w-0 overflow-auto rounded-[var(--radius-lg)] border border-border bg-bg">
        <div className="p-2 flex items-center gap-2 flex-wrap border-b border-border">
          <Badge tone="info">{items.length} placed</Badge>
          <Badge tone="neutral">Phase {phase}</Badge>
          {selectedTypeId && (
            <Badge tone="warn">
              Placing: {getPlaceable(selectedTypeId)?.name}
            </Badge>
          )}
          <div className="ml-auto flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setScale((s) => Math.max(0.6, +(s - 0.2).toFixed(1)))}
              aria-label="Zoom out"
            >
              <ZoomOut className="size-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setScale((s) => Math.min(1.6, +(s + 0.2).toFixed(1)))}
              aria-label="Zoom in"
            >
              <ZoomIn className="size-3.5" />
            </Button>
          </div>
        </div>
        <div className="p-2 overflow-auto">
          <canvas
            ref={canvasRef}
            style={{ width: cssW, height: cssH, maxWidth: "100%" }}
            className="touch-none cursor-crosshair rounded-md"
            onMouseMove={(e) => {
              const c = cellFromClient(e.clientX, e.clientY, e.currentTarget);
              setHover(c);
              if (dragId) moveItem(dragId, c.x, c.y);
            }}
            onMouseLeave={() => {
              setHover(null);
              setDragId(null);
            }}
            onMouseDown={(e) => {
              const c = cellFromClient(e.clientX, e.clientY, e.currentTarget);
              const hit = hitTest(c.x, c.y);
              if (hit && !selectedTypeId) {
                setSelectedItemId(hit.id);
                setDragId(hit.id);
                return;
              }
              if (selectedTypeId) {
                tryPlace(c.x, c.y);
              } else if (!hit) {
                setSelectedItemId(null);
              }
            }}
            onMouseUp={() => setDragId(null)}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (!t) return;
              const c = cellFromClient(t.clientX, t.clientY, e.currentTarget);
              setHover(c);
              const hit = hitTest(c.x, c.y);
              if (hit && !selectedTypeId) {
                setSelectedItemId(hit.id);
                setDragId(hit.id);
                return;
              }
              if (selectedTypeId) tryPlace(c.x, c.y);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (!t) return;
              const c = cellFromClient(t.clientX, t.clientY, e.currentTarget);
              setHover(c);
              if (dragId) moveItem(dragId, c.x, c.y);
            }}
            onTouchEnd={() => setDragId(null)}
          />
        </div>
      </div>
    </div>
  );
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
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
