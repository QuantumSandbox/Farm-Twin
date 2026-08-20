import { useTranslation } from "react-i18next";
import { useFarmStore } from "../store/useFarmStore";
import { SCENARIOS } from "../engine/scenarios";

export default function ScenarioPicker() {
  const { t } = useTranslation();
  const loadScenario = useFarmStore((s) => s.loadScenario);
  const liveSim = useFarmStore((s) => s.liveSim);
  const setLiveSim = useFarmStore((s) => s.setLiveSim);

  return (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-2">
        {t("dashboard.scenario")}
      </div>
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => loadScenario(s.key)}
            title={s.description}
            className="btn-ghost text-xs"
          >
            {s.label}
          </button>
        ))}
        <button
          onClick={() => setLiveSim(!liveSim)}
          className={`btn text-xs ${
            liveSim ? "bg-leaf-600 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          {t("common.live")}: {liveSim ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}
