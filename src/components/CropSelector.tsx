import { useTranslation } from "react-i18next";
import { Sprout } from "lucide-react";
import { useFarmStore } from "../store/useFarmStore";
import { CROPS } from "../engine/crops";

export default function CropSelector() {
  const { t } = useTranslation();
  const setCrop = useFarmStore((s) => s.setCrop);
  const current = useFarmStore((s) => s.twin.crop);

  return (
    <div className="card">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-3">
        <Sprout size={16} className="text-leaf-600" />
        {t("dashboard.changeCrop")}
      </div>
      <div className="flex flex-wrap gap-2">
        {CROPS.map((c) => {
          const active = c.id === current;
          return (
            <button
              key={c.id}
              onClick={() => setCrop(c.id)}
              className={`btn text-xs ${
                active
                  ? "bg-leaf-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <span>{c.emoji}</span>
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
