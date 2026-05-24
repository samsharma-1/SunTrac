import { Bell, Shield, Database, Wifi, Save, Sliders, Cpu } from "lucide-react";
import { useState } from "react";
import { useSunTrac } from "../context/SunTracContext";

export function Settings() {
  const {
    // Simulator inputs
    ambientTemp,
    setAmbientTemp,
    solarIrradiance,
    setSolarIrradiance,
    tiltAngleX,
    setTiltAngleX,
    tiltAngleY,
    setTiltAngleY,
    optimalTiltX,
    optimalTiltY,
    hotspotPanelId,
    setHotspotPanelId,
    hotspotSeverity,
    setHotspotSeverity,
    loadDemand,
    setLoadDemand,

    // Config states
    autoIsolation,
    setAutoIsolation,
    mqttEnabled,
    setMqttEnabled,
    mqttBroker,
    setMqttBroker,
    mqttTopic,
    setMqttTopic,
    mqttStatus
  } = useSunTrac();

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    faults: true,
    weather: false,
  });

  const [dataRetention, setDataRetention] = useState("90");
  const [updateInterval, setUpdateInterval] = useState("2");

  // Local helper states for inputs to avoid immediate triggers on keystroke
  const [brokerInput, setBrokerInput] = useState(mqttBroker);
  const [topicInput, setTopicInput] = useState(mqttTopic);

  const handleMqttSave = () => {
    setMqttBroker(brokerInput);
    setMqttTopic(topicInput);
  };

  const getMqttStatusBadgeColor = () => {
    switch (mqttStatus) {
      case "connected": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "connecting": return "bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse";
      case "error": return "bg-red-500/10 text-red-400 border-red-500/20";
      default: return "bg-gray-800 text-gray-400 border-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-900/40 backdrop-blur-md border border-gray-800 p-6 rounded-2xl">
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">System Config & Simulator</h2>
        <p className="text-gray-400 text-sm">Tune telemetry variables, toggle AI automation, and link MQTT brokers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: Telemetry Variables (Simulator Sliders) */}
        <div className="bg-gray-900/50 backdrop-blur-md border border-gray-800 p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-800 pb-4">
            <div className="p-2 bg-yellow-500/15 rounded-xl text-yellow-500">
              <Sliders size={20} />
            </div>
            <h3 className="text-xl font-bold text-gray-100">Telemetry Simulator Console</h3>
          </div>

          <div className="space-y-4">
            {/* 1. Solar Irradiance */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-400">Solar Irradiance (Sun Strength)</span>
                <span className="text-yellow-400 font-bold">{solarIrradiance} W/m²</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1200" 
                value={solarIrradiance}
                onChange={(e) => setSolarIrradiance(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>0 (Night)</span>
                <span>800 (Overcast)</span>
                <span>1200 (Clear Peak)</span>
              </div>
            </div>

            {/* 2. Ambient Temperature */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-400">Ambient Air Temperature</span>
                <span className="text-blue-400 font-bold">{ambientTemp} °C</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="50" 
                value={ambientTemp}
                onChange={(e) => setAmbientTemp(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>10°C (Cold)</span>
                <span>30°C (Normal)</span>
                <span>50°C (Extreme Desert)</span>
              </div>
            </div>

            {/* 3. Inverter AC Load Demand */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-400">Total AC Load Demand</span>
                <span className={`font-bold ${loadDemand > 2000 ? 'text-red-400' : 'text-purple-400'}`}>
                  {loadDemand} W
                </span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="2500" 
                value={loadDemand}
                onChange={(e) => setLoadDemand(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>100W (Idle App)</span>
                <span>1500W (Heavy Load)</span>
                <span>2500W (Overload Trigger)</span>
              </div>
            </div>

            {/* 4. MPU6050 Orientation Tilt Angle X */}
            <div className="pt-2 border-t border-gray-850">
              <span className="text-xs font-bold text-gray-400 block mb-2">Solar Tracking (MPU6050 Accelerometer)</span>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-500">Angle Pitch (X Axis)</span>
                    <span className="text-gray-300 font-bold">{tiltAngleX}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="45" 
                    value={tiltAngleX}
                    onChange={(e) => setTiltAngleX(Number(e.target.value))}
                    className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <span className="text-[9px] text-gray-600">Target solar path: {optimalTiltX}°</span>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-500">Angle Roll (Y Axis)</span>
                    <span className="text-gray-300 font-bold">{tiltAngleY}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-20" 
                    max="20" 
                    value={tiltAngleY}
                    onChange={(e) => setTiltAngleY(Number(e.target.value))}
                    className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <span className="text-[9px] text-gray-600">Target solar path: {optimalTiltY}°</span>
                </div>
              </div>
            </div>

            {/* 5. Hotspot Simulation Engine */}
            <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl space-y-3">
              <span className="text-xs font-bold text-red-400 block uppercase tracking-wider">AI Solar Hotspot Injector</span>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Target Panel</label>
                  <select
                    value={hotspotPanelId}
                    onChange={(e) => setHotspotPanelId(Number(e.target.value))}
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200 focus:outline-none focus:border-red-500/50"
                  >
                    <option value="0">None (Healthy Array)</option>
                    <option value="1">Panel 1</option>
                    <option value="2">Panel 2</option>
                    <option value="3">Panel 3</option>
                    <option value="4">Panel 4</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Hotspot Severity</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={hotspotSeverity}
                      disabled={hotspotPanelId === 0}
                      onChange={(e) => setHotspotSeverity(Number(e.target.value))}
                      className="w-full h-1 bg-gray-800 rounded appearance-none cursor-pointer accent-red-500 disabled:opacity-40"
                    />
                    <span className="text-xs font-bold text-gray-300 w-8 text-right">{hotspotSeverity}%</span>
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Injects localized thermal shunt. The AI will cross-correlate temperature spike vs current drop. Above 65°C, Auto-Isolation opens the relay.
              </p>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: AI Automation, MQTT configuration & Settings */}
        <div className="space-y-6">
          
          {/* AI Automation and Isolation */}
          <div className="bg-gray-900/50 backdrop-blur-md border border-gray-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-3 border-b border-gray-800 pb-4">
              <div className="p-2 bg-emerald-500/15 rounded-xl text-emerald-500">
                <Cpu size={20} />
              </div>
              <h3 className="text-xl font-bold text-gray-100">AI Automation (Self-Healing)</h3>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-100 font-bold text-sm">Autonomous Auto-Isolation</p>
                <p className="text-xs text-gray-400 max-w-[280px] mt-0.5 leading-relaxed">
                  Allows Neural Diagnostics to trip physical hardware relays immediately upon detecting critical hotspots or overheating cells.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoIsolation}
                  onChange={(e) => setAutoIsolation(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
              </label>
            </div>
          </div>

          {/* MQTT Broker Setup */}
          <div className="bg-gray-900/50 backdrop-blur-md border border-gray-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/15 rounded-xl text-purple-500">
                  <Wifi size={20} />
                </div>
                <h3 className="text-xl font-bold text-gray-100">IoT MQTT Broker Link</h3>
              </div>
              <span className={`px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-full border ${getMqttStatusBadgeColor()}`}>
                {mqttStatus}
              </span>
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-gray-100 font-semibold text-sm">MQTT Client Status</p>
                <p className="text-xs text-gray-400 mt-0.5">Toggle live connection to HiveMQ server.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={mqttEnabled}
                  onChange={(e) => setMqttEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
              </label>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-gray-400 block mb-1">Websocket Broker URI</label>
                <input 
                  type="text"
                  value={brokerInput}
                  disabled={mqttEnabled}
                  onChange={(e) => setBrokerInput(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-yellow-500 disabled:opacity-50"
                  placeholder="broker.hivemq.com"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-400 block mb-1">Subscribed Telemetry Topic</label>
                <input 
                  type="text"
                  value={topicInput}
                  disabled={mqttEnabled}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-yellow-500 disabled:opacity-50"
                  placeholder="suntrac/data"
                />
              </div>
              <button
                onClick={handleMqttSave}
                disabled={mqttEnabled}
                className="w-full bg-gray-800 hover:bg-gray-750 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors border border-gray-700 disabled:opacity-40"
              >
                Apply MQTT Settings
              </button>
            </div>
          </div>

          {/* Standard Settings Panel */}
          <div className="bg-gray-900/50 backdrop-blur-md border border-gray-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-3 border-b border-gray-800 pb-4">
              <div className="p-2 bg-blue-500/15 rounded-xl text-blue-500">
                <Bell size={20} />
              </div>
              <h3 className="text-xl font-bold text-gray-100">User Alerts</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400 font-semibold">Email Alerts (SMTP / SendGrid)</span>
                <input 
                  type="checkbox" 
                  checked={notifications.email} 
                  onChange={(e) => setNotifications({...notifications, email: e.target.checked})}
                  className="rounded border-gray-700 bg-gray-950 accent-yellow-500"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400 font-semibold">SMS Alerts (Twilio Telephony)</span>
                <input 
                  type="checkbox" 
                  checked={notifications.push} 
                  onChange={(e) => setNotifications({...notifications, push: e.target.checked})}
                  className="rounded border-gray-700 bg-gray-950 accent-yellow-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-3">
                <div>
                  <label className="text-[10px] text-gray-500 block mb-1">Data Logging Sync</label>
                  <select 
                    value={updateInterval} 
                    onChange={(e) => setUpdateInterval(e.target.value)}
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200"
                  >
                    <option value="1">1s Loop</option>
                    <option value="2">2s Loop</option>
                    <option value="5">5s Loop</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 block mb-1">MySQL Retention</label>
                  <select 
                    value={dataRetention} 
                    onChange={(e) => setDataRetention(e.target.value)}
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200"
                  >
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
