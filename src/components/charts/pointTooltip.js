export function pointTooltip(svg, viewport, height) {
  const tooltip = svg
    .append("g")
    .attr("display", "none")
    .attr("pointer-events", "none")
    .attr("class", "point-tooltip");
  const background = tooltip
    .append("rect")
    .attr("fill", "var(--color-paper)")
    .attr("stroke", "var(--color-ink)");
  const label = tooltip.append("g").attr("font-size", 12).attr("fill", "currentColor");

  return {
    show(x, y, lines) {
      tooltip.raise().attr("display", null);
      const text = label
        .selectAll("text")
        .data(lines)
        .join("text")
        .attr("x", 8)
        .attr("y", (_, index) => 15 + index * 16)
        .attr("font-weight", (_, index) => (index === 0 ? 700 : 400))
        .text((line) => line);
      const width = Math.max(...text.nodes().map((line) => line.getComputedTextLength())) + 16;
      const boxHeight = lines.length * 16 + 8;
      const visibleRight = viewport.scrollLeft + viewport.clientWidth;
      const left =
        x + width + 9 <= visibleRight ? x + 9 : Math.max(viewport.scrollLeft, x - width - 9);
      tooltip.attr("transform", `translate(${left},${Math.min(y, height - boxHeight - 2)})`);
      background.attr("width", width).attr("height", boxHeight);
    },
    hide() {
      tooltip.attr("display", "none");
    },
  };
}
