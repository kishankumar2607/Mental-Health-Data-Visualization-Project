const tooltip = d3.select("#tooltip");

// Create the depression chart
function createDepressionChart(data) {
  const container = d3.select("#depression-chart");
  container.selectAll("*").remove();

  // Set up dimensions and margins
  const margin = { top: 30, right: 20, bottom: 110, left: 80 };
  const width = 900 - margin.left - margin.right;
  const height = 560 - margin.top - margin.bottom;

  // Create SVG element
  const svg = container
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Sort by rate desc
  data.sort(
    (a, b) => b.Anxiety_Depression_Percentage - a.Anxiety_Depression_Percentage
  );

  // Create scales and axes
  const xScale = d3
    .scaleBand()
    .domain(data.map((d) => d.Entity))
    .range([0, width])
    .padding(0.2);
  const yScale = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.Anxiety_Depression_Percentage)])
    .nice()
    .range([height, 0]);

  svg
    .append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(xScale))
    .selectAll("text")
    .attr("transform", "rotate(-45)")
    .style("text-anchor", "end");

  svg.append("g").call(d3.axisLeft(yScale));

  // Axis titles
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 70)
    .attr("text-anchor", "middle")
    .text("Country");
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -55)
    .attr("text-anchor", "middle")
    .text("Anxiety & Depression (%)");

  // Bars
  const bars = svg
    .selectAll(".bar")
    .data(data)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", (d) => xScale(d.Entity))
    .attr("y", height)
    .attr("width", xScale.bandwidth())
    .attr("height", 0)
    .attr("fill", "#888")
    .on("mouseover", (event, d) => {
      tooltip
        .style("opacity", 1)
        .html(
          `<strong>${d.Entity}</strong><br/>Rate: ${d.Anxiety_Depression_Percentage}%`
        )
        .style("left", event.pageX + 10 + "px")
        .style("top", event.pageY - 28 + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0));

  bars
    .transition()
    .duration(900)
    .delay((d, i) => i * 25)
    .attr("y", (d) => yScale(d.Anxiety_Depression_Percentage))
    .attr("height", (d) => height - yScale(d.Anxiety_Depression_Percentage));

  // Simple legend
  const legend = svg
    .append("g")
    .attr("class", "legend")
    .attr("transform", `translate(${width - 160}, -5)`);
  legend
    .append("rect")
    .attr("width", 14)
    .attr("height", 14)
    .attr("fill", "#888");
  legend
    .append("text")
    .attr("x", 20)
    .attr("y", 12)
    .text("Anxiety & Depression %");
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
    createDepressionChart(data);
  });

  // Set default year to the latest available
  const defaultYear = years[years.length - 1];
  sel.property("value", defaultYear);
  const initData = await loadMentalHealthDataByYear(defaultYear);
  createDepressionChart(initData);
})();
