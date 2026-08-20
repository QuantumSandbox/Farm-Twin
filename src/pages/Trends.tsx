import { useTranslation } from "react-i18next";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { useFarmStore } from "../store/useFarmStore";

function fmt(iso: string) {
  const d = new Date(iso);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function Trends() {
  const { t } = useTranslation();
  const history = useFarmStore((s) => s.history);

  const moisture = history.moisture.map((p) => ({ t: fmt(p.t), v: p.value }));
  const ndvi = history.ndvi.map((p) => ({ t: fmt(p.t), v: p.value }));
  const temp = history.tempMax.map((p) => ({ t: fmt(p.t), v: p.value }));

  const ChartCard = ({
    title,
    data,
    color,
    domain,
  }: {
    title: string;
    data: { t: string; v: number }[];
    color: string;
    domain?: [number, number];
  }) => (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-3">{title}</div>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ left: -20, right: 8, top: 4 }}>
          <defs>
            <linearGradient id={title} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="#94a3b8" />
          <YAxis
            domain={domain ?? ["auto", "auto"]}
            tick={{ fontSize: 10 }}
            stroke="#94a3b8"
          />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 12, border: "none" }}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${title})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-bold text-slate-800 px-1">{t("trends.title")}</h1>
      <ChartCard title={t("trends.moisture")} data={moisture} color="#0ea5e9" />
      <ChartCard title={t("trends.ndvi")} data={ndvi} color="#16a34a" />
      <ChartCard
        title={t("trends.temp")}
        data={temp}
        color="#f43f5e"
      />
    </div>
  );
}
