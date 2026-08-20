import { useTranslation } from "react-i18next";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { FarmState } from "../engine/twin";

export default function RiskBadges({ twin }: { twin: FarmState }) {
  const { t } = useTranslation();
  const risks: string[] = [];
  if (twin.satellite.ndvi < 0.45 && twin.weather.tempMax > 35)
    risks.push(t("risk.drought"));
  if (
    twin.weather.humidity > 80 &&
    twin.weather.tempMax >= 28 &&
    twin.weather.tempMax <= 34 &&
    twin.cropStage === "Flowering"
  )
    risks.push(t("risk.pest"));

  return (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-3">
        {t("dashboard.risks")}
      </div>
      {risks.length === 0 ? (
        <div className="flex items-center gap-2 text-leaf-700 bg-leaf-50 rounded-xl px-3 py-2.5">
          <ShieldCheck size={18} />
          <span className="text-sm font-medium">{t("dashboard.noRisk")}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {risks.map((r) => (
            <div
              key={r}
              className="flex items-center gap-2 text-rose-700 bg-rose-50 rounded-xl px-3 py-2.5"
            >
              <AlertTriangle size={18} />
              <span className="text-sm font-medium">{r}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
