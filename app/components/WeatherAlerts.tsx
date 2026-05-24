import { Cloud, Sun, Wind, Droplets, CloudSun, Eye } from "lucide-react";
import { useSunTrac } from "../context/SunTracContext";

export function WeatherAlerts() {
  const { solarIrradiance, ambientTemp } = useSunTrac();

  // Derive weather state from solarIrradiance slider
  const getWeatherData = () => {
    if (solarIrradiance > 900) {
      return {
        condition: "Clear Sky",
        humidity: Math.max(15, 45 - (ambientTemp - 30) * 2), // lower humidity at high temp
        windSpeed: 8,
        forecast: "Optimal solar production expected",
        icon: Sun,
        color: "text-yellow-400",
        bgColor: "bg-yellow-500/10"
      };
    } else if (solarIrradiance > 600) {
      return {
        condition: "Scatter Clouds",
        humidity: Math.min(80, 50 + (ambientTemp - 30)),
        windSpeed: 12,
        forecast: "Normal operations. Minor tracking loss.",
        icon: CloudSun,
        color: "text-amber-400",
        bgColor: "bg-amber-500/10"
      };
    } else if (solarIrradiance > 250) {
      return {
        condition: "Overcast",
        humidity: 68,
        windSpeed: 16,
        forecast: "Cloud coverage reducing output by 40-60%.",
        icon: Cloud,
        color: "text-blue-400",
        bgColor: "bg-blue-500/10"
      };
    } else {
      return {
        condition: "Dense Cover / Dusk",
        humidity: 85,
        windSpeed: 20,
        forecast: "Critical irradiance drop. Battery bank discharging.",
        icon: Cloud,
        color: "text-gray-400",
        bgColor: "bg-gray-800/20"
      };
    }
  };

  const weather = getWeatherData();
  const WeatherIcon = weather.icon;

  return (
    <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-800 p-6 flex flex-col justify-between h-full min-h-[350px]">
      <div>
        <h3 className="text-lg font-bold text-gray-100 mb-4">Local Weather Station</h3>

        <div className="flex items-center gap-4 mb-6">
          <div className={`p-4 rounded-full ${weather.bgColor}`}>
            <WeatherIcon className={weather.color} size={32} />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-gray-100">{ambientTemp}°C</p>
            <p className="text-sm font-semibold text-gray-400 mt-0.5">{weather.condition}</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-400">
              <Droplets size={16} className="text-blue-400" />
              <span className="text-xs">Relative Humidity</span>
            </div>
            <span className="text-sm font-bold text-gray-200">{weather.humidity.toFixed(0)}%</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-400">
              <Wind size={16} className="text-teal-400" />
              <span className="text-xs">Anemometer Wind Speed</span>
            </div>
            <span className="text-sm font-bold text-gray-200">{weather.windSpeed} km/h</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-400">
              <Eye size={16} className="text-purple-400" />
              <span className="text-xs">Atmospheric Visibility</span>
            </div>
            <span className="text-sm font-bold text-gray-200">{solarIrradiance > 600 ? "10 km" : "6 km"}</span>
          </div>
        </div>
      </div>

      <div className={`p-4 rounded-xl border border-blue-500/10 bg-blue-500/5`}>
        <p className="text-xs text-blue-400 flex items-center gap-2 leading-relaxed">
          <WeatherIcon size={14} className="flex-shrink-0" />
          <span>{weather.forecast}</span>
        </p>
      </div>
    </div>
  );
}
