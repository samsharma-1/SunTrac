import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface PanelData {
  id: number;
  name: string;
  voltage: number;
  current: number;
  temp: number;
  irradiance: number;
  isIsolated: boolean;
}

export interface Alert {
  id: string;
  type: "error" | "warning" | "info" | "success";
  title: string;
  message: string;
  timestamp: string;
  status: "active" | "pending" | "resolved";
}

interface SunTracContextType {
  // Telemetry Metrics
  panels: PanelData[];
  battery: {
    voltage: number;
    current: number;
    temp: number;
    soc: number;
    soh: number;
    status: "charging" | "discharging" | "idle" | "isolated";
  };
  inverter: {
    voltage: number;
    current: number;
    power: number;
    frequency: number;
    status: "online" | "overload" | "isolated";
  };
  load: number; // Watts
  overallPower: number; // Watts
  overallEfficiency: number; // Percentage

  // AI & Automation Configuration
  autoIsolation: boolean;
  alerts: Alert[];

  // MQTT Connection Configuration
  mqttEnabled: boolean;
  mqttBroker: string;
  mqttTopic: string;
  mqttStatus: "disconnected" | "connecting" | "connected" | "error";

  // Simulator Sliders
  ambientTemp: number;
  setAmbientTemp: (t: number) => void;
  solarIrradiance: number;
  setSolarIrradiance: (i: number) => void;
  tiltAngleX: number; // MPU6050 actual
  setTiltAngleX: (a: number) => void;
  tiltAngleY: number; // MPU6050 actual
  setTiltAngleY: (a: number) => void;
  optimalTiltX: number; // Solar zenith
  optimalTiltY: number;
  hotspotPanelId: number; // 0 for none, 1-4 for panel
  setHotspotPanelId: (id: number) => void;
  hotspotSeverity: number; // 0-100%
  setHotspotSeverity: (s: number) => void;
  loadDemand: number; // 0-2500 Watts
  setLoadDemand: (l: number) => void;

  // Actions
  toggleRelay: (panelId: number) => void;
  resetRelays: () => void;
  setAutoIsolation: (enabled: boolean) => void;
  setMqttEnabled: (enabled: boolean) => void;
  setMqttBroker: (url: string) => void;
  setMqttTopic: (topic: string) => void;
  clearAlerts: () => void;
  resolveAlert: (alertId: string) => void;
}

const SunTracContext = createContext<SunTracContextType | undefined>(undefined);

