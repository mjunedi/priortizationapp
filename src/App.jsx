import React, { useState, useMemo } from "react";

/* ============================================================
   EMIDS INITIATIVE PRIORITIZER — config-driven, reusable
   To customize for another client: edit CONFIG only.
   ============================================================ */

const CONFIG = {
  brand: {
    org: "EMIDS",
    navy: "#13294B",
    teal: "#0E9E94",
    blue: "#2C6BB3",
    green: "#6FB43F",
    gray: "#5A6B7D",
  },
  client: "NHPRI",
  title: "NHPRI Initiative Prioritizer",
  subtitle: "Rate business priority & readiness across 9 initiatives → see your priority map",
  dimensions: {
    x: { key: "readiness", label: "Readiness", question: "How prepared is NHPRI to execute — data, technology, process, people?" },
    y: { key: "priority", label: "Business Priority", question: "Strategic alignment, business impact, urgency, and expected value" },
  },
  highThreshold: 3.5, // ratings of 4–5 count as "high"
  stakeholderRoles: ["Business Leader", "Technology Leader", "Data Leader", "Operations", "Finance"],
  tracks: [
    {
      id: "transformation",
      name: "Transformation Track",
      dot: "#2C6BB3",
      initiatives: [
        { id: "c2c", name: "Contract-to-Claims", detail: "Stated priority — business case submitted. End-to-end contract → claims data flow.", tag: "Data" },
        { id: "stars", name: "Stars / HEDIS / Risk Adjustment Repository", detail: "Consolidated quality & RA data repository — considered low-hanging fruit.", tag: "Data" },
        { id: "aium", name: "AI within Utilization Management", detail: "Previously identified priority — current status needs validation.", tag: "AI" },
        { id: "callcenter", name: "Call Center Digital Roadmap", detail: "Address growing call-center volume through digital deflection & member self-service.", tag: "CX" },
      ],
    },
    {
      id: "optimization",
      name: "Optimization Track",
      dot: "#0E9E94",
      initiatives: [
        { id: "support", name: "Support Optimization", detail: "Considered very important — current support model efficiency & cost.", tag: "Ops" },
        { id: "hrp", name: "HRP Configuration Optimization", detail: "Newly requested — HealthRules Payer configuration complexity & operational pain.", tag: "Ops" },
        { id: "finops", name: "E6 Data / Cloud FinOps", detail: "Cloud cost visibility, allocation, and optimization.", tag: "FinOps" },
        { id: "agents", name: "AI Agents for Support Functions", detail: "Reduce hiring needs; improve efficiency and cost through agentic automation.", tag: "AI" },
        { id: "recon", name: "Balance & Control / Reconciliation", detail: "Close the current manual reconciliation gap; financial & operational risk.", tag: "Governance" },
      ],
    },
  ],
};

const QUADRANTS = {
  actNow: { name: "ACT NOW", desc: "High priority · Low readiness", color: "#D64541", bg: "#FDEDEC", note: "Lead the engagement here" },
  quickWin: { name: "QUICK WIN", desc: "High priority · High readiness", color: "#2E8B57", bg: "#EAF7EF", note: "Deliver early value" },
  defer: { name: "DEFER", desc: "Low priority · Low readiness", color: "#5A6B7D", bg: "#F1F3F5", note: "Revisit next cycle" },
  foundation: { name: "BUILD FOUNDATION", desc: "Low priority · High readiness", color: "#C98A1B", bg: "#FDF6E8", note: "Prepare while capacity allows" },
};

const TAG_COLORS = {
  Data: { bg: "#E3F2FD", fg: "#1B5FA8" },
  AI: { bg: "#EDE7F6", fg: "#5E35B1" },
  CX: { bg: "#FFF3E0", fg: "#B26A00" },
  Ops: { bg: "#E0F2F1", fg: "#00695C" },
  FinOps: { bg: "#E8F5E9", fg: "#2E7D32" },
  Governance: { bg: "#FBE9E7", fg: "#B23C17" },
};

const allInitiatives = CONFIG.tracks.flatMap((t) => t.initiatives.map((i) => ({ ...i, track: t.name, trackId: t.id })));

function quadrantOf(r, hi) {
  if (r.priority == null || r.readiness == null) return null;
  const hp = r.priority > hi, hr = r.readiness > hi;
  if (hp && !hr) return "actNow";
  if (hp && hr) return "quickWin";
  if (!hp && !hr) return "defer";
  return "foundation";
}

