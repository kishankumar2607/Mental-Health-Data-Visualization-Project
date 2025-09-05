const tooltip = d3.select("#tooltip");

// Create the disorders chart
function createDisordersChart(data) {
  const container = d3.select("#disorders-chart");
  container.selectAll("*").remove();

  // Set up dimensions and margins
  const margin = { top: 30, right: 30, bottom: 30, left: 30 };
  const width = 680 - margin.left - margin.right;
  const height = 520 - margin.top - margin.bottom;
  const radius = Math.min(width, height) / 2;

  // Create SVG element
  const svg = container
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr(
      "transform",
      `translate(${(width + margin.left + margin.right) / 2}, ${
        (height + margin.top + margin.bottom) / 2
      })`
    );

  // Roll up totals by Disorder (modern d3-rollup)
  const roll = d3.rollup(
    data,
    (v) => d3.sum(v, (d) => +d.Disorder_Percentage),
    (d) => d.Disorder
  );
  const disorderData = Array.from(roll, ([disorder, total]) => ({
    disorder,
    total,
  }));

  // Sort by total descending
  const pie = d3
    .pie()
    .value((d) => d.total)
    .sort(null);
  const arc = d3
    .arc()
    .innerRadius(radius * 0.6)
    .outerRadius(radius - 8);
  const labelArc = d3
    .arc()
    .innerRadius(radius * 0.8)
    .outerRadius(radius * 0.8);

  const color = d3
    .scaleOrdinal()
    .domain(disorderData.map((d) => d.disorder))
    .range(d3.schemeCategory10);

  const arcs = svg
    .selectAll(".arc")
    .data(pie(disorderData))
    .enter()
    .append("g")
    .attr("class", "arc");

  // Create the pie chart arcs
  arcs
    .append("path")
    .attr("fill", (d) => color(d.data.disorder))
    .style("stroke", "#fff")
    .style("stroke-width", "2px")
    .each(function () {
      this._current = { startAngle: 0, endAngle: 0 };
    })
    .on("mouseover", (event, d) => {
      tooltip
        .style("opacity", 1)
        .html(
          `<strong>${
            d.data.disorder
          }</strong><br/>Total %: ${d.data.total.toFixed(2)}%`
        )
        .style("left", event.pageX + 10 + "px")
        .style("top", event.pageY - 28 + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0))
    .transition()
    .duration(900)
    .attrTween("d", function (d) {
      const i = d3.interpolate(this._current, d);
      this._current = i(1);
      return (t) => arc(i(t));
    });

  // Add labels to the arcs
  arcs
    .append("text")
    .attr("transform", (d) => `translate(${labelArc.centroid(d)})`)
    .attr("text-anchor", "middle")
    .attr("font-size", "12px")
    .style("opacity", 0)
    .text((d) => d.data.disorder)
    .transition()
    .delay(900)
    .duration(400)
    .style("opacity", 1);
}

// Initialize the chart with year selection
(async function init() {
  const years = await getUniqueYears();
  const sel = d3.select("#yearSelect");
  sel
    .selectAll("option")
    .data(years)
    .enter()
    .append("option")
    .attr("value", (d) => d)
    .text((d) => d);

  sel.on("change", async function () {
    const yr = this.value;
    const data = await loadMentalHealthDataByYear(yr);
    createDisordersChart(data);
  });

  // Set default year to the latest available
  const defaultYear = years[years.length - 1];
  sel.property("value", defaultYear);
  const initData = await loadMentalHealthDataByYear(defaultYear);
  createDisordersChart(initData);
})();
