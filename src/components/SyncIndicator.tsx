import { useTranslation } from "react-i18next";
import { Wifi, WifiOff, RefreshCw, CloudUpload } from "lucide-react";
import { useFarmStore } from "../store/useFarmStore";

function ago(iso: string): string {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  return `${Math.round(s / 3600)}h ago`;
}

export default function SyncIndicator() {
  const { t } = useTranslation();
  const online = useFarmStore((s) => s.online);
  const lastSynced = useFarmStore((s) => s.lastSynced);
  const pending = useFarmStore((s) => s.pending);

  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={`chip ${
          online ? "bg-leaf-100 text-leaf-700" : "bg-rose-100 text-rose-700"
        }`}
      >
        {online ? <Wifi size={13} /> : <WifiOff size={13} />}
        {online ? t("common.online") : t("common.offline")}
      </span>
      <span className="inline-flex items-center gap-1 text-slate-500">
        <RefreshCw size={12} />
        {t("common.sync")}: {ago(lastSynced)}
      </span>
      {pending > 0 && (
        <span className="chip bg-amber-100 text-amber-700">
          <CloudUpload size={13} />
          {t("common.pending", { count: pending })}
        </span>
      )}
    </div>
  );
}