function Stars({ value, onChange, color }) {
  const [hover, setHover] = useState(null);
  const shown = hover ?? value ?? 0;
  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(value === n ? null : n)}
          onMouseEnter={() => setHover(n)}
          aria-label={`${n} of 5`}
          className="text-xl leading-none transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-1 rounded"
          style={{ color: n <= shown ? color : "#D5DBE3" }}
        >
          ★
        </button>
      ))}
      <span className="ml-2 text-xs font-semibold w-8" style={{ color: value ? color : "#9AA5B1" }}>
        {value ? `${value}/5` : "—"}
      </span>
    </div>
  );
}

function ScopePanel({ rated, quadCounts }) {
  const { brand } = CONFIG;
  if (rated.length < 3)
    return (
      <div className="text-sm text-gray-500 leading-relaxed">
        Rate at least 3 initiatives to generate a suggested engagement scope.
      </div>
    );

  const byGap = [...rated].sort((a, b) => b.gap - a.gap || b.priority - a.priority);
  const actNow = byGap.filter((r) => r.quad === "actNow");
  const quickWin = byGap.filter((r) => r.quad === "quickWin");
  const foundation = byGap.filter((r) => r.quad === "foundation");

  const aiItems = rated.filter((r) => r.tag === "AI");
  const aiReadinessLow = aiItems.length > 0 && aiItems.reduce((s, r) => s + r.readiness, 0) / aiItems.length < 3;

  const trackCount = { transformation: 0, optimization: 0 };
  [...actNow, ...quickWin].forEach((r) => trackCount[r.trackId]++);
  const dominant = trackCount.transformation >= trackCount.optimization ? "Transformation" : "Optimization";

  const title =
    actNow.length > 0
      ? dominant === "Transformation"
        ? "Data & AI Transformation Blueprint"
        : "Operational Excellence & Readiness Program"
      : quickWin.length > 0
      ? "Quick-Win Delivery Sprint"
      : "Foundation & Readiness Assessment";

  const workstreams = [...actNow, ...quickWin, ...foundation].slice(0, 3);

  return (
    <div>
      <div className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: brand.teal }}>
        Recommended Scope · 6–8 Weeks
      </div>
      <div className="text-lg font-extrabold mb-2" style={{ color: brand.navy }}>{title}</div>
      <p className="text-sm text-gray-600 leading-relaxed mb-3">
        Your highest-gap initiatives cluster in the <b>{dominant} Track</b>. The critical path pairs
        priority delivery with the readiness gaps your ratings surfaced.
      </p>
      {actNow.length > 0 && (
        <div className="flex items-start gap-2 text-sm rounded-lg px-3 py-2 mb-3" style={{ background: "#FDEDEC", color: "#B03A2E" }}>
          <span>⚠</span>
          <span><b>{actNow.length} initiative{actNow.length > 1 ? "s" : ""} in ACT NOW</b> — high priority, low readiness. These should lead the engagement.</span>
        </div>
      )}
      {aiReadinessLow && (
        <div className="flex items-start gap-2 text-sm rounded-lg px-3 py-2 mb-3" style={{ background: "#EDE7F6", color: "#4527A0" }}>
          <span>◆</span>
          <span><b>AI readiness gap detected.</b> Data readiness must be measured and closed before AI initiatives scale — recommend a Data & AI Readiness workstream.</span>
        </div>
      )}
      <ol className="space-y-2">
        {workstreams.map((w, i) => (
          <li key={w.id} className="flex items-start gap-3">
            <span className="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: brand.teal }}>
              {i + 1}
            </span>
            <span className="text-sm leading-snug" style={{ color: brand.navy }}>
              <b>{w.name}</b>
              <span className="text-gray-500"> — {w.quad === "actNow" ? "accelerate & close readiness gaps" : w.quad === "quickWin" ? "deliver as early proof of value" : "stand up foundations now"}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function App() {
  const { brand } = CONFIG;
  const [ratings, setRatings] = useState({});
  const [notes, setNotes] = useState({});
  const [openNote, setOpenNote] = useState({});
  const [role, setRole] = useState("");
  const [copied, setCopied] = useState(false);

  const setRating = (id, dim, val) =>
    setRatings((p) => ({ ...p, [id]: { ...(p[id] || {}), [dim]: val } }));

  const rated = useMemo(() => {
    return allInitiatives
      .map((init) => {
        const r = ratings[init.id] || {};
        if (r.priority == null || r.readiness == null) return null;
        const quad = quadrantOf(r, CONFIG.highThreshold);
        return { ...init, ...r, quad, gap: r.priority + (5 - r.readiness) };
      })
      .filter(Boolean);
  }, [ratings]);

  const ratedCount = rated.length;
  const quadCounts = useMemo(() => {
    const c = { actNow: 0, quickWin: 0, defer: 0, foundation: 0 };
    rated.forEach((r) => c[r.quad]++);
    return c;
  }, [rated]);

  const topPriorities = useMemo(
    () => [...rated].sort((a, b) => b.gap - a.gap || b.priority - a.priority).slice(0, 8),
    [rated]
  );

  const exportJson = () => {
    const payload = {
      client: CONFIG.client,
      stakeholderRole: role || "Unspecified",
      exportedAt: new Date().toISOString(),
      assessments: allInitiatives.map((i) => ({
        initiative: i.name,
        track: i.track,
        tag: i.tag,
        priority: ratings[i.id]?.priority ?? null,
        readiness: ratings[i.id]?.readiness ?? null,
        rationale: notes[i.id] || "",
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${CONFIG.client.toLowerCase()}-assessment-${(role || "stakeholder").toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quadLabel = (q) => (q ? QUADRANTS[q].name.replace("BUILD FOUNDATION", "Build Foundation").replace("ACT NOW", "Act Now").replace("QUICK WIN", "Quick Win").replace("DEFER", "Defer") : "");

  return (
    <div className="min-h-screen" style={{ background: "#F4F6F9", fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 z-20 shadow-md" style={{ background: brand.navy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 rounded font-extrabold text-white text-sm tracking-wide" style={{ background: brand.teal }}>
            {brand.org}
          </div>
          <div className="flex-1 min-w-[220px]">
            <h1 className="text-white text-lg sm:text-xl font-bold leading-tight">{CONFIG.title}</h1>
            <p className="text-xs sm:text-sm" style={{ color: "#AFC0D8" }}>{CONFIG.subtitle}</p>
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="text-sm rounded-lg px-3 py-2 bg-white/10 text-white border border-white/20 focus:outline-none"
          >
            <option value="" style={{ color: "#333" }}>I am rating as…</option>
            {CONFIG.stakeholderRoles.map((r) => (
              <option key={r} value={r} style={{ color: "#333" }}>{r}</option>
            ))}
          </select>
          <div className="px-3 py-1.5 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/20">
            Rated: <b>{ratedCount}</b> / {allInitiatives.length}
          </div>
          <button
            onClick={() => { setRatings({}); setNotes({}); }}
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white border border-white/25 hover:bg-white/10 transition"
          >
            ↺ Reset
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* LEFT — initiative cards */}
        <div className="space-y-8">
          {CONFIG.tracks.map((track) => (
            <section key={track.id}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: track.dot }} />
                <h2 className="text-sm font-extrabold tracking-widest uppercase" style={{ color: brand.navy }}>
                  {track.name}
                </h2>
                <span className="ml-auto text-xs text-gray-400 font-medium">{track.initiatives.length} initiatives</span>
              </div>
              <div className="space-y-3">
                {track.initiatives.map((init) => {
                  const r = ratings[init.id] || {};
                  const tc = TAG_COLORS[init.tag] || { bg: "#EEE", fg: "#555" };
                  const done = r.priority != null && r.readiness != null;
                  return (
                    <div key={init.id} className="bg-white rounded-xl shadow-sm border p-4 transition" style={{ borderColor: done ? brand.teal + "55" : "#E6EAF0" }}>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <div className="font-bold leading-snug" style={{ color: brand.navy }}>{init.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">{init.detail}</div>
                        </div>
                        <span className="text-[11px] font-bold px-2 py-1 rounded-full shrink-0" style={{ background: tc.bg, color: tc.fg }}>
                          {init.tag}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-1">{CONFIG.dimensions.y.label}</div>
                          <Stars value={r.priority ?? null} onChange={(v) => setRating(init.id, "priority", v)} color={brand.blue} />
                        </div>
                        <div>
                          <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-1">{CONFIG.dimensions.x.label}</div>
                          <Stars value={r.readiness ?? null} onChange={(v) => setRating(init.id, "readiness", v)} color={brand.teal} />
                        </div>
                      </div>
                      <div className="mt-2">
                        {openNote[init.id] ? (
                          <textarea
                            value={notes[init.id] || ""}
                            onChange={(e) => setNotes((p) => ({ ...p, [init.id]: e.target.value }))}
                            placeholder="Why this rating? Capture the evidence (e.g., 'call volume up 25% in 12 months')…"
                            className="w-full text-sm border rounded-lg p-2 focus:outline-none focus:ring-1"
                            style={{ borderColor: "#D5DBE3" }}
                            rows={2}
                          />
                        ) : (
                          <button
                            onClick={() => setOpenNote((p) => ({ ...p, [init.id]: true }))}
                            className="text-xs font-semibold hover:underline"
                            style={{ color: brand.blue }}
                          >
                            {notes[init.id] ? `✎ Rationale: ${notes[init.id].slice(0, 60)}…` : "+ Add rationale"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* RIGHT — priority map & outputs */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: brand.teal }} />
            <h2 className="text-sm font-extrabold tracking-widest uppercase" style={{ color: brand.navy }}>Priority Map</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {["actNow", "quickWin", "defer", "foundation"].map((q) => (
              <div key={q} className="rounded-xl p-3" style={{ background: QUADRANTS[q].bg, outline: q === "actNow" && quadCounts.actNow > 0 ? `2px solid ${QUADRANTS[q].color}` : "none" }}>
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-extrabold tracking-wide" style={{ color: QUADRANTS[q].color }}>{QUADRANTS[q].name}</div>
                  <div className="text-lg font-extrabold" style={{ color: QUADRANTS[q].color }}>{quadCounts[q]}</div>
                </div>
                <div className="h-0.5 w-8 my-1.5 rounded" style={{ background: QUADRANTS[q].color }} />
                <div className="text-[11px] text-gray-500 leading-tight">{QUADRANTS[q].desc}</div>
              </div>
            ))}
          </div>

          {/* Scatter */}
          <div className="bg-white rounded-xl shadow-sm border p-3" style={{ borderColor: "#E6EAF0" }}>
            <svg viewBox="0 0 300 240" className="w-full">
              <line x1="150" y1="20" x2="150" y2="220" stroke="#E1E6ED" strokeDasharray="4 3" />
              <line x1="30" y1="120" x2="290" y2="120" stroke="#E1E6ED" strokeDasharray="4 3" />
              <rect x="30" y="20" width="260" height="200" fill="none" stroke="#D5DBE3" rx="8" />
              <text x="12" y="126" fontSize="9" fill="#9AA5B1" transform="rotate(-90 12 126)" textAnchor="middle">BUSINESS PRIORITY →</text>
              <text x="160" y="236" fontSize="9" fill="#9AA5B1" textAnchor="middle">READINESS →</text>
              <text x="38" y="32" fontSize="8" fontWeight="bold" fill={QUADRANTS.actNow.color}>ACT NOW</text>
              <text x="230" y="32" fontSize="8" fontWeight="bold" fill={QUADRANTS.quickWin.color}>QUICK WIN</text>
              <text x="38" y="214" fontSize="8" fontWeight="bold" fill={QUADRANTS.defer.color}>DEFER</text>
              <text x="212" y="214" fontSize="8" fontWeight="bold" fill={QUADRANTS.foundation.color}>FOUNDATION</text>
              {rated.map((r, i) => {
                const jitter = (i % 3 - 1) * 6;
                const cx = 30 + ((r.readiness - 0.5) / 5) * 260 + jitter;
                const cy = 220 - ((r.priority - 0.5) / 5) * 200 + jitter;
                return (
                  <g key={r.id}>
                    <circle cx={cx} cy={cy} r="7" fill={QUADRANTS[r.quad].color} opacity="0.85" />
                    <title>{r.name}</title>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Top priorities */}
          <div className="bg-white rounded-xl shadow-sm border p-4" style={{ borderColor: "#E6EAF0" }}>
            <div className="text-xs font-extrabold tracking-widest uppercase mb-3" style={{ color: brand.navy }}>
              Top Priorities <span className="text-gray-400 normal-case font-medium">(by gap score)</span>
            </div>
            {topPriorities.length === 0 ? (
              <div className="text-sm text-gray-400">Rate initiatives to see rankings.</div>
            ) : (
              <ol className="space-y-2">
                {topPriorities.map((r, i) => (
                  <li key={r.id} className="flex items-center gap-2 text-sm">
                    <span className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0" style={{ background: brand.navy, color: "white" }}>{i + 1}</span>
                    <span className="flex-1 truncate" style={{ color: brand.navy }}>{r.name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: QUADRANTS[r.quad].bg, color: QUADRANTS[r.quad].color }}>
                      {quadLabel(r.quad)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Suggested scope */}
          <div className="bg-white rounded-xl shadow-sm border p-4" style={{ borderColor: "#E6EAF0" }}>
            <div className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: brand.navy }}>Suggested {brand.org} Scope</div>
            <ScopePanel rated={rated} quadCounts={quadCounts} />
          </div>

          {/* Export */}
          <button
            onClick={exportJson}
            disabled={ratedCount === 0}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition disabled:opacity-40"
            style={{ background: brand.teal }}
          >
            {copied ? "✓ Assessment exported" : `⬇ Export ${role ? role + " " : ""}assessment (JSON)`}
          </button>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Each stakeholder exports their own assessment. Collected files feed the consensus & variance view in the aggregation step.
          </p>
        </aside>
      </main>
    </div>
  );
}
