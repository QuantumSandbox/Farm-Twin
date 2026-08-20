import { useFarmStore } from "../store/useFarmStore";
import CropStageHero from "../components/CropStageHero";
import SoilGauge from "../components/SoilGauge";
import WeatherStrip from "../components/WeatherStrip";
import Ndvi from "../components/NdviSpark";
import RiskBadges from "../components/RiskBadges";
import ScenarioPicker from "../components/ScenarioPicker";
import CropSelector from "../components/CropSelector";
import CropSuitability from "../components/CropSuitability";

export default function Dashboard() {
  const twin = useFarmStore((s) => s.twin);
  return (
    <div className="grid gap-4">
      <CropStageHero twin={twin} />
      <CropSelector />
      <div className="grid gap-4 sm:grid-cols-2">
        <SoilGauge twin={twin} />
        <WeatherStrip twin={twin} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Ndvi twin={twin} />
        <RiskBadges twin={twin} />
      </div>
      <CropSuitability />
      <ScenarioPicker />
    </div>
  );
}
