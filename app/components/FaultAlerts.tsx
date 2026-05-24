import { AlertTriangle, AlertCircle, Info, CheckCircle, Trash2 } from "lucide-react";
import { useSunTrac } from "../context/SunTracContext";

const alertIcons = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

const alertColors = {
  error: "bg-red-500/10 border-red-500/20 text-red-400",
  warning: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  info: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  success: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
};

export function FaultAlerts() {
  const { alerts, clearAlerts } = useSunTrac();

  const activeAlerts = alerts.filter(a => a.status === "active").slice(0, 6);

  return (
    <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-800 p-6 flex flex-col justify-between h-full min-h-[350px]">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-gray-100">Live AI Diagnostics</h3>
            <span className="px-2.5 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-xs font-semibold">
              {activeAlerts.length} Active
            </span>
          </div>
          {alerts.length > 0 && (
            <button
              onClick={clearAlerts}
              title="Clear Alert Log"
              className="p-1.5 bg-gray-800/80 hover:bg-gray-700/80 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {activeAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 border border-dashed border-gray-800 rounded-xl bg-gray-950/20">
              <CheckCircle className="text-emerald-400 w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm font-semibold text-gray-300">All Systems Nominal</p>
              <p className="text-xs text-gray-500 mt-1">Neural Diagnostic Engine reporting zero anomalies.</p>
            </div>
          ) : (
            activeAlerts.map((alert) => {
              const Icon = alertIcons[alert.type];
              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border ${alertColors[alert.type]} flex items-start gap-3 transition-all`}
                >
                  <Icon size={18} className="mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm font-bold text-gray-200">{alert.title}</p>
                      <span className="text-[10px] text-gray-500 whitespace-nowrap">{alert.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{alert.message}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <div className="mt-4 pt-3 border-t border-gray-800 text-[10px] text-gray-500 flex items-center justify-between">
        <span>Diagnostics update cycle: 2s</span>
        <span>Neural Correlation Mapping Engine v2.4</span>
      </div>
    </div>
  );
}
