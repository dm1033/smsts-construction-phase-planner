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

const BASE_CELL = 22;
const BLOCKED_KINDS = new Set(["building", "road", "public", "water"]);

/** Bright, original site-builder zone colours (not EA IP) */
const ZONE_FILL: Record<string, [string, string]> = {
  building: ["#9aa8b8", "#6b7c8f"],
  road: ["#8a9199", "#6d737a"],
  services: ["#f6d365", "#fda085"],
  water: ["#5ec8f0", "#3aa8d8"],
  "soft-ground": ["#c9a86c", "#a8864a"],
  public: ["#f0a0a0", "#d87878"],
};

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

    // Bright grass base with subtle checker
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const light = (x + y) % 2 === 0;
        ctx.fillStyle = light ? "#8fd17a" : "#7fc46e";
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        // tiny grass flecks
        if ((x * 7 + y * 13) % 5 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.fillRect(x * CELL + CELL * 0.3, y * CELL + CELL * 0.4, 2, 2);
        }
      }
    }

    // Soft grid
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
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

    // Locked zones with gradients + labels
    for (const z of scenario.lockedZones) {
      const [c0, c1] = ZONE_FILL[z.kind] ?? ["#ccc", "#999"];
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
        // road centre line
        ctx.strokeStyle = "rgba(255,255,200,0.55)";
        ctx.setLineDash([6 * scale, 4 * scale]);
        ctx.lineWidth = 1.5 * scale;
        const midY = (z.y + z.h / 2) * CELL;
        if (z.w >= z.h) {
          ctx.beginPath();
          ctx.moveTo(z.x * CELL + 4, midY);
          ctx.lineTo((z.x + z.w) * CELL - 4, midY);
          ctx.stroke();
        } else {
          const midX = (z.x + z.w / 2) * CELL;
          ctx.beginPath();
          ctx.moveTo(midX, z.y * CELL + 4);
          ctx.lineTo(midX, (z.y + z.h) * CELL - 4);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      if (z.kind === "building") {
        // window dots
        ctx.fillStyle = "rgba(255,255,220,0.35)";
        for (let by = z.y; by < z.y + z.h; by++) {
          for (let bx = z.x; bx < z.x + z.w; bx++) {
            if ((bx + by) % 2 === 0) {
              ctx.fillRect(
                bx * CELL + CELL * 0.25,
                by * CELL + CELL * 0.25,
                CELL * 0.2,
                CELL * 0.2,
              );
            }
          }
        }
      }

      if (z.kind === "water") {
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          const yy = z.y * CELL + ((i + 1) * z.h * CELL) / 4;
          ctx.beginPath();
          ctx.moveTo(z.x * CELL + 4, yy);
          for (let wx = 0; wx < z.w * CELL; wx += 8) {
            ctx.lineTo(
              z.x * CELL + wx,
              yy + Math.sin(wx / 6 + i) * 2 * scale,
            );
          }
          ctx.stroke();
        }
      }

      ctx.strokeStyle = "rgba(15,39,68,0.25)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        z.x * CELL + 0.5,
        z.y * CELL + 0.5,
        z.w * CELL - 1,
        z.h * CELL - 1,
      );

      // label pill
      const label = z.label;
      ctx.font = `600 ${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const lx = z.x * CELL + 4;
      const ly = z.y * CELL + 4;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      roundRectPath(ctx, lx, ly, tw + 10, 16 * scale, 4);
      ctx.fill();
      ctx.fillStyle = "#0f2744";
      ctx.textBaseline = "middle";
      ctx.fillText(label, lx + 5, ly + 8 * scale);
      ctx.textBaseline = "alphabetic";
    }

    // Hover ghost
    if (hover && selectedTypeId) {
      const t = getPlaceable(selectedTypeId);
      if (t) {
        const blocked = overlapsBlocked(hover.x, hover.y, t.w, t.h);
        ctx.fillStyle = blocked ? "rgba(224,75,75,0.4)" : t.color + "99";
        roundRectPath(
          ctx,
          hover.x * CELL + 2,
          hover.y * CELL + 2,
          t.w * CELL - 4,
          t.h * CELL - 4,
          6,
        );
        ctx.fill();
        ctx.strokeStyle = blocked ? "#e04b4b" : "#1d8f6a";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    // Placed items — chunky “building blocks” with roof cap + shadow
    for (const item of items) {
      const t = getPlaceable(item.typeId);
      if (!t) continue;
      const w = item.rot === 90 ? t.h : t.w;
      const h = item.rot === 90 ? t.w : t.h;
      const px = item.x * CELL;
      const py = item.y * CELL;
      const pw = w * CELL;
      const ph = h * CELL;
      const depth = Math.max(3, 4 * scale);

      // ground shadow
      ctx.fillStyle = "rgba(15,39,68,0.18)";
      roundRectPath(ctx, px + 3, py + 3, pw - 2, ph - 2, 5);
      ctx.fill();

      // body
      const body = ctx.createLinearGradient(px, py, px, py + ph);
      body.addColorStop(0, shade(t.color, 28));
      body.addColorStop(1, shade(t.color, -18));
      ctx.fillStyle = body;
      roundRectPath(ctx, px + 1, py + 1, pw - 2, ph - 2 - depth * 0.3, 5);
      ctx.fill();

      // top “roof” strip
      ctx.fillStyle = shade(t.color, 45);
      roundRectPath(ctx, px + 1, py + 1, pw - 2, Math.min(ph * 0.28, 10 * scale), 5);
      ctx.fill();

      // side edge
      ctx.fillStyle = shade(t.color, -35);
      ctx.fillRect(px + pw - 4, py + 4, 3, ph - 8);

      if (item.id === selectedItemId) {
        ctx.strokeStyle = "#1d8f6a";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
      } else {
        ctx.strokeStyle = "rgba(15,39,68,0.2)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
      }

      ctx.fillStyle = "#0f2744";
      ctx.font = `bold ${Math.max(10, 11 * scale)}px Segoe UI, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.icon, px + pw / 2, py + ph / 2 - 6 * scale);
      ctx.font = `600 ${Math.max(7, 8 * scale)}px Segoe UI, system-ui, sans-serif`;
      ctx.fillStyle = "rgba(15,39,68,0.9)";
      const label = t.name.length > 14 ? t.name.slice(0, 12) + "…" : t.name;
      ctx.fillText(label, px + pw / 2, py + ph / 2 + 8 * scale);
      ctx.textAlign = "left";
    }

    // scale bar
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    roundRectPath(ctx, 6, cssH - 22, 148 * scale, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#0f2744";
    ctx.font = `600 ${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
    ctx.fillText(`${W}×${H} m  ·  1 cell = 1 m`, 12, cssH - 10);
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
              "px-2 py-1 rounded-md text-xs border min-h-9 font-semibold",
              category === "all"
                ? "bg-primary text-primary-fg border-primary"
                : "bg-surface text-muted border-border",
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
                "px-2 py-1 rounded-md text-xs border min-h-9 font-medium",
                category === c
                  ? "bg-primary text-primary-fg border-primary"
                  : "bg-surface text-muted border-border",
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
                : "border-border bg-surface text-muted",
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
                  : "border-border bg-surface text-muted hover:text-fg",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-7 rounded-md flex items-center justify-center text-[11px] font-bold text-fg shrink-0 shadow-sm border border-black/5"
                  style={{ background: p.color }}
                >
                  {p.icon}
                </span>
                <div className="min-w-0">
                  <div className="font-semibold truncate text-fg">{p.name}</div>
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
          Select a palette item, then tap the map. Drag to move. Red ghost =
          blocked (road / building / public).
        </div>
      </div>

      <div className="flex-1 min-w-0 overflow-auto rounded-[var(--radius-lg)] border border-border bg-surface card-elevated">
        <div className="p-2 flex items-center gap-2 flex-wrap border-b border-border bg-surface-2/80">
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
        <div className="p-2 overflow-auto bg-gradient-to-b from-sky/30 to-transparent">
          <canvas
            ref={canvasRef}
            style={{ width: cssW, height: cssH, maxWidth: "100%" }}
            className="touch-none cursor-crosshair rounded-lg shadow-md ring-1 ring-border/60"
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

function roundRectPath(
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
