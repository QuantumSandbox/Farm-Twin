import { useTranslation } from "react-i18next";
import { CloudRain, Thermometer, Wind } from "lucide-react";
import { FarmState } from "../engine/twin";

export default function WeatherStrip({ twin }: { twin: FarmState }) {
  const { t } = useTranslation();
  const w = twin.weather;
  return (
    <div className="card">
      <div className="text-sm font-medium text-slate-500 mb-3">
        {t("dashboard.weather")}
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <CloudRain size={20} className="mx-auto text-sky2-500" />
          <div className="mt-1 text-lg font-bold text-slate-800">
            {w.rainfallForecastMm}
            <span className="text-xs font-normal text-slate-400"> mm</span>
          </div>
          <div className="text-[11px] text-slate-400">3-day rain</div>
        </div>
        <div>
          <Thermometer size={20} className="mx-auto text-rose-500" />
          <div className="mt-1 text-lg font-bold text-slate-800">
            {w.tempMax}
            <span className="text-xs font-normal text-slate-400">°C</span>
          </div>
          <div className="text-[11px] text-slate-400">max temp</div>
        </div>
        <div>
          <Wind size={20} className="mx-auto text-leaf-500" />
          <div className="mt-1 text-lg font-bold text-slate-800">
            {w.humidity}
            <span className="text-xs font-normal text-slate-400">%</span>
          </div>
          <div className="text-[11px] text-slate-400">humidity</div>
        </div>
      </div>
    </div>
  );
}
