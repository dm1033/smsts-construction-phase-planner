import { REGS, PLACEABLES } from "@/lib/cdm-data";
import { useGameStore, type PlacedItem } from "@/store/game-store";
import { cn } from "@/lib/utils";

function hasLayoutType(items: PlacedItem[], typeId: string) {
  return items.some(
    (i) =>
      i.typeId === typeId ||
      (typeId === "hoarding" &&
        (i.toolId === "timber-hoarding" ||
          i.toolId === "steel-hoarding" ||
          i.toolId === "temp-fence" ||
          i.toolId === "site-boundary")) ||
      (typeId === "ped-route" && i.toolId === "ped-walkway") ||
      (typeId === "vehicle-route" &&
        (i.toolId === "temp-road" ||
          i.toolId === "haul-road" ||
          i.toolId === "one-way" ||
          i.toolId === "two-way" ||
          i.toolId === "delivery-route")) ||
      (typeId === "emerg-route" && i.toolId === "emergency-route") ||
      (typeId === "gate" &&
        (i.toolId === "ped-gate" || i.toolId === "vehicle-gate")) ||
      (typeId === "exc-support" &&
        (i.toolId === "open-excavation" ||
          i.toolId === "trench" ||
          i.toolId === "trench-box" ||
          i.toolId === "basement-exc")) ||
      (typeId === "crane" && i.toolId === "crane-base") ||
      (typeId === "assembly" && i.toolId === "sign-assembly") ||
      (typeId === "fire-point" && i.toolId === "sign-fire") ||
      (typeId === "first-aid" && i.toolId === "sign-first-aid"),
  );
}

export function RegChecklist() {
  const items = useGameStore((s) => s.items);

  return (
    <div className="space-y-1 max-h-[280px] overflow-y-auto pr-1">
      {REGS.map((reg) => {
        const related = PLACEABLES.filter((p) => p.regs.includes(reg.n));
        let met =
          related.length === 0
            ? reg.n === 16 || reg.n === 21 || reg.n === 33
            : related.some((p) => hasLayoutType(items, p.id));
        if (reg.n === 13 || reg.n === 14) {
          met =
            hasLayoutType(items, "welfare-toilet") ||
            hasLayoutType(items, "induction") ||
            hasLayoutType(items, "welfare-canteen");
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
  const outcomes = useGameStore((s) => s.outcomes);
  const critical = PLACEABLES.filter((p) => p.critical && p.requiredFor === "all");
  const met = critical.filter((p) => hasLayoutType(items, p.id)).length;
  const pct = critical.length ? Math.round((met / critical.length) * 100) : 0;
  const critFails = outcomes.filter((o) => o.severity === "critical").length;
  return (
    <div className="text-xs text-muted">
      Critical layout elements:{" "}
      <span className="text-fg font-medium tabular-nums">
        {met}/{critical.length}
      </span>{" "}
      ({pct}%)
      {critFails > 0 && (
        <div className="mt-1 text-danger font-semibold">
          {critFails} critical spatial failure(s)
        </div>
      )}
      <div className="mt-1 text-[10px] text-subtle">
        Full score includes RAMS, justifications, sequencing and emergencies.
      </div>
    </div>
  );
}
