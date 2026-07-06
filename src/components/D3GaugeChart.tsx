import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

interface GaugeProps {
  value: number;
  min: number;
  max: number;
  title: string;
  unit?: string;
  type: "sharpe" | "drawdown";
}

export const D3GaugeChart: React.FC<GaugeProps> = ({
  value,
  min,
  max,
  title,
  unit = "",
  type,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous SVG contents
    d3.select(svgRef.current).selectAll("*").remove();

    const width = 240;
    const height = 150;

    const svg = d3
      .select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height - 20})`);

    const radius = Math.min(width, height * 2) / 2 - 20;

    // Angles: -Math.PI / 2 to Math.PI / 2 (semi-circle)
    const startAngle = -Math.PI / 2;
    const endAngle = Math.PI / 2;

    // Scale to map value to angle
    const scale = d3
      .scaleLinear()
      .domain([min, max])
      .range([startAngle, endAngle]);

    // Clamped value for visual needle representation
    const clampedValue = Math.max(min, Math.min(max, value));
    const angle = scale(clampedValue);

    // Arc generators
    const arcGenerator = d3
      .arc<any>()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle((d) => d.start)
      .endAngle((d) => d.end)
      .cornerRadius(4);

    // Color bands depending on gauge type
    let bands: { start: number; end: number; color: string }[] = [];
    if (type === "sharpe") {
      // Sharpe Ratio: higher is better (green). Red -> Yellow -> Green
      const step = (endAngle - startAngle) / 3;
      bands = [
        { start: startAngle, end: startAngle + step, color: "#ef4444" }, // Red (Poor)
        { start: startAngle + step, end: startAngle + 2 * step, color: "#eab308" }, // Yellow (Good)
        { start: startAngle + 2 * step, end: endAngle, color: "#10b981" }, // Green (Excellent)
      ];
    } else {
      // Max Drawdown: lower is better (green). Green -> Yellow -> Red
      const step = (endAngle - startAngle) / 3;
      bands = [
        { start: startAngle, end: startAngle + step, color: "#10b981" }, // Green (Low risk)
        { start: startAngle + step, end: startAngle + 2 * step, color: "#eab308" }, // Yellow (Moderate risk)
        { start: startAngle + 2 * step, end: endAngle, color: "#ef4444" }, // Red (High risk)
      ];
    }

    // Draw the color bands
    svg
      .selectAll(".band")
      .data(bands)
      .enter()
      .append("path")
      .attr("class", "band")
      .attr("d", arcGenerator)
      .attr("fill", (d) => d.color)
      .attr("opacity", 0.8);

    // Draw the needle hub (center circle)
    svg
      .append("circle")
      .attr("r", 8)
      .attr("fill", "#1e293b")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2);

    // Draw the needle line
    const needleLength = radius - 8;
    const needle = svg
      .append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -needleLength)
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 3)
      .attr("stroke-linecap", "round")
      // Start needle at -90 degrees (startAngle)
      .attr("transform", `rotate(${(startAngle * 180) / Math.PI})`);

    // Animate needle to its correct angle
    const targetDegrees = (angle * 180) / Math.PI;
    needle
      .transition()
      .duration(1200)
      .ease(d3.easeElasticOut)
      .attr("transform", `rotate(${targetDegrees})`);

    // Add min/max labels below the gauge edges
    svg
      .append("text")
      .attr("x", -radius)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .attr("fill", "#64748b")
      .attr("font-size", "10px")
      .attr("font-family", "monospace")
      .text(`${min}${unit}`);

    svg
      .append("text")
      .attr("x", radius)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .attr("fill", "#64748b")
      .attr("font-size", "10px")
      .attr("font-family", "monospace")
      .text(`${max}${unit}`);

  }, [value, min, max, type, unit]);

  // Status message
  let statusText = "";
  let statusColor = "";
  if (type === "sharpe") {
    if (value < 1.0) {
      statusText = "Sub-Optimal Risk/Reward";
      statusColor = "text-red-400";
    } else if (value < 2.0) {
      statusText = "Good Risk/Reward";
      statusColor = "text-yellow-400";
    } else {
      statusText = "Excellent Sharpe Ratio";
      statusColor = "text-emerald-400";
    }
  } else {
    if (value < 10) {
      statusText = "Low Volatility Risk";
      statusColor = "text-emerald-400";
    } else if (value < 25) {
      statusText = "Moderate Portfolio Risk";
      statusColor = "text-yellow-400";
    } else {
      statusText = "Elevated Peak Drawdown";
      statusColor = "text-red-400";
    }
  }

  return (
    <div className="flex flex-col items-center bg-[#14171C]/60 border border-gray-800/80 rounded-lg p-4 shadow-lg w-full">
      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 font-mono">
        {title}
      </div>
      
      <div className="relative flex justify-center items-center h-28 my-1">
        <svg ref={svgRef}></svg>
        <div className="absolute bottom-1 text-center">
          <div className="text-xl font-extrabold text-white font-mono tracking-tight">
            {value.toFixed(2)}
            {unit}
          </div>
        </div>
      </div>

      <div className={`text-[11px] font-bold font-mono mt-2 ${statusColor} text-center`}>
        {statusText}
      </div>
    </div>
  );
};
