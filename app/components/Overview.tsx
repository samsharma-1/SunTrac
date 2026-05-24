import { useEffect, useState } from "react";
import { LiveChart } from "./LiveChart";
import { BatteryHealth } from "./BatteryHealth";
import { FaultAlerts } from "./FaultAlerts";
import { WeatherAlerts } from "./WeatherAlerts";
import { StatsCard } from "./StatsCard";
import { useSunTrac } from "../context/SunTracContext";
import { 
  Zap, 
  TrendingUp, 
  Gauge, 
  ThermometerSun, 
  Activity, 
  RefreshCw, 
  AlertOctagon,
  Unlock,
  Lock,
  Cpu
} from "lucide-react";

export function Overview() {
  const {
    panels,
    battery,
    inverter,
    load,
    overallPower,
    overallEfficiency,
    autoIsolation,
    optimalTiltX,
    optimalTiltY,
    tiltAngleX,
    tiltAngleY,
    toggleRelay,
    resetRelays
  } = useSunTrac();

  const [voltageHistory, setVoltageHistory] = useState<Array<{ time: string; value: number }>>([]);
  const [currentHistory, setCurrentHistory] = useState<Array<{ time: string; value: number }>>([]);
  const [temperatureHistory, setTemperatureHistory] = useState<Array<{ time: string; value: number }>>([]);

  // Calculate panel averages
  const activePanels = panels.filter(p => !p.isIsolated);
  const avgVoltage = activePanels.length > 0 
    ? activePanels.reduce((sum, p) => sum + p.voltage, 0) / activePanels.length 
    : 0;
  const totalCurrent = activePanels.reduce((sum, p) => sum + p.current, 0);
  const avgTemp = activePanels.length > 0 
    ? activePanels.reduce((sum, p) => sum + p.temp, 0) / activePanels.length 
    : 0;

  // Append new data to history graphs
  useEffect(() => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    setVoltageHistory((prev) => {
      const updated = [...prev, { time: timeStr, value: avgVoltage }];
      return updated.slice(-20);
    });

    setCurrentHistory((prev) => {
      const updated = [...prev, { time: timeStr, value: totalCurrent }];
      return updated.slice(-20);
    });

    setTemperatureHistory((prev) => {
      const updated = [...prev, { time: timeStr, value: avgTemp }];
      return updated.slice(-20);
    });
  }, [avgVoltage, totalCurrent, avgTemp]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-900/40 backdrop-blur-md border border-gray-800 p-6 rounded-2xl">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2 bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">
            SunTrac-AI Control Center
          </h2>
          <p className="text-gray-400 text-sm">
            Neural Anomaly Detection & Self-Healing Microgrid Analytics
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border ${
            autoIsolation 
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
          }`}>
            <span className={`w-2 h-2 rounded-full ${autoIsolation ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            {autoIsolation ? "AI Auto-Isolation Enabled" : "Manual Override Mode"}
          </div>
          <button 
            onClick={resetRelays}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 active:scale-95 transition text-gray-900 font-semibold px-4 py-2 rounded-xl text-xs shadow-lg shadow-yellow-500/10"
          >
            <RefreshCw size={14} className="animate-spin-slow" />
            Reset All Relays
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Avg Solar Voltage"
          value={`${avgVoltage.toFixed(1)} V`}
          icon={Gauge}
          trend={avgVoltage > 0 ? "Normal" : "Array Isolated"}
          color={avgVoltage > 0 ? "blue" : "red"}
        />
        <StatsCard
          title="Solar Current"
          value={`${totalCurrent.toFixed(1)} A`}
          icon={Zap}
          trend={totalCurrent > 0 ? "Active" : "No Draw"}
          color={totalCurrent > 0 ? "yellow" : "red"}
        />
        <StatsCard
          title="Total Power Output"
          value={`${overallPower.toFixed(0)} W`}
          icon={TrendingUp}
          trend={`${overallEfficiency.toFixed(0)}% Eff`}
          color={overallPower > 0 ? "green" : "red"}
        />
        <StatsCard
          title="Avg Array Temp"
          value={`${avgTemp.toFixed(1)} °C`}
          icon={ThermometerSun}
          trend={avgTemp > 50 ? "High Temp" : "Optimal"}
          color={avgTemp > 50 ? "red" : "blue"}
        />
      </div>

      {/* Interactive Microgrid Energy Flow Schematic */}
      <div className="bg-gray-900/50 backdrop-blur-md border border-gray-800 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-gray-100 mb-6 flex items-center gap-2">
          <Cpu className="text-yellow-500" size={20} />
          Interactive Microgrid Schematic & Relay Controls
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch relative">
          
          {/* Section 1: Solar Array (4 panels with relays) */}
          <div className="lg:col-span-2 bg-gray-950/50 border border-gray-800/80 p-4 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-500">1. Solar Panel Array</span>
                <span className="text-[10px] text-gray-500">Parallel Topology</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {panels.map((panel) => (
                  <div 
                    key={panel.id}
                    className={`p-3 rounded-lg border transition-all ${
                      panel.isIsolated 
                        ? "bg-red-500/5 border-red-500/20 opacity-60" 
                        : "bg-gray-900/80 border-gray-800 hover:border-yellow-500/40"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-gray-300">{panel.name}</span>
                      <button
                        onClick={() => toggleRelay(panel.id)}
                        title={panel.isIsolated ? "Reconnect Panel" : "Isolate Panel"}
                        className={`p-1.5 rounded-md transition-all ${
                          panel.isIsolated 
                            ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" 
                            : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                        }`}
                      >
                        {panel.isIsolated ? <Lock size={12} /> : <Unlock size={12} />}
                      </button>
                    </div>
                    {panel.isIsolated ? (
                      <div className="py-2 text-center text-xs font-bold text-red-400 uppercase tracking-widest">
                        Isolated
                      </div>
                    ) : (
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between"><span className="text-gray-500">Volt:</span><span className="text-gray-300">{panel.voltage}V</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Current:</span><span className="text-gray-300">{panel.current}A</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Temp:</span><span className={`font-semibold ${panel.temp > 55 ? 'text-red-400 font-bold' : 'text-gray-300'}`}>{panel.temp}°C</span></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] text-gray-400 leading-relaxed flex items-start gap-1">
              <span className="text-yellow-500 font-bold">Tip:</span>
              <span>Click lock/unlock icons to manually toggle relay isolation. Turn on hotspot simulation in Settings to test auto-trigger.</span>
            </div>
          </div>

          {/* Section 2: Charge Controller */}
          <div className="flex flex-col items-center justify-center bg-gray-950/50 border border-gray-800/80 p-4 rounded-xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-4">2. Charge Controller</span>
            <div className="w-16 h-16 rounded-full bg-blue-500/10 border-2 border-blue-500/30 flex items-center justify-center mb-3">
              <Activity className={`w-8 h-8 text-blue-400 ${overallPower > 0 ? 'animate-pulse' : ''}`} />
            </div>
            <div className="text-xs space-y-1">
              <p className="text-gray-400">MPPT Active</p>
              <p className="text-lg font-bold text-white">{(overallPower * 0.96).toFixed(0)} W</p>
              <p className="text-[10px] text-gray-500">96% Conversion Eff</p>
            </div>
          </div>

          {/* Section 3: Storage (Battery Bank) */}
          <div className={`flex flex-col justify-between bg-gray-950/50 border p-4 rounded-xl ${
            battery.status === "isolated" 
              ? "border-red-500/20" 
              : "border-gray-800/80"
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">3. Battery Bank</span>
                <span className={`w-2 h-2 rounded-full ${
                  battery.status === "isolated" ? "bg-red-400" : "bg-emerald-400"
                }`}></span>
              </div>
              
              {battery.status === "isolated" ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <AlertOctagon className="text-red-400 w-10 h-10 mb-2" />
                  <p className="text-xs text-red-400 font-bold uppercase">Thermal Isolation</p>
                  <p className="text-[10px] text-gray-500 mt-1">Bus Relay Open</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative pt-1">
                    <div className="flex mb-1 items-center justify-between text-xs">
                      <span className="text-gray-400">SOC (Charge)</span>
                      <span className="font-semibold text-emerald-400">{battery.soc.toFixed(1)}%</span>
                    </div>
                    <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-800">
                      <div 
                        style={{ width: `${battery.soc}%` }} 
                        className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                          battery.soc < 20 ? "bg-red-500" : battery.soc < 50 ? "bg-yellow-500" : "bg-emerald-500"
                        }`}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-gray-500">Voltage:</span><span className="text-gray-300">{battery.voltage}V</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Current:</span><span className={`font-semibold ${battery.current < 0 ? 'text-amber-400' : battery.current > 0 ? 'text-emerald-400' : 'text-gray-300'}`}>{battery.current}A</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Temp:</span><span className={`font-semibold ${battery.temp > 45 ? 'text-red-400 font-bold' : 'text-gray-300'}`}>{battery.temp}°C</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">State:</span><span className="text-gray-300 capitalize">{battery.status}</span></div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-2 text-[9px] text-gray-500 text-center uppercase tracking-wider">
              {battery.status === "isolated" ? "RELAY OPEN" : "RELAY CLOSED"}
            </div>
          </div>

          {/* Section 4: Load & Conversion (Inverter / Grid) */}
          <div className={`flex flex-col justify-between bg-gray-950/50 border p-4 rounded-xl ${
            inverter.status === "isolated" 
              ? "border-red-500/20" 
              : inverter.status === "overload"
              ? "border-amber-500/30"
              : "border-gray-800/80"
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">4. Inverter & Load</span>
                <span className={`w-2 h-2 rounded-full ${
                  inverter.status === "isolated" ? "bg-red-400" : inverter.status === "overload" ? "bg-amber-400" : "bg-emerald-400"
                }`}></span>
              </div>
              
              {inverter.status === "isolated" ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <AlertOctagon className="text-red-400 w-10 h-10 mb-2" />
                  <p className="text-xs text-red-400 font-bold uppercase">Overload Isolated</p>
                  <p className="text-[10px] text-gray-500 mt-1">Output Relay Open</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs space-y-1 border-b border-gray-800 pb-2 mb-2">
                    <div className="flex justify-between"><span className="text-gray-500">AC Out:</span><span className="text-gray-300">{inverter.voltage}V @ {inverter.frequency.toFixed(1)}Hz</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">AC Current:</span><span className="text-gray-300">{inverter.current}A</span></div>
                  </div>
                  
                  <div className="space-y-1 text-xs">
                    <p className="text-gray-500">Active AC Load Demand</p>
                    <p className={`text-xl font-extrabold ${inverter.status === "overload" ? "text-amber-400" : "text-white"}`}>
                      {load} W
                    </p>
                    <p className="text-[9px] text-gray-500">Inverter Capacity: 2000W</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-2 text-[9px] text-gray-500 text-center uppercase tracking-wider">
              {inverter.status === "isolated" ? "RELAY OPEN" : "RELAY CLOSED"}
            </div>
          </div>
          
        </div>
      </div>

      {/* Live Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveChart
          title="Solar Array Avg Voltage History (V)"
          data={voltageHistory}
          color="#3b82f6"
          unit="V"
        />
        <LiveChart
          title="Solar Array Total Current History (A)"
          data={currentHistory}
          color="#eab308"
          unit="A"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveChart
          title="Solar Array Avg Temp History (°C)"
          data={temperatureHistory}
          color="#ef4444"
          unit="°C"
        />
        <BatteryHealth />
      </div>

      {/* Alerts & Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FaultAlerts />
        <WeatherAlerts />
      </div>
    </div>
  );
}
