import { AlertTriangle, AlertCircle, Info, CheckCircle, Clock, Check, Trash2 } from "lucide-react";
import { useSunTrac } from "../context/SunTracContext";

const alertConfig = {
  error: {
    icon: AlertCircle,
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/20",
    textColor: "text-red-400",
    iconBgColor: "bg-red-500/20",
  },
  warning: {
    icon: AlertTriangle,
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    textColor: "text-amber-400",
    iconBgColor: "bg-amber-500/20",
  },
  info: {
    icon: Info,
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    textColor: "text-blue-400",
    iconBgColor: "bg-blue-500/20",
  },
  success: {
    icon: CheckCircle,
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    textColor: "text-emerald-400",
    iconBgColor: "bg-emerald-500/20",
  },
};

const statusBadges = {
  active: "bg-red-500/10 text-red-400 border-red-500/20",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export function Alerts() {
  const { alerts, resolveAlert, clearAlerts } = useSunTrac();

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const resolvedAlerts = alerts.filter((a) => a.status === "resolved");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-gray-900/40 backdrop-blur-md border border-gray-800 p-6 rounded-2xl">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Diagnostic Alert Log</h2>
          <p className="text-gray-400 text-sm">Review, track, and clear system notifications</p>
        </div>
        {alerts.length > 0 && (
          <button
            onClick={clearAlerts}
            className="flex items-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-xs font-semibold active:scale-95 transition-all"
          >
            <Trash2 size={14} />
            Clear All History
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-900/50 backdrop-blur-md border border-red-500/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Active Alerts</p>
          <p className="text-4xl font-extrabold text-red-400">{activeAlerts.length}</p>
        </div>
        <div className="bg-gray-900/50 backdrop-blur-md border border-emerald-500/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Resolved History</p>
          <p className="text-4xl font-extrabold text-emerald-400">{resolvedAlerts.length}</p>
        </div>
      </div>

      {/* Active Alerts */}
      <div>
        <h3 className="text-xl font-bold mb-4 text-gray-100 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-ping"></span>
          Active Alerts ({activeAlerts.length})
        </h3>
        
        {activeAlerts.length === 0 ? (
          <div className="p-10 text-center border border-dashed border-gray-800 bg-gray-900/10 rounded-xl">
            <CheckCircle className="text-emerald-400 w-12 h-12 mx-auto mb-3 opacity-80" />
            <p className="text-gray-200 font-semibold">No active issues detected</p>
            <p className="text-gray-500 text-xs mt-1">
              All sensors show optimal readings. The system is operating normally.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeAlerts.map((alert) => {
              const config = alertConfig[alert.type];
              const Icon = config.icon;
              return (
                <div
                  key={alert.id}
                  className={`p-5 rounded-xl border ${config.bgColor} ${config.borderColor} transition-all`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-2.5 rounded-xl ${config.iconBgColor} flex-shrink-0`}>
                      <Icon size={20} className={config.textColor} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div>
                          <h4 className="font-bold text-gray-100 text-base">{alert.title}</h4>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                            <Clock size={12} />
                            <span>{alert.timestamp}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 text-[10px] uppercase font-bold rounded-full border ${statusBadges[alert.status]}`}
                          >
                            {alert.status}
                          </span>
                          <button
                            onClick={() => resolveAlert(alert.id)}
                            title="Acknowledge & Resolve Alert"
                            className="p-1.5 bg-gray-800 hover:bg-emerald-500/20 hover:text-emerald-400 text-gray-400 rounded-lg border border-gray-700 hover:border-emerald-500/30 transition-all active:scale-95"
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-300 mt-2 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resolved Alerts */}
      {resolvedAlerts.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4 text-gray-300">Resolved History</h3>
          <div className="space-y-3 opacity-70">
            {resolvedAlerts.map((alert) => {
              const config = alertConfig[alert.type];
              const Icon = config.icon;
              return (
                <div
                  key={alert.id}
                  className="p-4 rounded-xl border bg-gray-900/30 border-gray-800"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-gray-800 text-gray-400 rounded-xl flex-shrink-0">
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="font-semibold text-gray-300">{alert.title}</h4>
                        <span
                          className={`px-2.5 py-0.5 text-[9px] uppercase font-bold rounded-full border ${statusBadges[alert.status]}`}
                        >
                          {alert.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed">{alert.message}</p>
                      <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-2">
                        <Clock size={10} />
                        <span>Resolved • {alert.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
