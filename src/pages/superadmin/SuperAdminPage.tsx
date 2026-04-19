import React from 'react';
import { Shield, Users, Activity, AlertTriangle, Database, RotateCcw } from 'lucide-react';
import { Card, PageHeader } from '../../components/ui/Cards';

export default function SuperAdminPage() {
  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-3">
        <Shield size={18} className="text-purple-400" />
        <span className="text-purple-400 font-semibold text-sm">Super Admin Mode — Restricted Access</span>
      </div>

      <PageHeader title="Super Admin Panel" subtitle="System-level controls, logs, and maintenance" />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[
          { title: 'Total Users', value: 5, icon: Users, desc: 'Active accounts' },
          { title: 'System Health', value: '100%', icon: Activity, desc: 'All services operational' },
          { title: 'DB Records', value: '1,204', icon: Database, desc: 'Total rows across tables' },
        ].map((s) => (
          <div key={s.title} className="premium-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
                <s.icon size={17} className="text-purple-400" />
              </div>
              <div>
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-[#65656b]">{s.desc}</div>
              </div>
            </div>
            <div className="text-sm text-[#8c8c91]">{s.title}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="System Logs">
          <div className="space-y-2 mt-2 font-mono text-xs">
            {[
              { time: '14:20:01', type: 'INFO', msg: 'User boss@khaki.com logged in' },
              { time: '13:55:12', type: 'INFO', msg: 'Daily report submitted by driver@khaki.com' },
              { time: '12:30:44', type: 'WARN', msg: 'Low stock alert triggered for Pine Planks 2x4' },
              { time: '11:00:00', type: 'INFO', msg: 'System health check passed' },
              { time: '09:15:32', type: 'INFO', msg: 'New booking confirmed – Amani Records' },
            ].map((log, i) => (
              <div key={i} className="flex gap-3 items-start p-2 rounded-lg hover:bg-white/[0.02]">
                <span className="text-[#3d3d42] flex-shrink-0">{log.time}</span>
                <span className={log.type === 'WARN' ? 'text-amber-400' : 'text-emerald-400'}>[{log.type}]</span>
                <span className="text-[#8c8c91]">{log.msg}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Maintenance Controls">
          <div className="space-y-3 mt-3">
            {[
              { label: 'Reset Admin Password', icon: RotateCcw, color: '#f59e0b', desc: 'Emergency admin recovery' },
              { label: 'Clear System Cache', icon: Database, color: '#3b82f6', desc: 'Flush application cache' },
              { label: 'Backup Database', icon: Database, color: '#10b981', desc: 'Export all system data' },
              { label: 'Maintenance Mode', icon: AlertTriangle, color: '#ef4444', desc: 'Lock system for maintenance' },
            ].map((action) => (
              <button
                key={action.label}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.12)] transition-all text-left"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${action.color}18`, border: `1px solid ${action.color}30` }}
                >
                  <action.icon size={14} style={{ color: action.color }} />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{action.label}</div>
                  <div className="text-xs text-[#65656b]">{action.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
