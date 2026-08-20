import { useTranslation } from "react-i18next";
import { Droplets } from "lucide-react";
import { FarmState } from "../engine/twin";
import { getProfile } from "../engine/crops";

export default function SoilGauge({ twin }: { twin: FarmState }) {
  const { t } = useTranslation();
  const v = twin.soil.moisture;
  const opt = getProfile(twin.crop).optimalMoisture[twin.cropStage];
  const pct = Math.min(100, v);
  const inRange = v >= opt - 8 && v <= opt + 15;
  const color = inRange ? "#16a34a" : v < opt - 8 ? "#0284c7" : "#f59e0b";

  return (
    <div className="card flex flex-col">
      <div className="flex items-center gap-2 text-slate-500 mb-2">
        <Droplets size={16} className="text-sky2-500" />
        <span className="text-sm font-medium">{t("dashboard.soilMoisture")}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24">
          <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke={color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * 97.4} 97.4`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-slate-800">{v}%</span>
          </div>
        </div>
        <div className="text-sm text-slate-500">
          <div>
            Optimal: <span className="font-semibold text-slate-700">{opt}%</span>
          </div>
          <div className="mt-1">
            Status:{" "}
            <span
              className="font-semibold"
              style={{ color }}
            >
              {inRange ? "Healthy" : v < opt - 8 ? "Deficit" : "High"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
