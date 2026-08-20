import { useTranslation } from "react-i18next";
import { Sprout } from "lucide-react";
import { FarmState } from "../engine/twin";
import { getProfile } from "../engine/crops";

const STAGE_EMOJI: Record<string, string> = {
  Sowing: "🌱",
  Vegetative: "🌿",
  Flowering: "🌾",
  Harvest: "🏆",
};

export default function CropStageHero({ twin }: { twin: FarmState }) {
  const { t } = useTranslation();
  const crop = getProfile(twin.crop);
  return (
    <div className="card bg-gradient-to-br from-leaf-600 to-leaf-700 text-white relative overflow-hidden">
      <div className="absolute -right-6 -top-6 text-[7rem] opacity-15 select-none">
        {STAGE_EMOJI[twin.cropStage] ?? "🌾"}
      </div>
      <div className="flex items-center gap-2 text-leaf-50/90 text-sm">
        <Sprout size={16} />
        {t("dashboard.cropStage")}
      </div>
      <div className="mt-2 flex items-end gap-3">
        <span className="text-3xl">{crop.emoji}</span>
        <div>
          <div className="text-2xl font-bold leading-tight">{twin.cropStage}</div>
          <div className="text-leaf-50/90 text-sm">
            {crop.label} · {twin.location.district}
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="bg-white/10 rounded-lg py-2">
          <div className="text-xs text-leaf-50/80">pH</div>
          <div className="font-semibold">{twin.soil.ph}</div>
        </div>
        <div className="bg-white/10 rounded-lg py-2">
          <div className="text-xs text-leaf-50/80">N-P-K</div>
          <div className="font-semibold text-[13px]">
            {twin.soil.n}/{twin.soil.p}/{twin.soil.k}
          </div>
        </div>
        <div className="bg-white/10 rounded-lg py-2">
          <div className="text-xs text-leaf-50/80">Soil °C</div>
          <div className="font-semibold">{twin.soil.temperature}</div>
        </div>
      </div>
    </div>
  );
}
