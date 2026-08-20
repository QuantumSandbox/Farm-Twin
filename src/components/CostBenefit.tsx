import { useTranslation } from "react-i18next";
import { TrendingUp, IndianRupee } from "lucide-react";
import type { CostBenefit } from "../engine/advisory";
import { money } from "../engine/cost";

export default function CostBenefit({ cb }: { cb: CostBenefit }) {
  const { t } = useTranslation();
  const positive = cb.net >= 0;
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
        <IndianRupee size={14} />
        {t("common.costBenefit")}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-[11px] text-slate-400">Cost</div>
          <div className="font-semibold text-slate-700">{money(cb.cost)}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">Benefit</div>
          <div className="font-semibold text-slate-700">{money(cb.benefit)}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">Net</div>
          <div
            className={`font-semibold ${
              positive ? "text-leaf-700" : "text-rose-600"
            }`}
          >
            {money(cb.net)}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        <TrendingUp size={13} className="text-leaf-600" />
        <span>
          ≈ {money(cb.perAcreNet)} {t("units.perAcre")} · {cb.summary}
        </span>
      </div>
    </div>
  );
}
