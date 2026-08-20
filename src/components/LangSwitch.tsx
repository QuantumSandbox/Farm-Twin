import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { useFarmStore } from "../store/useFarmStore";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "od", label: "ଓଡ଼ିଆ" },
];

export default function LangSwitch() {
  const { i18n, t } = useTranslation();
  return (
    <label className="inline-flex items-center gap-2 text-xs text-slate-600">
      <Languages size={15} className="text-leaf-600" />
      <span className="sr-only">{t("common.language")}</span>
      <select
        value={i18n.language}
        onChange={(e) => {
          i18n.changeLanguage(e.target.value);
          localStorage.setItem("farmtwin-lang", e.target.value);
        }}
        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-leaf-400"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
