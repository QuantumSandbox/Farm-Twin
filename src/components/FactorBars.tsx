import { useTranslation } from "react-i18next";
import { Factor } from "../engine/advisory";

export default function FactorBars({ factors }: { factors: Factor[] }) {
  const { t } = useTranslation();
  const palette = ["#16a34a", "#0ea5e9", "#a16207", "#8b5cf6", "#f59e0b"];
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500 mb-2">
        {t("common.factors")}
      </div>
      <div className="flex flex-col gap-2">
        {factors.map((f, i) => (
          <div key={f.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-700">{f.label}</span>
              <span className="font-semibold text-slate-500">
                {Math.round(f.weight * 100)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.round(f.weight * 100)}%`,
                  background: palette[i % palette.length],
                }}
              />
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{f.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
