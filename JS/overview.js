const tooltip = d3.select("#tooltip");

// Create the overview chart
function createOverviewChart(data) {
  const container = d3.select("#overview-chart");
  container.selectAll("*").remove();

  // Set up dimensions and margins
  const margin = { top: 30, right: 60, bottom: 70, left: 90 };
  const width = 900 - margin.left - margin.right;
  const height = 560 - margin.top - margin.bottom;

  // Create SVG element
  const svg = container
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Scales
  const xExtent = d3.extent(data, (d) => d.Anxiety_Depression_Percentage);
  const yExtent = d3.extent(data, (d) => d.Suicide_Rate_per_100k);
  const spendExtent = d3.extent(
    data,
    (d) => d.Mental_Health_Spending_Per_Capita
  );

  // Scales
  const xScale = d3.scaleLinear().domain(xExtent).nice().range([0, width]);
  const yScale = d3.scaleLinear().domain(yExtent).nice().range([height, 0]);
  const colorScale = d3
    .scaleLinear()
    .domain(spendExtent)
    .range(["#ff7f7f", "#d62728"]);

  // Axes
  const xAxis = d3.axisBottom(xScale);
  const yAxis = d3.axisLeft(yScale);

  const gx = svg
    .append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);
  const gy = svg.append("g").call(yAxis);

  // Titles
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 50)
    .attr("text-anchor", "middle")
    .text("Depression & Anxiety Rate (%)");

  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -60)
    .attr("text-anchor", "middle")
    .text("Suicide Rate (per 100k)");

  // Gridlines
  svg
    .append("g")
    .attr("class", "grid")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(xScale).tickSize(-height).tickFormat(""))
    .style("opacity", 0.1);
  svg
    .append("g")
    .attr("class", "grid")
    .call(d3.axisLeft(yScale).tickSize(-width).tickFormat(""))
    .style("opacity", 0.1);

  // Dots
  const dots = svg
    .append("g")
    .selectAll(".dot")
    .data(data)
    .enter()
    .append("circle")
    .attr("class", "dot")
    .attr("cx", (d) => xScale(d.Anxiety_Depression_Percentage))
    .attr("cy", (d) => yScale(d.Suicide_Rate_per_100k))
    .attr("r", 0)
    .style("fill", (d) => colorScale(d.Mental_Health_Spending_Per_Capita))
    .style("stroke", "#333")
    .style("stroke-width", 1.5)
    .style("opacity", 0)
    .on("mouseover", (event, d) => {
      tooltip
        .style("opacity", 1)
        .html(
          `
            <strong>${d.Entity}</strong><br/>
            Depression & Anxiety: ${d.Anxiety_Depression_Percentage}%<br/>
            Suicide Rate: ${d.Suicide_Rate_per_100k} per 100k<br/>
            Spending: $${d.Mental_Health_Spending_Per_Capita}<br/>
            Most Common Disorder: ${d.Disorder} (${d.Disorder_Percentage}%)
          `
        )
        .style("left", event.pageX + 15 + "px")
        .style("top", event.pageY - 28 + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0))
    .transition()
    .duration(900)
    .delay((d, i) => i * 20)
    .attr("r", 8)
    .style("opacity", 0.85);

  // Color legend (gradient)
  const legendWidth = 200,
    legendHeight = 10;
  const defs = svg.append("defs");
  const grad = defs.append("linearGradient").attr("id", "spendGrad");
  grad.append("stop").attr("offset", "0%").attr("stop-color", "#ff7f7f");
  grad.append("stop").attr("offset", "100%").attr("stop-color", "#d62728");

  const legend = svg
    .append("g")
    .attr("transform", `translate(${width - legendWidth - 10}, 0)`);
  legend
    .append("rect")
    .attr("width", legendWidth)
    .attr("height", legendHeight)
    .style("fill", "url(#spendGrad)");
  const legendScale = d3
    .scaleLinear()
    .domain(spendExtent)
    .range([0, legendWidth]);
  legend
    .append("g")
    .attr("transform", `translate(0, ${legendHeight})`)
    .call(
      d3
        .axisBottom(legendScale)
        .ticks(4)
        .tickFormat((d) => `$${d}`)
    );
  legend
    .append("text")
    .attr("x", legendWidth / 2)
    .attr("y", -6)
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .text("Spending per Capita");

  // Zoom / Pan
  const zoomed = (event) => {
    const t = event.transform;
    const zx = t.rescaleX(xScale);
    const zy = t.rescaleY(yScale);
    gx.call(d3.axisBottom(zx));
    gy.call(d3.axisLeft(zy));
    dots
      .attr("cx", (d) => zx(d.Anxiety_Depression_Percentage))
      .attr("cy", (d) => zy(d.Suicide_Rate_per_100k));
  };

  const zoom = d3.zoom().scaleExtent([0.8, 10]).on("zoom", zoomed);
  svg.call(zoom);
}

// Initialize with year selector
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
    const yearData = await loadMentalHealthDataByYear(yr);
    createOverviewChart(yearData);
  });

  // Set default year to the latest available
  const defaultYear = years[years.length - 1];
  sel.property("value", defaultYear);
  const initData = await loadMentalHealthDataByYear(defaultYear);
  createOverviewChart(initData);
})();
