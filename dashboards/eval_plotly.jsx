import React, { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import { Controls, useQuery } from "@malloyyo/dashboard";

// Neutral gray for the baseline (A), one accent for the group we care about (B).
const GRAY = "#9aa0a6";
const ACCENT = "#d9480f";

export default function Dashboard({ dashboard, givens }) {
  const { rows } = useQuery({ query: "speed_a_vs_b", givens });
  const ref = useRef(null);

  useEffect(() => {
    if (!rows || !ref.current) return;
    const x = rows.map((r) => `${r.speed_limit_group}-${r.speed_limit_group + 9}`);
    // customdata feeds the tooltip: [gap, n vehicles, n speeders]
    const customdata = rows.map((r) => [r.gap_mph, r.n_vehicles, r.n_speeders]);
    const hover = (who) =>
      `<b>Posted %{x} mph</b><br>${who}: %{y:.1f} mph<br>` +
      `Gap, B minus A: %{customdata[0]:+.1f} mph<br>` +
      `%{customdata[1]:,} vehicles with known speed (%{customdata[2]:,} over by more than 5 mph)<extra></extra>`;

    Plotly.react(
      ref.current,
      [
        {
          type: "bar",
          name: "A: All vehicles",
          x,
          y: rows.map((r) => r.avg_speed_a_all),
          customdata,
          marker: { color: GRAY },
          hovertemplate: hover("All vehicles"),
        },
        {
          type: "bar",
          name: "B: Significant speeders (>5 mph over)",
          x,
          y: rows.map((r) => r.avg_speed_b_significant),
          customdata,
          marker: { color: ACCENT },
          hovertemplate: hover("Significant speeders"),
        },
      ],
      {
        barmode: "group",
        xaxis: { title: { text: "Posted speed limit (mph)" }, type: "category" },
        yaxis: { title: { text: "Average travel speed (mph)" }, rangemode: "tozero" },
        legend: { orientation: "h", y: 1.12 },
        margin: { t: 40, l: 60, r: 20, b: 60 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
      },
      { displaylogo: false, responsive: true }
    );
  }, [rows]);

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, lineHeight: 1.25 }}>{dashboard.title}</h1>
      <p style={{ color: "var(--dash-muted)", marginTop: 0 }}>
        Average travel speed at the time of a fatal crash, by posted speed limit. Point at a bar for the gap and the
        number of vehicles behind it; groups with few vehicles (limits under 20 and 80+) are noisy.
      </p>
      <Controls />
      <div ref={ref} style={{ height: 420 }} />
    </div>
  );
}
