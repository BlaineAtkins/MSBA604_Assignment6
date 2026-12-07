import React, { useState } from "react";
import { Controls, useQuery } from "@malloyyo/dashboard";

// Neutral gray for the baseline (A), one accent for the group we care about (B).
const GRAY = "#9aa0a6";
const ACCENT = "#d9480f";

const mph = (v) => (v == null ? "n/a" : v.toFixed(1));
const label = (g) => `${g}-${g + 9}`;

export default function Dashboard({ dashboard, givens }) {
  const { rows, loading, error } = useQuery({ query: "speed_a_vs_b", givens });
  const [hover, setHover] = useState(null);

  if (error) return <p style={{ padding: 24 }}>Could not load the data: {String(error.message || error)}</p>;
  if (loading || !rows) return <p style={{ padding: 24 }}>Loading…</p>;

  // Bars start at zero and share one scale so A and B can be compared by length.
  const max = Math.max(1, ...rows.flatMap((r) => [r.avg_speed_a_all || 0, r.avg_speed_b_significant || 0]));
  const pct = (v) => `${((v || 0) / max) * 100}%`;

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, lineHeight: 1.25 }}>{dashboard.title}</h1>
      <p style={{ color: "var(--dash-muted)", marginTop: 0 }}>
        Average travel speed at the time of a fatal crash, by posted speed limit.
      </p>
      <Controls />

      <div style={{ display: "flex", gap: 16, margin: "16px 0 8px", fontSize: 14 }}>
        <span><span style={{ display: "inline-block", width: 12, height: 12, background: GRAY, marginRight: 6 }} />A: All vehicles</span>
        <span><span style={{ display: "inline-block", width: 12, height: 12, background: ACCENT, marginRight: 6 }} />B: Significant speeders (&gt;5 mph over)</span>
      </div>

      {rows.map((r) => {
        const thin = r.n_vehicles < 100;
        return (
          <div
            key={r.speed_limit_group}
            onMouseEnter={() => setHover(r)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "grid",
              gridTemplateColumns: "90px 1fr 70px",
              alignItems: "center",
              gap: 8,
              margin: "6px 0",
              padding: "4px 6px",
              borderRadius: 6,
              background: hover === r ? "var(--dash-chip-bg)" : "transparent",
            }}
          >
            <span>
              {label(r.speed_limit_group)} mph
              {thin && <span title="Fewer than 100 vehicles: treat as noisy" style={{ color: "var(--dash-muted)" }}> *</span>}
            </span>
            <div>
              <div style={{ width: pct(r.avg_speed_a_all), height: 12, background: GRAY, marginBottom: 3 }} />
              <div style={{ width: pct(r.avg_speed_b_significant), height: 12, background: ACCENT }} />
            </div>
            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
              {r.gap_mph == null ? "" : `+${mph(r.gap_mph)}`}
            </span>
          </div>
        );
      })}

      {/* The mouse-over updates a sentence rather than popping up a box. */}
      <p style={{ minHeight: 44, marginTop: 16 }}>
        {hover
          ? `Posted ${label(hover.speed_limit_group)} mph: all vehicles averaged ${mph(hover.avg_speed_a_all)} mph, significant speeders ${mph(hover.avg_speed_b_significant)} mph (${hover.gap_mph == null ? "n/a" : "+" + mph(hover.gap_mph)} mph gap). Based on ${hover.n_vehicles.toLocaleString()} vehicles with a known speed, ${hover.n_speeders.toLocaleString()} of them more than 5 mph over.`
          : "Point at a row for the gap and the number of vehicles behind it. The column on the right is the gap in mph (B minus A). * = fewer than 100 vehicles."}
      </p>
    </div>
  );
}
