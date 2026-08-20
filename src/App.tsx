import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LayoutDashboard, Lightbulb, LineChart, MessageSquare } from "lucide-react";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Advisory from "./pages/Advisory";
import Trends from "./pages/Trends";
import Feedback from "./pages/Feedback";
import { useFarmStore } from "./store/useFarmStore";

type Tab = "dashboard" | "advisory" | "trends" | "feedback";

const TABS: { key: Tab; icon: any; labelKey: string }[] = [
  { key: "dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
  { key: "advisory", icon: Lightbulb, labelKey: "nav.advisory" },
  { key: "trends", icon: LineChart, labelKey: "nav.trends" },
  { key: "feedback", icon: MessageSquare, labelKey: "nav.feedback" },
];

export default function App() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("dashboard");
  const init = useFarmStore((s) => s.init);
  const liveSim = useFarmStore((s) => s.liveSim);
  const tick = useFarmStore((s) => s.tick);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (!liveSim) return;
    const id = setInterval(() => tick(), 4000);
    return () => clearInterval(id);
  }, [liveSim, tick]);

  return (
    <div className="min-h-full flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-5 pb-24">
        {tab === "dashboard" && <Dashboard />}
        {tab === "advisory" && <Advisory />}
        {tab === "trends" && <Trends />}
        {tab === "feedback" && <Feedback />}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-20 border-t border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-5xl grid grid-cols-4">
          {TABS.map((tb) => {
            const Icon = tb.icon;
            const active = tab === tb.key;
            return (
              <button
                key={tb.key}
                onClick={() => setTab(tb.key)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  active ? "text-leaf-700" : "text-slate-400"
                }`}
              >
                <Icon size={20} />
                {t(tb.labelKey)}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
