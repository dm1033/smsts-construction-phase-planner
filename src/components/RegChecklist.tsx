import { REGS, getPlaceable, PLACEABLES } from "@/lib/cdm-data";
import { useGameStore } from "@/store/game-store";
import { cn } from "@/lib/utils";

export function RegChecklist() {
  const items = useGameStore((s) => s.items);
  const placedTypes = new Set(items.map((i) => i.typeId));

  return (
    <div className="space-y-1 max-h-[280px] overflow-y-auto pr-1">
      {REGS.map((reg) => {
        const related = PLACEABLES.filter((p) => p.regs.includes(reg.n));
        let met =
          related.length === 0
            ? reg.n === 16 || reg.n === 21 || reg.n === 33
            : related.some((p) => placedTypes.has(p.id));
        if (reg.n === 13 || reg.n === 14) {
          met =
            placedTypes.has("welfare-toilet") ||
            placedTypes.has("induction") ||
            placedTypes.has("welfare-canteen");
        }
        return (
          <div
            key={reg.n}
            className={cn(
              "flex items-start gap-2 rounded-md px-2 py-1.5 text-xs border",
              met
                ? "border-success/25 bg-success/10 text-fg"
                : "border-border bg-surface-2 text-muted",
            )}
          >
            <span
              className={cn(
                "mt-0.5 size-2 rounded-full shrink-0",
                met ? "bg-success" : "bg-subtle",
              )}
            />
            <div className="min-w-0">
              <div className="font-medium text-fg">
                Reg {reg.n} · {reg.short}
              </div>
              <div className="text-[10px] text-subtle truncate">
                {related.length
                  ? related
                      .map((p) => p.name)
                      .slice(0, 2)
                      .join(", ")
                  : reg.title}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LiveScorePreview() {
  const items = useGameStore((s) => s.items);
  const critical = PLACEABLES.filter((p) => p.critical && p.requiredFor === "all");
  const met = critical.filter((p) => items.some((i) => i.typeId === p.id)).length;
  const pct = Math.round((met / critical.length) * 100);
  return (
    <div className="text-xs text-muted">
      Critical layout elements:{" "}
      <span className="text-fg font-medium tabular-nums">
        {met}/{critical.length}
      </span>{" "}
      ({pct}%)
      <div className="mt-1 text-[10px] text-subtle">
        Full score includes RAMS, justifications, sequencing and emergencies.
      </div>
    </div>
  );
}

// silence unused import if tree-shaken oddly
void getPlaceable;
