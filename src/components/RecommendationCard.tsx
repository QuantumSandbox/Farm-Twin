import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Droplets, FlaskConical, AlertTriangle, Sprout, ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";
import { Recommendation } from "../engine/advisory";
import { useFarmStore } from "../store/useFarmStore";
import ConfidenceRing from "./ConfidenceRing";
import FactorBars from "./FactorBars";
import CostBenefit from "./CostBenefit";
import RuleTrace from "./RuleTrace";
import VoiceButton from "./VoiceButton";

const ICONS = {
  irrigation: Droplets,
  nutrient: FlaskConical,
  risk: AlertTriangle,
  crop: Sprout,
};
const PRIORITY_COLOR = {
  high: "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-leaf-100 text-leaf-700",
};

export default function RecommendationCard({ rec }: { rec: Recommendation }) {
  const { t } = useTranslation();
  const pushFeedback = useFarmStore((s) => s.pushFeedback);
  const [voted, setVoted] = useState<null | boolean>(null);
  const [reason, setReason] = useState("");
  const [responded, setResponded] = useState(false);

  const Icon = ICONS[rec.type];

  return (
    <div className="card">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 rounded-xl bg-leaf-50 flex items-center justify-center shrink-0">
          <Icon size={22} className="text-leaf-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-800">{rec.title}</span>
            <span className={`chip ${PRIORITY_COLOR[rec.priority]}`}>
              {t(`advisory.priority.${rec.priority}`)}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">{rec.action}</p>
        </div>
        <ConfidenceRing value={rec.confidence} />
      </div>

      <div className="mt-4">
        <FactorBars factors={rec.factors} />
      </div>

      <div className="mt-4">
        <CostBenefit cb={rec.costBenefit} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <VoiceButton text={`${rec.title}. ${rec.action}`} />
        {voted === null ? (
          <>
            <button
              onClick={() => {
                pushFeedback(rec, true);
                setVoted(true);
                setResponded(true);
              }}
              className="btn-ghost text-xs text-leaf-700"
            >
              <ThumbsUp size={14} /> {t("common.followed")}
            </button>
            <button
              onClick={() => setVoted(false)}
              className="btn-ghost text-xs text-rose-600"
            >
              <ThumbsDown size={14} /> {t("common.notFollowed")}
            </button>
          </>
        ) : !responded ? (
          <div className="flex items-center gap-2 w-full">
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("common.reason")}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-leaf-400"
            />
            <button
              onClick={() => {
                pushFeedback(rec, false, reason);
                setResponded(true);
              }}
              className="btn-primary text-xs"
            >
              {t("common.submit")}
            </button>
          </div>
        ) : (
          <span className="chip bg-slate-100 text-slate-600">
            <ThumbsDown size={13} /> {t("common.notFollowed")}
          </span>
        )}
      </div>

      {responded && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-leaf-50 border border-leaf-100 p-3 text-xs text-leaf-800">
          <MessageCircle size={15} className="mt-0.5 text-leaf-600 shrink-0" />
          <span>
            {voted
              ? t("feedback.respFollowed")
              : t("feedback.respNotFollowed")}
          </span>
        </div>
      )}

      <RuleTrace trace={rec.ruleTrace} />
    </div>
  );
}
