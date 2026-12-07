import React from "react";
import { Controls, VegaChart } from "@malloyyo/dashboard";

// Neutral gray for the baseline (A), one accent for the group we care about (B).
const GRAY = "#9aa0a6";
const ACCENT = "#d9480f";

const spec = {
  transform: [
    // Readable x-axis label: 30 -> "30-39"
    { calculate: "datum.speed_limit_group + '-' + (datum.speed_limit_group + 9)", as: "limit_label" },
    // Wide (A, B columns) -> long rows so the two measures can be drawn side by side.
    { fold: ["avg_speed_a_all", "avg_speed_b_significant"], as: ["series", "mph"] },
    {
      calculate:
        "datum.series === 'avg_speed_a_all' ? 'A: All vehicles' : 'B: Significant speeders (>5 mph over)'",
      as: "model",
    },
  ],
  mark: { type: "bar" },
  encoding: {
    x: {
      field: "limit_label",
      type: "ordinal",
      sort: { field: "speed_limit_group", op: "min" },
      title: "Posted speed limit (mph)",
      axis: { labelAngle: 0 },
    },
    xOffset: { field: "model" },
    y: {
      field: "mph",
      type: "quantitative",
      title: "Average travel speed (mph)",
      scale: { zero: true },
    },
    color: {
      field: "model",
      type: "nominal",
      title: null,
      scale: {
        domain: ["A: All vehicles", "B: Significant speeders (>5 mph over)"],
        range: [GRAY, ACCENT],
      },
      legend: { orient: "top" },
    },
    // Tooltip answers "what do I want to know next?": the gap between A and B, and how many vehicles are behind it.
    tooltip: [
      { field: "limit_label", title: "Posted limit (mph)" },
      { field: "model", title: "Group" },
      { field: "mph", title: "Avg speed (mph)", format: ".1f" },
      { field: "gap_mph", title: "Gap, B minus A (mph)", format: "+.1f" },
      { field: "n_vehicles", title: "Vehicles with known speed (n)", format: "," },
      { field: "n_speeders", title: "Of those, >5 mph over (n)", format: "," },
    ],
  },
  height: 360,
  width: "container",
};

export default function Dashboard({ dashboard, givens }) {
  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, lineHeight: 1.25 }}>{dashboard.title}</h1>
      <p style={{ color: "var(--dash-muted)", marginTop: 0 }}>
        Average travel speed at the time of a fatal crash, by posted speed limit. Point at a bar for the gap and the
        number of vehicles behind it; groups with few vehicles (limits under 20 and 80+) are noisy.
      </p>
      <Controls />
      <VegaChart spec={spec} query="speed_a_vs_b" givens={givens} />
    </div>
  );
}
