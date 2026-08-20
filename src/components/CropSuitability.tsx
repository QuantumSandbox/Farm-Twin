import { useTranslation } from "react-i18next";
import { useFarmStore } from "../store/useFarmStore";
import { rankCrops } from "../engine/crops";

export default function CropSuitability() {
  const { t } = useTranslation();
  const twin = useFarmStore((s) => s.twin);
  const ranked = rankCrops(twin);

  return (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-3">
        {t("dashboard.suitability")}
      </div>
      <div className="flex flex-col gap-2.5">
        {ranked.map(({ crop, score }) => {
          const pct = Math.round(score * 100);
          const active = crop.id === twin.crop;
          const color =
            pct >= 70 ? "#16a34a" : pct >= 50 ? "#f59e0b" : "#dc2626";
          return (
            <div key={crop.id}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700">
                  <span className="mr-1">{crop.emoji}</span>
                  {crop.label}
                  {active && (
                    <span className="ml-1.5 chip bg-leaf-100 text-leaf-700">
                      {t("dashboard.current")}
                    </span>
                  )}
                </span>
                <span className="font-semibold" style={{ color }}>
                  {pct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
