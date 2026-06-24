import { useState, useMemo } from "react";

// ─── Design tokens ────────────────────────────────────────────────
// Palette: deep slate navy (#0F1C2E), crisp white (#FFFFFF),
// accent cobalt (#2563EB), success emerald (#10B981),
// warn amber (#F59E0B), danger rose (#EF4444), surface (#F1F5F9)
// Type: "Inter" utility, monospaced counters for data pockets

const COLORS = {
  navy: "#0F1C2E",
  navyMid: "#1E3A5F",
  cobalt: "#2563EB",
  cobaltLight: "#EFF6FF",
  cobaltBorder: "#BFDBFE",
  emerald: "#10B981",
  emeraldLight: "#ECFDF5",
  amber: "#F59E0B",
  amberLight: "#FFFBEB",
  rose: "#EF4444",
  roseLight: "#FFF1F2",
  surface: "#F1F5F9",
  border: "#E2E8F0",
  text: "#0F172A",
  textMid: "#475569",
  textLight: "#94A3B8",
};

// ─── Mock data ────────────────────────────────────────────────────
const EMPLOYEES = [
  { id: 1, name: "Arjun Mehta", dept: "Engineering", avatar: "AM", role: "Senior Dev" },
  { id: 2, name: "Priya Nair", dept: "Design", avatar: "PN", role: "UI Lead" },
  { id: 3, name: "Rahul Sharma", dept: "Sales", avatar: "RS", role: "Account Mgr" },
  { id: 4, name: "Divya Iyer", dept: "HR", avatar: "DI", role: "HR Manager" },
  { id: 5, name: "Karthik Raj", dept: "Finance", avatar: "KR", role: "Analyst" },
  { id: 6, name: "Sneha Gupta", dept: "Engineering", avatar: "SG", role: "DevOps" },
];

const INITIAL_LEAVES = [
  { id: 1, empId: 1, type: "Annual Leave", from: "2025-07-10", to: "2025-07-14", days: 5, reason: "Family vacation", status: "Approved", appliedOn: "2025-06-28" },
  { id: 2, empId: 2, type: "Sick Leave", from: "2025-07-03", to: "2025-07-04", days: 2, reason: "Fever and rest", status: "Pending", appliedOn: "2025-07-01" },
  { id: 3, empId: 3, type: "Casual Leave", from: "2025-07-07", to: "2025-07-07", days: 1, reason: "Personal errand", status: "Pending", appliedOn: "2025-07-02" },
  { id: 4, empId: 5, type: "Annual Leave", from: "2025-07-21", to: "2025-07-25", days: 5, reason: "Wedding", status: "Approved", appliedOn: "2025-06-20" },
  { id: 5, empId: 6, type: "Sick Leave", from: "2025-06-30", to: "2025-07-01", days: 2, reason: "Medical procedure", status: "Rejected", appliedOn: "2025-06-29" },
  { id: 6, empId: 1, type: "Casual Leave", from: "2025-07-18", to: "2025-07-18", days: 1, reason: "Bank work", status: "Pending", appliedOn: "2025-07-05" },
  { id: 7, empId: 4, type: "Annual Leave", from: "2025-08-01", to: "2025-08-05", days: 5, reason: "Vacation", status: "Approved", appliedOn: "2025-07-01" },
];

const LEAVE_BALANCES = {
  1: { annual: 12, sick: 6, casual: 4, used: { annual: 5, sick: 0, casual: 1 } },
  2: { annual: 15, sick: 6, casual: 4, used: { annual: 2, sick: 2, casual: 0 } },
  3: { annual: 12, sick: 6, casual: 4, used: { annual: 0, sick: 1, casual: 1 } },
  4: { annual: 15, sick: 6, casual: 4, used: { annual: 5, sick: 0, casual: 0 } },
  5: { annual: 12, sick: 6, casual: 4, used: { annual: 5, sick: 0, casual: 0 } },
  6: { annual: 12, sick: 6, casual: 4, used: { annual: 0, sick: 2, casual: 0 } },
};

