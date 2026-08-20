import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, Code2 } from "lucide-react";

export default function RuleTrace({ trace }: { trace: string[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-slate-100 pt-2 mt-1">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-600"
      >
        <Code2 size={13} />
        {t("common.ruleTrace")}
        <ChevronDown
          size={13}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <pre className="mt-2 bg-slate-900 text-slate-100 rounded-lg p-3 text-[11px] leading-relaxed overflow-x-auto">
          {trace.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </pre>
      )}
    </div>
  );
}
