const tooltip = d3.select("#tooltip");

// Create the spending chart
function createSpendingChart(data) {
  const container = d3.select("#spending-chart");
  container.selectAll("*").remove();

  // Set up dimensions and margins
  const width = 680;
  const height = 520;
  const radius = Math.min(width, height) / 2 - 40;

  // Create SVG element
  const svg = container
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .append("g")
    .attr("transform", `translate(${width / 2},${height / 2})`);

  // Group spending into categories for the current data slice (year)
  const groups = {
    "Low ($20–$60)": 0,
    "Medium ($70–$150)": 0,
    "High ($160–$250)": 0,
  };

  // Count countries in each spending category
  data.forEach((d) => {
    const s = d.Mental_Health_Spending_Per_Capita;
    if (s <= 60) groups["Low ($20–$60)"]++;
    else if (s <= 150) groups["Medium ($70–$150)"]++;
    else groups["High ($160–$250)"]++;
  });

  // Create pie chart
  const pie = d3.pie().value((d) => d[1]);
  const arcsData = pie(Object.entries(groups));

  // Create arc generator
  const arc = d3.arc().innerRadius(0).outerRadius(radius);

  // Create label arc generator
  const color = d3
    .scaleOrdinal()
    .domain(Object.keys(groups))
    .range(["#ff7f7f", "#ff4444", "#d62728"]);

  // Create arcs
  const paths = svg
    .selectAll("path")
    .data(arcsData)
    .enter()
    .append("path")
    .attr("fill", (d) => color(d.data[0]))
    .attr("stroke", "#333")
    .attr("stroke-width", 2)
    .each(function (d) {
      this._current = { startAngle: 0, endAngle: 0 };
    })
    .on("mouseover", (event, d) => {
      tooltip
        .style("opacity", 1)
        .html(`<strong>${d.data[0]}</strong><br/>Countries: ${d.data[1]}`)
        .style("left", event.pageX + 10 + "px")
        .style("top", event.pageY - 28 + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0));

  // Animate
  paths
    .transition()
    .duration(800)
    .delay((d, i) => i * 150)
    .attrTween("d", function (d) {
      const i = d3.interpolate(this._current, d);
      this._current = i(1);
      return (t) => arc(i(t));
    });

  // Legend
  const legend = svg
    .append("g")
    .attr(
      "transform",
      `translate(${radius + 30 - width / 2},${-radius + 10 - height / 2})`
    );
  Object.entries(groups).forEach(([label, val], i) => {
    const row = legend.append("g").attr("transform", `translate(0,${i * 22})`);
    row
      .append("rect")
      .attr("width", 14)
      .attr("height", 14)
      .attr("fill", color(label));
    row.append("text").attr("x", 20).attr("y", 12).text(`${label} (${val})`);
  });
}

// Load mental health data and filter for spending chart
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
    createSpendingChart(data);
  });

  // Set default year to the latest available
  const defaultYear = years[years.length - 1];
  sel.property("value", defaultYear);
  const initData = await loadMentalHealthDataByYear(defaultYear);
  createSpendingChart(initData);
})();
