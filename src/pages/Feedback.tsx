import { useTranslation } from "react-i18next";
import { useFarmStore, acceptanceRate } from "../store/useFarmStore";
import { ThumbsUp, ThumbsDown, Brain } from "lucide-react";

function ago(iso: string): string {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 60 / 1000);
  return s < 1 ? "just now" : `${s}m ago`;
}

export default function Feedback() {
  const { t } = useTranslation();
  const feedback = useFarmStore((s) => s.feedback);
  const trust = useFarmStore((s) => s.trust);
  const acc = acceptanceRate(feedback);

  const trustPct = Math.round(trust * 100);

  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-bold text-slate-800 px-1">{t("feedback.title")}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="text-sm font-medium text-slate-500 mb-2">
            {t("feedback.trust")}
          </div>
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${(trustPct / 100) * 97.4} 97.4`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-base font-bold text-leaf-700">{trustPct}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-leaf-700">
              <Brain size={20} />
              <span className="text-sm">{t("feedback.learning")}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="text-sm font-medium text-slate-500 mb-2">
            {t("feedback.acceptance")}
          </div>
          <div className="text-3xl font-bold text-slate-800">
            {Math.round(acc * 100)}%
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {feedback.length} responses recorded
          </div>
        </div>
      </div>

      <div className="card">
        <div className="text-sm font-medium text-slate-500 mb-3">
          {t("feedback.recent")}
        </div>
        {feedback.length === 0 ? (
          <div className="text-sm text-slate-400">
            No responses yet — use 👍 / 👎 on the Advisory screen.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {[...feedback].reverse().slice(0, 12).map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-3 border-b border-slate-50 pb-2 last:border-0"
              >
                {f.followed ? (
                  <ThumbsUp size={16} className="text-leaf-600" />
                ) : (
                  <ThumbsDown size={16} className="text-rose-500" />
                )}
                <div className="flex-1">
                  <div className="text-sm text-slate-700 capitalize">
                    {f.recType} · {f.followed ? t("common.followed") : t("common.notFollowed")}
                  </div>
                  {f.reason && (
                    <div className="text-xs text-slate-400">{f.reason}</div>
                  )}
                  <div className="text-[11px] text-leaf-700 mt-0.5">
                    {f.followed
                      ? t("feedback.respFollowed")
                      : t("feedback.respNotFollowed")}
                  </div>
                </div>
                <div className="text-xs text-slate-300">{ago(f.at)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
