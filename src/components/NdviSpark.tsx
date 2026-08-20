import { useTranslation } from "react-i18next";
import { Leaf } from "lucide-react";
import { FarmState } from "../engine/twin";

export default function NdviSpark({ twin }: { twin: FarmState }) {
  const { t } = useTranslation();
  const v = twin.satellite.ndvi;
  const pct = Math.round(v * 100);
  const color = v < 0.45 ? "#dc2626" : v < 0.6 ? "#f59e0b" : "#16a34a";
  return (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-3">
        {t("dashboard.ndvi")}
      </div>
      <div className="flex items-center gap-4">
        <Leaf size={28} style={{ color }} />
        <div className="flex-1">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">0</span>
            <span className="font-semibold" style={{ color }}>
              {v.toFixed(2)}
            </span>
            <span className="text-slate-400">1</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, background: color }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {v < 0.45 ? "Stressed canopy" : v < 0.6 ? "Moderate vigor" : "Healthy canopy"}
          </div>
        </div>
      </div>
    </div>
  );
}
