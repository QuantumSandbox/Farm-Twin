import { useTranslation } from "react-i18next";
import { useFarmStore } from "../store/useFarmStore";
import RecommendationCard from "../components/RecommendationCard";

export default function Advisory() {
  const { t } = useTranslation();
  const recs = useFarmStore((s) => s.recs);
  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-bold text-slate-800 px-1">{t("advisory.title")}</h1>
      {recs.length === 0 ? (
        <div className="card text-sm text-slate-400">{t("advisory.empty")}</div>
      ) : (
        recs.map((r) => <RecommendationCard key={r.id} rec={r} />)
      )}
    </div>
  );
}
