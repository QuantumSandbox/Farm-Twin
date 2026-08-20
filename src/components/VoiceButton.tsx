import { useTranslation } from "react-i18next";
import { Volume2 } from "lucide-react";
import { useState } from "react";

const VOICE_LANG: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  od: "en-IN", // Odia TTS may be unavailable; fall back to en voice
};

export default function VoiceButton({ text }: { text: string }) {
  const { t, i18n } = useTranslation();
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE_LANG[i18n.language] || "en-IN";
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  return (
    <button
      onClick={speak}
      title={t("common.voice")}
      className="inline-flex items-center gap-1 rounded-lg border border-leaf-200 bg-leaf-50 px-2.5 py-1.5 text-xs font-medium text-leaf-700 hover:bg-leaf-100"
    >
      <Volume2 size={14} className={speaking ? "animate-pulse" : ""} />
      {t("common.voice")}
    </button>
  );
}
