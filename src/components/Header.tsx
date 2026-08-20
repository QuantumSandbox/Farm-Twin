import { useTranslation } from "react-i18next";
import { Leaf, Activity } from "lucide-react";
import SyncIndicator from "./SyncIndicator";
import LangSwitch from "./LangSwitch";
import { useFarmStore } from "../store/useFarmStore";

export default function Header() {
  const { t } = useTranslation();
  const liveSim = useFarmStore((s) => s.liveSim);
  return (
    <header className="sticky top-0 z-20 backdrop-blur bg-white/80 border-b border-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-leaf-600 flex items-center justify-center">
            <Leaf size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-slate-800 leading-tight">
              {t("app.title")}
            </div>
            <div className="text-[11px] text-slate-400 leading-tight hidden sm:block">
              {t("app.subtitle")}
            </div>
          </div>
          {liveSim && (
            <span className="chip bg-leaf-100 text-leaf-700 ml-1">
              <Activity size={12} className="animate-pulse" /> LIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <SyncIndicator />
          </div>
          <LangSwitch />
        </div>
      </div>
      <div className="sm:hidden px-4 pb-2">
        <SyncIndicator />
      </div>
    </header>
  );
}