const LEAVE_TYPES = ["Annual Leave", "Sick Leave", "Casual Leave", "Maternity Leave", "Paternity Leave"];

// ─── Helpers ──────────────────────────────────────────────────────
function getEmployee(id) { return EMPLOYEES.find(e => e.id === id); }
function countDays(from, to) {
  const d1 = new Date(from), d2 = new Date(to);
  return Math.max(1, Math.round((d2 - d1) / 86400000) + 1);
}
function statusColor(s) {
  return s === "Approved" ? COLORS.emerald : s === "Rejected" ? COLORS.rose : COLORS.amber;
}
function statusBg(s) {
  return s === "Approved" ? COLORS.emeraldLight : s === "Rejected" ? COLORS.roseLight : COLORS.amberLight;
}
function fmtDate(str) {
  return new Date(str).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Sub-components ───────────────────────────────────────────────
function Avatar({ initials, size = 36, color = COLORS.cobalt }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.34, fontWeight: 700, flexShrink: 0, letterSpacing: 0.5,
    }}>{initials}</div>
  );
}

function Badge({ status }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 700, letterSpacing: 0.6,
      color: statusColor(status), background: statusBg(status),
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor(status), display: "inline-block" }} />
      {status.toUpperCase()}
    </span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 14, padding: "22px 24px",
      border: `1px solid ${COLORS.border}`, flex: 1, minWidth: 140,
      borderTop: `3px solid ${accent}`,
    }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.navy, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginTop: 6 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: COLORS.textLight, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function ProgressBar({ used, total, color }) {
  const pct = Math.min(100, Math.round((used / total) * 100));
  return (
    <div style={{ background: COLORS.surface, borderRadius: 4, height: 6, overflow: "hidden", flex: 1 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width .4s" }} />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────
export default function HRLeaveManager() {
  const [tab, setTab] = useState("dashboard");
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterEmp, setFilterEmp] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [detailLeave, setDetailLeave] = useState(null);
  const [form, setForm] = useState({ empId: "", type: "Annual Leave", from: "", to: "", reason: "" });
  const [formErr, setFormErr] = useState("");
  const [toast, setToast] = useState(null);

  function showToast(msg, color = COLORS.emerald) {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2800);
  }

  const stats = useMemo(() => ({
    total: leaves.length,
    pending: leaves.filter(l => l.status === "Pending").length,
    approved: leaves.filter(l => l.status === "Approved").length,
    rejected: leaves.filter(l => l.status === "Rejected").length,
  }), [leaves]);

  const filtered = useMemo(() => leaves
    .filter(l => filterStatus === "All" || l.status === filterStatus)
    .filter(l => filterEmp === "All" || l.empId === Number(filterEmp))
    .sort((a, b) => new Date(b.appliedOn) - new Date(a.appliedOn)),
    [leaves, filterStatus, filterEmp]);

  function handleApprove(id) {
    setLeaves(ls => ls.map(l => l.id === id ? { ...l, status: "Approved" } : l));
    setDetailLeave(d => d ? { ...d, status: "Approved" } : d);
    showToast("Leave approved successfully");
  }
  function handleReject(id) {
    setLeaves(ls => ls.map(l => l.id === id ? { ...l, status: "Rejected" } : l));
    setDetailLeave(d => d ? { ...d, status: "Rejected" } : d);
    showToast("Leave rejected", COLORS.rose);
  }

  function submitLeave() {
    const { empId, type, from, to, reason } = form;
    if (!empId || !from || !to || !reason.trim()) { setFormErr("Please fill all required fields."); return; }
    if (new Date(from) > new Date(to)) { setFormErr("Start date must be before end date."); return; }
    const days = countDays(from, to);
    const newLeave = {
      id: leaves.length + 1, empId: Number(empId), type, from, to, days,
      reason: reason.trim(), status: "Pending",
      appliedOn: new Date().toISOString().slice(0, 10),
    };
    setLeaves(ls => [newLeave, ...ls]);
    setShowModal(false);
    setForm({ empId: "", type: "Annual Leave", from: "", to: "", reason: "" });
    setFormErr("");
    showToast(`Leave request submitted for ${getEmployee(Number(empId))?.name}`);
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "requests", label: "Leave Requests", icon: "📋" },
    { id: "balances", label: "Balances", icon: "📊" },
    { id: "calendar", label: "Calendar", icon: "📅" },
  ];

  // ── Calendar view helpers ──
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDow = monthStart.getDay();
  function leavesOnDay(day) {
    const d = new Date(today.getFullYear(), today.getMonth(), day);
    const ds = d.toISOString().slice(0, 10);
    return leaves.filter(l => l.status !== "Rejected" && l.from <= ds && l.to >= ds);
  }

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", minHeight: "100vh", background: COLORS.surface, display: "flex", color: COLORS.text }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 230, minHeight: "100vh", background: COLORS.navy,
        display: "flex", flexDirection: "column", flexShrink: 0,
        position: "sticky", top: 0, height: "100vh",
      }}>
        <div style={{ padding: "28px 20px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: COLORS.cobalt, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏢</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 15, letterSpacing: 0.2 }}>LeaveOS</div>
              <div style={{ color: COLORS.textLight, fontSize: 10, letterSpacing: 1 }}>HR SUITE</div>
            </div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid #1E3A5F", padding: "10px 12px" }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              display: "flex", alignItems: "center", gap: 11, width: "100%",
              padding: "10px 12px", borderRadius: 9, border: "none", cursor: "pointer",
              background: tab === n.id ? COLORS.cobalt : "transparent",
              color: tab === n.id ? "#fff" : "#94A3B8",
              fontSize: 13.5, fontWeight: tab === n.id ? 700 : 500,
              marginBottom: 2, transition: "all .18s", textAlign: "left",
            }}>
              <span>{n.icon}</span> {n.label}
            </button>
          ))}
        </div>
        <div style={{ marginTop: "auto", padding: "16px 20px", borderTop: "1px solid #1E3A5F" }}>
          <button onClick={() => setShowModal(true)} style={{
            width: "100%", padding: "11px", borderRadius: 10, border: "none",
            background: COLORS.cobalt, color: "#fff", fontWeight: 700, fontSize: 13,
            cursor: "pointer", letterSpacing: 0.3,
          }}>+ New Leave Request</button>
        </div>
        <div style={{ padding: "12px 20px 20px", display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar initials="HR" size={32} color="#1E3A5F" />
          <div>
            <div style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>HR Admin</div>
            <div style={{ color: "#64748B", fontSize: 10 }}>admin@company.com</div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, padding: "32px 36px", overflowY: "auto", maxHeight: "100vh" }}>

        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, margin: 0 }}>Dashboard</h1>
              <p style={{ color: COLORS.textMid, fontSize: 13.5, margin: "4px 0 0" }}>
                {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>

            {/* Stats row */}
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
              <StatCard label="Total Requests" value={stats.total} sub="All time" accent={COLORS.cobalt} />
              <StatCard label="Pending Review" value={stats.pending} sub="Awaiting action" accent={COLORS.amber} />
              <StatCard label="Approved" value={stats.approved} sub="This cycle" accent={COLORS.emerald} />
              <StatCard label="Rejected" value={stats.rejected} sub="This cycle" accent={COLORS.rose} />
            </div>

            {/* Pending requests */}
            <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${COLORS.border}`, padding: 24, marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Pending Approvals</h2>
                <span style={{ fontSize: 12, color: COLORS.cobalt, fontWeight: 600, cursor: "pointer" }} onClick={() => { setTab("requests"); setFilterStatus("Pending"); }}>View all →</span>
              </div>
              {leaves.filter(l => l.status === "Pending").length === 0 ? (
                <div style={{ textAlign: "center", padding: "28px 0", color: COLORS.textLight, fontSize: 13 }}>No pending requests</div>
              ) : (
                leaves.filter(l => l.status === "Pending").map(l => {
                  const emp = getEmployee(l.empId);
                  return (
                    <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                      <Avatar initials={emp?.avatar} size={40} color={COLORS.navyMid} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{emp?.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.textMid }}>{l.type} · {l.days} day{l.days > 1 ? "s" : ""} · {fmtDate(l.from)} – {fmtDate(l.to)}</div>
                      </div>
                      <Badge status={l.status} />
                      <button onClick={() => handleApprove(l.id)} style={{ padding: "7px 14px", background: COLORS.emeraldLight, color: COLORS.emerald, border: `1px solid ${COLORS.emerald}`, borderRadius: 8, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Approve</button>
                      <button onClick={() => handleReject(l.id)} style={{ padding: "7px 14px", background: COLORS.roseLight, color: COLORS.rose, border: `1px solid ${COLORS.rose}`, borderRadius: 8, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Reject</button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Team on leave today */}
            <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${COLORS.border}`, padding: 24 }}>
              <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Team on Leave Today</h2>
              {(() => {
                const td = new Date().toISOString().slice(0, 10);
                const onLeave = leaves.filter(l => l.status === "Approved" && l.from <= td && l.to >= td);
                if (!onLeave.length) return <div style={{ color: COLORS.textLight, fontSize: 13 }}>Everyone is in today 🎉</div>;
                return onLeave.map(l => {
                  const emp = getEmployee(l.empId);
                  return (
                    <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                      <Avatar initials={emp?.avatar} size={36} color={COLORS.cobalt} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{emp?.name}</div>
                        <div style={{ fontSize: 11, color: COLORS.textMid }}>{l.type} · returns {fmtDate(l.to)}</div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* ── LEAVE REQUESTS ── */}
        {tab === "requests" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, margin: 0 }}>Leave Requests</h1>
                <p style={{ color: COLORS.textMid, fontSize: 13, margin: "4px 0 0" }}>{filtered.length} records</p>
              </div>
              <button onClick={() => setShowModal(true)} style={{ padding: "10px 20px", background: COLORS.cobalt, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ New Request</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              {["All", "Pending", "Approved", "Rejected"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} style={{
                  padding: "7px 16px", borderRadius: 20, border: `1.5px solid ${filterStatus === s ? COLORS.cobalt : COLORS.border}`,
                  background: filterStatus === s ? COLORS.cobaltLight : "#fff",
                  color: filterStatus === s ? COLORS.cobalt : COLORS.textMid,
                  fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                }}>{s}</button>
              ))}
              <select value={filterEmp} onChange={e => setFilterEmp(e.target.value)} style={{ padding: "7px 14px", borderRadius: 20, border: `1.5px solid ${COLORS.border}`, fontSize: 12.5, background: "#fff", color: COLORS.textMid, cursor: "pointer" }}>
                <option value="All">All Employees</option>
                {EMPLOYEES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>

            {/* Table */}
            <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: COLORS.surface }}>
                    {["Employee", "Leave Type", "Duration", "Days", "Applied On", "Status", "Actions"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: COLORS.textLight, letterSpacing: 0.8, textTransform: "uppercase", borderBottom: `1px solid ${COLORS.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(l => {
                    const emp = getEmployee(l.empId);
                    return (
                      <tr key={l.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Avatar initials={emp?.avatar} size={32} color={COLORS.navyMid} />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{emp?.name}</div>
                              <div style={{ fontSize: 11, color: COLORS.textLight }}>{emp?.dept}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.textMid }}>{l.type}</td>
                        <td style={{ padding: "14px 16px", fontSize: 12.5, color: COLORS.text }}>{fmtDate(l.from)}<br /><span style={{ color: COLORS.textLight }}>to {fmtDate(l.to)}</span></td>
                        <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: COLORS.navy, fontVariantNumeric: "tabular-nums" }}>{l.days}d</td>
                        <td style={{ padding: "14px 16px", fontSize: 12, color: COLORS.textMid }}>{fmtDate(l.appliedOn)}</td>
                        <td style={{ padding: "14px 16px" }}><Badge status={l.status} /></td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button onClick={() => setDetailLeave(l)} style={{ padding: "5px 10px", fontSize: 11, borderRadius: 6, border: `1px solid ${COLORS.cobaltBorder}`, background: COLORS.cobaltLight, color: COLORS.cobalt, cursor: "pointer", fontWeight: 600 }}>View</button>
                            {l.status === "Pending" && <>
                              <button onClick={() => handleApprove(l.id)} style={{ padding: "5px 10px", fontSize: 11, borderRadius: 6, border: `1px solid ${COLORS.emerald}`, background: COLORS.emeraldLight, color: COLORS.emerald, cursor: "pointer", fontWeight: 600 }}>✓</button>
                              <button onClick={() => handleReject(l.id)} style={{ padding: "5px 10px", fontSize: 11, borderRadius: 6, border: `1px solid ${COLORS.rose}`, background: COLORS.roseLight, color: COLORS.rose, cursor: "pointer", fontWeight: 600 }}>✕</button>
                            </>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} style={{ textAlign: "center", padding: "40px", color: COLORS.textLight, fontSize: 13 }}>No requests match the current filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── BALANCES ── */}
        {tab === "balances" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, margin: "0 0 8px" }}>Leave Balances</h1>
            <p style={{ color: COLORS.textMid, fontSize: 13, margin: "0 0 24px" }}>Current accrual year · all employees</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {EMPLOYEES.map(emp => {
                const bal = LEAVE_BALANCES[emp.id];
                return (
                  <div key={emp.id} style={{ background: "#fff", borderRadius: 14, border: `1px solid ${COLORS.border}`, padding: "20px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
                      <Avatar initials={emp.avatar} size={44} color={COLORS.navy} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{emp.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.textLight }}>{emp.role} · {emp.dept}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        { label: "Annual Leave", color: COLORS.cobalt, used: bal.used.annual, total: bal.annual },
                        { label: "Sick Leave", color: COLORS.rose, used: bal.used.sick, total: bal.sick },
                        { label: "Casual Leave", color: COLORS.amber, used: bal.used.casual, total: bal.casual },
                      ].map(({ label, color, used, total }) => (
                        <div key={label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 90, fontSize: 12, color: COLORS.textMid, fontWeight: 500 }}>{label}</div>
                          <ProgressBar used={used} total={total} color={color} />
                          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, minWidth: 70, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                            {used} / {total} <span style={{ fontWeight: 400, color: COLORS.textLight }}>days</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CALENDAR ── */}
        {tab === "calendar" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, margin: "0 0 6px" }}>Leave Calendar</h1>
            <p style={{ color: COLORS.textMid, fontSize: 13, margin: "0 0 24px" }}>
              {today.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </p>
            <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${COLORS.border}`, padding: 24 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                  <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: COLORS.textLight, padding: "6px 0", letterSpacing: 0.6 }}>{d}</div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: monthDays }).map((_, i) => {
                  const day = i + 1;
                  const dayLeaves = leavesOnDay(day);
                  const isToday = day === today.getDate();
                  return (
                    <div key={day} style={{
                      minHeight: 72, borderRadius: 8, padding: 6,
                      background: isToday ? COLORS.cobaltLight : COLORS.surface,
                      border: `1.5px solid ${isToday ? COLORS.cobalt : COLORS.border}`,
                    }}>
                      <div style={{ fontSize: 12, fontWeight: isToday ? 800 : 500, color: isToday ? COLORS.cobalt : COLORS.text, marginBottom: 4 }}>{day}</div>
                      {dayLeaves.slice(0, 2).map(l => {
                        const emp = getEmployee(l.empId);
                        return (
                          <div key={l.id} style={{
                            fontSize: 9.5, fontWeight: 600,
                            background: COLORS.cobalt, color: "#fff",
                            borderRadius: 4, padding: "2px 5px", marginBottom: 2,
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                          }}>{emp?.name.split(" ")[0]}</div>
                        );
                      })}
                      {dayLeaves.length > 2 && <div style={{ fontSize: 9, color: COLORS.cobalt, fontWeight: 700 }}>+{dayLeaves.length - 2} more</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── New Leave Modal ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,28,46,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: 460, maxWidth: "92vw", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.navy }}>New Leave Request</h2>
              <button onClick={() => { setShowModal(false); setFormErr(""); }} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: COLORS.textLight }}>×</button>
            </div>
            {[
              { label: "Employee *", el: <select value={form.empId} onChange={e => setForm(f => ({ ...f, empId: e.target.value }))} style={inputStyle}><option value="">Select employee</option>{EMPLOYEES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select> },
              { label: "Leave Type *", el: <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={inputStyle}>{LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}</select> },
              { label: "Start Date *", el: <input type="date" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} style={inputStyle} /> },
              { label: "End Date *", el: <input type="date" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} style={inputStyle} /> },
              { label: "Reason *", el: <textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} rows={3} placeholder="Brief reason for leave..." style={{ ...inputStyle, resize: "vertical" }} /> },
            ].map(({ label, el }) => (
              <div key={label} style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.textMid, display: "block", marginBottom: 6 }}>{label}</label>
                {el}
              </div>
            ))}
            {form.from && form.to && new Date(form.from) <= new Date(form.to) && (
              <div style={{ fontSize: 12, color: COLORS.cobalt, fontWeight: 600, marginBottom: 12, padding: "8px 12px", background: COLORS.cobaltLight, borderRadius: 8 }}>
                Duration: {countDays(form.from, form.to)} day{countDays(form.from, form.to) > 1 ? "s" : ""}
              </div>
            )}
            {formErr && <div style={{ fontSize: 12, color: COLORS.rose, marginBottom: 14, padding: "8px 12px", background: COLORS.roseLight, borderRadius: 8 }}>{formErr}</div>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => { setShowModal(false); setFormErr(""); }} style={{ padding: "10px 20px", borderRadius: 9, border: `1px solid ${COLORS.border}`, background: "#fff", color: COLORS.textMid, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button onClick={submitLeave} style={{ padding: "10px 22px", borderRadius: 9, border: "none", background: COLORS.cobalt, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Submit Request</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {detailLeave && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,28,46,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: 440, maxWidth: "92vw", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: COLORS.navy }}>Leave Details</h2>
              <button onClick={() => setDetailLeave(null)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: COLORS.textLight }}>×</button>
            </div>
            {(() => {
              const emp = getEmployee(detailLeave.empId);
              return (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px", background: COLORS.surface, borderRadius: 12, marginBottom: 20 }}>
                    <Avatar initials={emp?.avatar} size={48} color={COLORS.navy} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16 }}>{emp?.name}</div>
                      <div style={{ fontSize: 12, color: COLORS.textLight }}>{emp?.role} · {emp?.dept}</div>
                    </div>
                    <div style={{ marginLeft: "auto" }}><Badge status={detailLeave.status} /></div>
                  </div>
                  {[
                    ["Leave Type", detailLeave.type],
                    ["Duration", `${fmtDate(detailLeave.from)} → ${fmtDate(detailLeave.to)}`],
                    ["Total Days", `${detailLeave.days} day${detailLeave.days > 1 ? "s" : ""}`],
                    ["Applied On", fmtDate(detailLeave.appliedOn)],
                    ["Reason", detailLeave.reason],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", gap: 16, marginBottom: 12, alignItems: "flex-start" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.textLight, width: 90, flexShrink: 0 }}>{k}</div>
                      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                  {detailLeave.status === "Pending" && (
                    <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                      <button onClick={() => handleApprove(detailLeave.id)} style={{ flex: 1, padding: "11px", background: COLORS.emerald, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Approve</button>
                      <button onClick={() => handleReject(detailLeave.id)} style={{ flex: 1, padding: "11px", background: COLORS.rose, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Reject</button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, padding: "13px 20px",
          background: toast.color, color: "#fff", borderRadius: 12,
          fontSize: 13, fontWeight: 700, zIndex: 2000,
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          animation: "slideUp .25s ease",
        }}>{toast.msg}</div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        select, input, textarea { font-family: inherit; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 13px", borderRadius: 9,
  border: `1.5px solid ${COLORS.border}`, fontSize: 13.5,
  color: COLORS.text, outline: "none", background: "#fff",
};