export function SunTracProvider({ children }: { children: React.ReactNode }) {
  // Simulator Inputs
  const [ambientTemp, setAmbientTemp] = useState<number>(30); // °C
  const [solarIrradiance, setSolarIrradiance] = useState<number>(850); // W/m²
  const [tiltAngleX, setTiltAngleX] = useState<number>(15); // MPU6050 Reading
  const [tiltAngleY, setTiltAngleY] = useState<number>(0);
  const [hotspotPanelId, setHotspotPanelId] = useState<number>(0); // Panel index with hotspot
  const [hotspotSeverity, setHotspotSeverity] = useState<number>(50); // severity of temperature spike / current drop
  const [loadDemand, setLoadDemand] = useState<number>(650); // Load in Watts

  // System Setup State
  const [autoIsolation, setAutoIsolation] = useState<boolean>(true);
  const [panelRelays, setPanelRelays] = useState<boolean[]>([true, true, true, true]); // true = connected, false = isolated
  const [batteryIsolated, setBatteryIsolated] = useState<boolean>(false);
  const [inverterIsolated, setInverterIsolated] = useState<boolean>(false);

  // MQTT Config State
  const [mqttEnabled, setMqttEnabled] = useState<boolean>(false);
  const [mqttBroker, setMqttBroker] = useState<string>("broker.hivemq.com");
  const [mqttTopic, setMqttTopic] = useState<string>("suntrac/data");
  const [mqttStatus, setMqttStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");

  // Dynamic Metrics History & Alerts
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: "1",
      type: "info",
      title: "System Initialized",
      message: "SunTrac Neural Diagnostic Engine is active.",
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "resolved",
    },
  ]);

  // Expected solar tracking angles based on time of day (hardcoded to simulate optimal sun tracking path)
  const optimalTiltX = 12; 
  const optimalTiltY = 0;

  const addAlert = useCallback((type: "error" | "warning" | "info" | "success", title: string, message: string) => {
    setAlerts((prev) => {
      // Don't add duplicate active alerts of the same title
      if (prev.some((a) => a.title === title && a.status === "active")) {
        return prev;
      }
      const newAlert: Alert = {
        id: Date.now().toString() + Math.random().toString().slice(2, 6),
        type,
        title,
        message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "active",
      };
      return [newAlert, ...prev].slice(0, 50); // limit to last 50 alerts
    });
  }, []);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: "resolved" as const } : a))
    );
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Calculate live electrical flow equations
  const [panels, setPanels] = useState<PanelData[]>([]);
  const [battery, setBattery] = useState({
    voltage: 48,
    current: 0,
    temp: 28,
    soc: 82,
    soh: 98,
    status: "idle" as const,
  });
  const [inverter, setInverter] = useState({
    voltage: 230,
    current: 0,
    power: 0,
    frequency: 50,
    status: "online" as const,
  });

  const [overallPower, setOverallPower] = useState(0);
  const [overallEfficiency, setOverallEfficiency] = useState(100);

  // Run the physics/simulation & AI detection loop
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Calculate individual panels
      const baseTemp = ambientTemp + (solarIrradiance * 0.03); // panel heats up with sun
      const calculatedPanels: PanelData[] = [1, 2, 3, 4].map((id, index) => {
        const isIsolated = !panelRelays[index];
        if (isIsolated) {
          return {
            id,
            name: `Panel ${id}`,
            voltage: 0,
            current: 0,
            temp: ambientTemp + (Math.random() - 0.5) * 2, // cools down to ambient
            irradiance: 0,
            isIsolated: true,
          };
        }

        // Base physics mapping
        let pTemp = baseTemp + (Math.random() - 0.5) * 2;
        let pIrradiance = solarIrradiance;
        
        // MPU6050 angle efficiency factor (Cosine loss of misalignment)
        const radDiffX = Math.abs(tiltAngleX - optimalTiltX) * (Math.PI / 180);
        const radDiffY = Math.abs(tiltAngleY - optimalTiltY) * (Math.PI / 180);
        const tiltFactor = Math.cos(radDiffX) * Math.cos(radDiffY);
        pIrradiance = solarIrradiance * Math.max(0.1, tiltFactor);

        let pVoltage = 21.5 * (1 - (pTemp - 25) * 0.004); // Voc drops with temp
        let pCurrent = 6.2 * (pIrradiance / 1000) * (1 + (pTemp - 25) * 0.0005); // Isc increases slightly with temp

        // Introduce simulated solar hotspot
        if (hotspotPanelId === id) {
          const severityFrac = hotspotSeverity / 100;
          pTemp += severityFrac * 40; // temperature spikes up to 40°C extra
          pCurrent *= (1 - severityFrac * 0.8); // current drops up to 80%
        }

        return {
          id,
          name: `Panel ${id}`,
          voltage: parseFloat(pVoltage.toFixed(2)),
          current: parseFloat(pCurrent.toFixed(2)),
          temp: parseFloat(pTemp.toFixed(1)),
          irradiance: parseFloat(pIrradiance.toFixed(0)),
          isIsolated: false,
        };
      });

      setPanels(calculatedPanels);

      // 2. Sum Panel Inputs (Parallel setup: Panels 1&2 in series, 3&4 in series, combined in parallel)
      // For simplicity in UI flow, let's treat them as parallel outputs feeding the charge controller
      const activePanels = calculatedPanels.filter(p => !p.isIsolated);
      const totalPanelPower = activePanels.reduce((sum, p) => sum + (p.voltage * p.current), 0);
      const avgPanelVoltage = activePanels.length > 0 ? activePanels.reduce((sum, p) => sum + p.voltage, 0) / activePanels.length : 0;
      const totalPanelCurrent = activePanels.reduce((sum, p) => sum + p.current, 0);

      // 3. Charge Controller & Battery Dynamics
      // Convert panel power (e.g. ~40V DC) to Battery charge (48V nominal DC)
      const chargeControllerEfficiency = totalPanelPower > 0 ? 0.96 : 0; // 96% efficient
      const chargePowerToBattery = totalPanelPower * chargeControllerEfficiency;

      // Inverter draws from battery/panels to meet Load Demand
      const inverterEfficiency = 0.92; // 92% efficient
      const batteryDrawPower = loadDemand / inverterEfficiency;

      // Net Battery current (charging (+) or discharging (-))
      let netBatteryPower = chargePowerToBattery - batteryDrawPower;
      
      let batVoltage = 48.0 + (battery.soc - 50) * 0.08; // Voc varies with SOC
      if (batteryIsolated) {
        batVoltage = 0;
        netBatteryPower = 0;
      }
      
      const batCurrent = batVoltage > 0 ? netBatteryPower / batVoltage : 0;
      
      // Calculate battery temperature rise based on current magnitude (I²R heating)
      const batTempRise = Math.pow(batCurrent, 2) * 0.05;
      const batTemp = parseFloat((ambientTemp - 3 + batTempRise + (Math.random() - 0.5) * 0.5).toFixed(1));

      // SoC update (state of charge moves based on current over time)
      let newSoc = battery.soc + (batCurrent * 0.02); // simplified integrator
      newSoc = Math.min(100, Math.max(0, newSoc));

      let batStatus: "charging" | "discharging" | "idle" | "isolated" = "idle";
      if (batteryIsolated) {
        batStatus = "isolated";
      } else if (batCurrent > 0.5) {
        batStatus = "charging";
      } else if (batCurrent < -0.5) {
        batStatus = "discharging";
      }

      setBattery(prev => ({
        ...prev,
        voltage: parseFloat(batVoltage.toFixed(2)),
        current: parseFloat(batCurrent.toFixed(2)),
        temp: batTemp,
        soc: parseFloat(newSoc.toFixed(1)),
        status: batStatus,
      }));

      // 4. Inverter Calculations
      let invPower = loadDemand;
      let invStatus: "online" | "overload" | "isolated" = "online";
      
      if (inverterIsolated || batteryIsolated && totalPanelPower === 0) {
        invPower = 0;
        invStatus = "isolated";
      } else if (loadDemand > 2000) {
        invStatus = "overload";
      }

      const invVoltage = invStatus === "isolated" ? 0 : 230;
      const invCurrent = invVoltage > 0 ? invPower / invVoltage : 0;

      setInverter({
        voltage: invVoltage,
        current: parseFloat(invCurrent.toFixed(2)),
        power: invPower,
        frequency: invVoltage > 0 ? 50 + (Math.random() - 0.5) * 0.1 : 0,
        status: invStatus,
      });

      // Overall System Health and Efficiency
      setOverallPower(parseFloat(totalPanelPower.toFixed(1)));
      
      const maxTheoreticalPower = activePanels.length * 125 * (solarIrradiance / 1000); // 125W panel max rating
      const systemEfficiency = maxTheoreticalPower > 0 ? (totalPanelPower / maxTheoreticalPower) * 100 : 100;
      setOverallEfficiency(parseFloat(Math.min(100, systemEfficiency).toFixed(1)));

      // ==========================================
      // 5. AI NEURAL DIAGNOSTIC ALGORITHMS (ANOMALY DETECTION)
      // ==========================================

      // A. Solar Hotspot Anomaly Detection
      if (hotspotPanelId > 0 && !panelRelays[hotspotPanelId - 1]) {
        // Hotspot panel is isolated, so its hotspot is inactive in terms of power draw but may still be hot
      } else if (hotspotPanelId > 0) {
        const hPanel = calculatedPanels[hotspotPanelId - 1];
        const normalPanels = calculatedPanels.filter((p, idx) => (idx !== hotspotPanelId - 1) && !p.isIsolated);
        const avgNormalTemp = normalPanels.reduce((sum, p) => sum + p.temp, 0) / normalPanels.length;

        // Neural correlation: Compare panel temp against other panels AND check for current discrepancy
        if (hPanel.temp - avgNormalTemp > 18) {
          const isCritical = hPanel.temp > 65;
          if (isCritical) {
            addAlert(
              "error",
              `Critical Hotspot: Panel ${hotspotPanelId}`,
              `Panel ${hotspotPanelId} temperature is critical (${hPanel.temp}°C). Power draw reduced due to thermal shunt. Fire hazard risk high!`
            );
            
            // Auto-Isolation mechanism
            if (autoIsolation) {
              setPanelRelays(prev => {
                const next = [...prev];
                next[hotspotPanelId - 1] = false; // trip relay!
                return next;
              });
              addAlert(
                "success",
                `Auto-Isolator Triggered: Panel ${hotspotPanelId}`,
                `Relay Module decoupled Panel ${hotspotPanelId} successfully to prevent solar array thermal damage.`
              );
            }
          } else {
            addAlert(
              "warning",
              `Hotspot Warning: Panel ${hotspotPanelId}`,
              `Abnormal thermal gradient detected (+${(hPanel.temp - avgNormalTemp).toFixed(1)}°C) on Panel ${hotspotPanelId}. Micro-cracks or shading suspected.`
            );
          }
        }
      }

      // B. MPU6050 Solar Tracking / Tilt Misalignment
      const errorX = Math.abs(tiltAngleX - optimalTiltX);
      const errorY = Math.abs(tiltAngleY - optimalTiltY);
      if (errorX > 10 || errorY > 10) {
        addAlert(
          "warning",
          "Tilt Alignment Warning",
          `MPU6050 sensor reports deviation from solar optimal tracking trajectory (X: ${tiltAngleX}°, Target X: ${optimalTiltX}°). Efficiency reduced by ${( (1 - tiltFactor) * 100 ).toFixed(0)}%.`
        );
      }

      // C. Battery Thermal Runaway
      if (batTemp > 48) {
        const isCritical = batTemp > 54;
        if (isCritical) {
          addAlert(
            "error",
            "Battery Overheat: Critical Status",
            `Battery pack core temperature is ${batTemp}°C. Risk of thermal runaway!`
          );
          if (autoIsolation && !batteryIsolated) {
            setBatteryIsolated(true);
            addAlert(
              "success",
              "Battery Auto-Isolation Activated",
              "Main relay disconnected battery pack to prevent structural cell degradation and chemical venting."
            );
          }
        } else {
          addAlert(
            "warning",
            "Battery Elevated Temperature",
            `Battery temperature reached ${batTemp}°C. Reducing charging current recommended.`
          );
        }
      }

      // D. Inverter Overload / AC Load Protection
      if (loadDemand > 2000) {
        addAlert(
          "error",
          "Inverter Power Overload",
          `AC Load demand (${loadDemand}W) exceeds Inverter continuous load rating (2000W). Voltage sagging imminent.`
        );
        if (autoIsolation && !inverterIsolated) {
          setInverterIsolated(true);
          addAlert(
            "success",
            "Load Protection Relay Tripped",
            "Inverter output isolated automatically to protect internal MOSFET drivers from overcurrent damage."
          );
        }
      }

    }, 2000);

    return () => clearInterval(interval);
  }, [
    ambientTemp,
    solarIrradiance,
    tiltAngleX,
    tiltAngleY,
    hotspotPanelId,
    hotspotSeverity,
    loadDemand,
    autoIsolation,
    panelRelays,
    batteryIsolated,
    inverterIsolated,
    battery.soc,
    batteryIsolated,
    addAlert
  ]);

  // Actions
  const toggleRelay = (id: number) => {
    setPanelRelays((prev) => {
      const next = [...prev];
      next[id - 1] = !next[id - 1];
      
      // Log human override action
      const action = next[id - 1] ? "reconnected" : "isolated";
      addAlert("info", `Manual Relay Switch: Panel ${id}`, `Operator manually ${action} Panel ${id}.`);
      return next;
    });
  };

  const resetRelays = () => {
    setPanelRelays([true, true, true, true]);
    setBatteryIsolated(false);
    setInverterIsolated(false);
    addAlert("success", "System Relays Reset", "All isolation relays reconnected to power bus.");
  };

  // Simulated MQTT Connection triggers
  useEffect(() => {
    if (mqttEnabled) {
      setMqttStatus("connecting");
      const timer = setTimeout(() => {
        setMqttStatus("connected");
        addAlert("success", "MQTT Connection Established", `Subscribed to HiveMQ Broker topic '${mqttTopic}' successfully.`);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setMqttStatus("disconnected");
    }
  }, [mqttEnabled, mqttBroker, mqttTopic, addAlert]);

  return (
    <SunTracContext.Provider
      value={{
        panels,
        battery,
        inverter,
        load: loadDemand,
        overallPower,
        overallEfficiency,
        autoIsolation,
        alerts,
        mqttEnabled,
        mqttBroker,
        mqttTopic,
        mqttStatus,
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
        toggleRelay,
        resetRelays,
        setAutoIsolation,
        setMqttEnabled,
        setMqttBroker,
        setMqttTopic,
        clearAlerts,
        resolveAlert,
      }}
    >
      {children}
    </SunTracContext.Provider>
  );
}

export function useSunTrac() {
  const context = useContext(SunTracContext);
  if (context === undefined) {
    throw new Error("useSunTrac must be used within a SunTracProvider");
  }
  return context;
}
