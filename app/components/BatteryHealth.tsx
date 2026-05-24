import { Battery, BatteryCharging, AlertTriangle } from "lucide-react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { useSunTrac } from "../context/SunTracContext";
import "react-circular-progressbar/dist/styles.css";

export function BatteryHealth() {
  const { battery } = useSunTrac();

  const isCharging = battery.status === "charging";
  const isIsolated = battery.status === "isolated";
  const batteryLevel = battery.soc;

  const healthStatus = isIsolated 
    ? "Isolated" 
    : battery.soh > 90 
    ? "Excellent" 
    : battery.soh > 75 
    ? "Good" 
    : "Fair";

  const healthColor = isIsolated
    ? "#ef4444"
    : batteryLevel > 80 
    ? "#10b981" // emerald
    : batteryLevel > 40 
    ? "#eab308" // amber
    : "#f97316"; // orange

  // Capacity estimate: nominal 10.5 kWh capacity * SOC
  const remainingEnergyVal = (10.5 * (batteryLevel / 100)).toFixed(2);

  // Time remaining estimate: remaining energy / battery draw (in Watts)
  // Let's keep it simple and clean
  const getRemainingTime = () => {
    if (isIsolated) return "OFFLINE";
    if (isCharging) return "Charging...";
    if (battery.current === 0) return "Idle";
    
    // Discharging: capacity * SOC / draw
    const currentDrawPower = Math.abs(battery.voltage * battery.current);
    if (currentDrawPower < 10) return "Idle";
    
    const hrs = (Number(remainingEnergyVal) * 1000) / currentDrawPower;
    return `${hrs.toFixed(1)} hrs`;
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-800 p-6 flex flex-col justify-between h-full min-h-[350px]">
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-100">Battery Storage Management</h3>
          {isIsolated ? (
            <AlertTriangle className="text-red-400" size={24} />
          ) : isCharging ? (
            <BatteryCharging className="text-emerald-400 animate-pulse" size={24} />
          ) : (
            <Battery className="text-gray-400" size={24} />
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-2">
          <div style={{ width: 140, height: 140 }} className="flex-shrink-0">
            <CircularProgressbar
              value={isIsolated ? 0 : batteryLevel}
              text={isIsolated ? "OFF" : `${batteryLevel.toFixed(0)}%`}
              styles={buildStyles({
                pathColor: healthColor,
                textColor: "#f3f4f6",
                trailColor: "#1f2937",
                textSize: "18px",
              })}
            />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 w-full sm:w-auto">
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">Bus Status</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: isIsolated ? "#f87171" : "#34d399" }}>
                {healthStatus}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">Available Capacity</p>
              <p className="text-sm font-bold text-gray-200 mt-0.5">
                {isIsolated ? "0.00" : remainingEnergyVal} / 10.5 kWh
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">Internal Temp</p>
              <p className={`text-sm font-bold mt-0.5 ${battery.temp > 48 ? 'text-red-400' : 'text-gray-200'}`}>
                {battery.temp.toFixed(1)} °C
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">Remaining Runtime</p>
              <p className="text-sm font-bold text-gray-200 mt-0.5">
                {getRemainingTime()}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">State of Health (SoH)</p>
              <p className="text-sm font-bold text-gray-200 mt-0.5">
                {battery.soh}%
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 uppercase font-semibold">Charge Current</p>
              <p className="text-sm font-bold text-gray-200 mt-0.5">
                {battery.current.toFixed(2)} A
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 pt-3 border-t border-gray-800 text-[10px] text-gray-500 flex justify-between items-center">
        <span>Chemistry: Lithium Iron Phosphate (LiFePO4)</span>
        <span>Relay State: {isIsolated ? "De-coupled" : "Bus Coupled"}</span>
      </div>
    </div>
  );
}
