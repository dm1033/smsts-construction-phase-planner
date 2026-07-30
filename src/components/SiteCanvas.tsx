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

const BASE_CELL = 24;
const BLOCKED_KINDS = new Set(["building", "road", "public", "water"]);

/** Bright original zone colours — city-builder sunny site (not EA IP) */
const ZONE_FILL: Record<string, [string, string]> = {
  building: ["#b8c4d4", "#8a9aaf"],
  road: ["#9aa3ad", "#7a838d"],
  services: ["#ffd56a", "#ffb347"],
  water: ["#5ed4ff", "#2eb0e8"],
  "soft-ground": ["#e0b86a", "#c49a48"],
  public: ["#ffb0b0", "#f08080"],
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

/** Draw a chunky “city block” tile with top face + side face (pseudo-iso) */
function drawBlock(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  color: string,
  selected: boolean,
  scale: number,
  icon: string,
  name: string,
) {
  const elev = Math.max(4, 6 * scale);
  const inset = 1.5;

  // soft ground shadow
  ctx.fillStyle = "rgba(15, 50, 30, 0.22)";
  roundRectPath(ctx, px + 3, py + elev + 2, pw - 2, ph - elev, 4);
  ctx.fill();

  // right side face
  ctx.fillStyle = shade(color, -40);
  ctx.beginPath();
  ctx.moveTo(px + pw - inset, py + elev * 0.35);
  ctx.lineTo(px + pw - inset + elev * 0.45, py + elev * 0.7);
  ctx.lineTo(px + pw - inset + elev * 0.45, py + ph - inset);
  ctx.lineTo(px + pw - inset, py + ph - inset - elev * 0.2);
  ctx.closePath();
  ctx.fill();

  // front body
  const body = ctx.createLinearGradient(px, py, px, py + ph);
  body.addColorStop(0, shade(color, 35));
  body.addColorStop(0.55, color);
  body.addColorStop(1, shade(color, -22));
  ctx.fillStyle = body;
  roundRectPath(
    ctx,
    px + inset,
    py + elev * 0.25,
    pw - inset * 2 - elev * 0.15,
    ph - elev * 0.35,
    5,
  );
  ctx.fill();

  // bright top lid
  const topH = Math.min(ph * 0.32, 11 * scale);
  const top = ctx.createLinearGradient(px, py, px, py + topH + elev);
  top.addColorStop(0, shade(color, 70));
  top.addColorStop(1, shade(color, 20));
  ctx.fillStyle = top;
  roundRectPath(
    ctx,
    px + inset,
    py + inset,
    pw - inset * 2 - elev * 0.15,
    topH,
    5,
  );
  ctx.fill();

  // highlight rim
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.2;
  roundRectPath(
    ctx,
    px + inset + 0.5,
    py + inset + 0.5,
    pw - inset * 2 - elev * 0.15 - 1,
    topH - 1,
    4,
  );
  ctx.stroke();

  if (selected) {
    ctx.strokeStyle = "#1d8f6a";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    ctx.shadowColor = "rgba(29,143,106,0.45)";
    ctx.shadowBlur = 8;
    ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    ctx.shadowBlur = 0;
  }

  // label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0f2744";
  ctx.font = `bold ${Math.max(11, 12 * scale)}px Segoe UI, system-ui, sans-serif`;
  ctx.fillText(icon, px + pw / 2 - elev * 0.1, py + ph / 2 - 5 * scale);
  ctx.font = `700 ${Math.max(7, 8 * scale)}px Segoe UI, system-ui, sans-serif`;
  ctx.fillStyle = "rgba(15,39,68,0.92)";
  const label = name.length > 12 ? name.slice(0, 11) + "…" : name;
  ctx.fillText(label, px + pw / 2 - elev * 0.1, py + ph / 2 + 9 * scale);
  ctx.textAlign = "left";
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

    // Sunny grass base
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const light = (x + y) % 2 === 0;
        ctx.fillStyle = light ? "#9ae07f" : "#86d46c";
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        if ((x * 11 + y * 17) % 7 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.14)";
          ctx.fillRect(x * CELL + CELL * 0.35, y * CELL + CELL * 0.45, 2.5, 2.5);
        }
      }
    }

    // soft grid
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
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

    // Locked zones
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
        ctx.strokeStyle = "rgba(255,255,180,0.65)";
        ctx.setLineDash([7 * scale, 5 * scale]);
        ctx.lineWidth = 1.8 * scale;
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
        ctx.fillStyle = "rgba(255,255,220,0.4)";
        for (let by = z.y; by < z.y + z.h; by++) {
          for (let bx = z.x; bx < z.x + z.w; bx++) {
            if ((bx + by) % 2 === 0) {
              ctx.fillRect(
                bx * CELL + CELL * 0.28,
                by * CELL + CELL * 0.28,
                CELL * 0.22,
                CELL * 0.22,
              );
            }
          }
        }
        // roof ridge
        ctx.fillStyle = "rgba(60,80,100,0.25)";
        ctx.fillRect(z.x * CELL, z.y * CELL, z.w * CELL, 3 * scale);
      }

      if (z.kind === "water") {
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          const yy = z.y * CELL + ((i + 1) * z.h * CELL) / 4;
          ctx.beginPath();
          ctx.moveTo(z.x * CELL + 4, yy);
          for (let wx = 0; wx < z.w * CELL; wx += 8) {
            ctx.lineTo(z.x * CELL + wx, yy + Math.sin(wx / 6 + i) * 2.5 * scale);
          }
          ctx.stroke();
        }
      }

      ctx.strokeStyle = "rgba(15,39,68,0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        z.x * CELL + 0.5,
        z.y * CELL + 0.5,
        z.w * CELL - 1,
        z.h * CELL - 1,
      );

      const label = z.label;
      ctx.font = `600 ${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const lx = z.x * CELL + 4;
      const ly = z.y * CELL + 4;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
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
        ctx.fillStyle = blocked ? "rgba(224,75,75,0.45)" : t.color + "aa";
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

    // Placed items
    for (const item of items) {
      const t = getPlaceable(item.typeId);
      if (!t) continue;
      const w = item.rot === 90 ? t.h : t.w;
      const h = item.rot === 90 ? t.w : t.h;
      drawBlock(
        ctx,
        item.x * CELL,
        item.y * CELL,
        w * CELL,
        h * CELL,
        t.color,
        item.id === selectedItemId,
        scale,
        t.icon,
        t.name,
      );
    }

    // scale bar
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    roundRectPath(ctx, 6, cssH - 24, 160 * Math.max(1, scale * 0.85), 18, 5);
    ctx.fill();
    ctx.fillStyle = "#0f2744";
    ctx.font = `700 ${Math.max(9, 10 * scale)}px Segoe UI, system-ui, sans-serif`;
    ctx.fillText(`${W}×${H} m  ·  1 cell = 1 m`, 12, cssH - 11);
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

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const { x, y } = cellFromClient(e.clientX, e.clientY, el);

    if (selectedTypeId && phase <= 3) {
      const t = getPlaceable(selectedTypeId);
      if (!t) return;
      if (t.phaseMin > phase) {
        setToast(`Unlocks in phase ${t.phaseMin}`);
        return;
      }
      const hit = overlapsBlocked(x, y, t.w, t.h);
      if (hit) {
        setToast(`Cannot place on ${hit}`);
        return;
      }
      if (x + t.w > W || y + t.h > H) {
        setToast("Out of bounds");
        return;
      }
      placeItem(selectedTypeId, x, y);
      return;
    }

    const hit = [...items]
      .reverse()
      .find((it) => {
        const t = getPlaceable(it.typeId);
        if (!t) return false;
        const w = it.rot === 90 ? t.h : t.w;
        const h = it.rot === 90 ? t.w : t.h;
        return x >= it.x && x < it.x + w && y >= it.y && y < it.y + h;
      });
    if (hit) {
      setSelectedItemId(hit.id);
      setDragId(hit.id);
      setSelectedType(null);
    } else {
      setSelectedItemId(null);
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget;
    const c = cellFromClient(e.clientX, e.clientY, el);
    setHover(c);
    if (dragId) {
      const item = items.find((i) => i.id === dragId);
      if (!item) return;
      const t = getPlaceable(item.typeId);
      if (!t) return;
      const w = item.rot === 90 ? t.h : t.w;
      const h = item.rot === 90 ? t.w : t.h;
      const nx = Math.max(0, Math.min(W - w, c.x));
      const ny = Math.max(0, Math.min(H - h, c.y));
      if (!overlapsBlocked(nx, ny, w, h)) moveItem(dragId, nx, ny);
    }
  }

  function onPointerUp() {
    setDragId(null);
  }

  const cats: (PlaceCategory | "all")[] = [
    "all",
    "perimeter",
    "access",
    "welfare",
    "temporary-works",
    "logistics",
    "services",
    "emergency",
    "inspection",
  ];

  const filtered = PLACEABLES.filter((p) => {
    if (p.phaseMin > phase) return false;
    if (category !== "all" && p.category !== category) return false;
    if (p.requiredFor && p.requiredFor !== "all") {
      if (!p.requiredFor.includes(scenario.id)) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-3 min-h-0 flex-1">
      <div className="lg:w-64 shrink-0 flex flex-col gap-2 max-h-[42vh] lg:max-h-none overflow-hidden">
        <div className="flex flex-wrap gap-1">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "text-[11px] font-semibold px-2 py-1 rounded-full border transition-colors",
                category === c
                  ? "bg-primary text-primary-fg border-primary"
                  : "bg-surface text-muted border-border hover:border-primary/40",
              )}
            >
              {c === "all" ? "All" : CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filtered.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedType(p.id);
                setSelectedItemId(null);
              }}
              className={cn(
                "w-full text-left rounded-[var(--radius-md)] border px-2.5 py-2 transition-all",
                selectedTypeId === p.id
                  ? "border-primary bg-primary/10 ring-2 ring-primary/25"
                  : "border-border bg-surface hover:border-primary/40 card-elevated",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-8 rounded-lg flex items-center justify-center text-sm shrink-0 shadow-sm"
                  style={{ background: p.color }}
                >
                  {p.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-fg truncate">{p.name}</div>
                  <div className="text-[10px] text-subtle">
                    {p.w}×{p.h}m · Regs {p.regs.join(",")}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSelectedType(null);
              setSelectedItemId(null);
            }}
          >
            <MousePointer2 className="size-3.5" /> Select
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={!selectedItemId}
            onClick={() => selectedItemId && rotateItem(selectedItemId)}
          >
            <RotateCw className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={!selectedItemId}
            onClick={() => {
              if (selectedItemId) {
                removeItem(selectedItemId);
                setSelectedItemId(null);
              }
            }}
          >
            <Trash2 className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setScale((s) => Math.min(1.6, s + 0.15))}
          >
            <ZoomIn className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setScale((s) => Math.max(0.7, s - 0.15))}
          >
            <ZoomOut className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 min-w-0 overflow-auto rounded-[var(--radius-xl)] border-2 border-border bg-sky/20 p-2 card-float">
        <canvas
          ref={canvasRef}
          className="touch-none mx-auto rounded-lg shadow-md max-w-full"
          style={{ width: cssW, height: cssH, maxWidth: "100%" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            setHover(null);
            setDragId(null);
          }}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge tone="info">Drag tiles · green = ok · red = blocked</Badge>
          {selectedTypeId && (
            <Badge tone="success">
              Placing: {getPlaceable(selectedTypeId)?.name}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
