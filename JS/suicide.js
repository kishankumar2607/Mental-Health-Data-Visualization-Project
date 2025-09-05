const tooltip = d3.select("#tooltip");

// Create the overview chart
async function loadSuicideTimeseries() {
  const rows = await d3.csv("data/us_suicide_rate.csv", d3.autoType);
  // Ensure numeric & sorted by year
  rows.forEach((d) => {
    d.Year = +d.Year;
    d.Suicide_Rate_per_100k = +d.Suicide_Rate_per_100k;
  });
  rows.sort((a, b) => d3.ascending(a.Year, b.Year));
  return rows;
}

// Load the data
function drawLineChart(data, country) {
  const container = d3.select("#suicide-chart");
  container.selectAll("*").remove();

  // Set up dimensions and margins
  const margin = { top: 30, right: 30, bottom: 60, left: 70 };
  const fullW = container.node().getBoundingClientRect().width || 900;
  const width = fullW - margin.left - margin.right;
  const height = 520 - margin.top - margin.bottom;

  // Create SVG element
  const svg = container
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Filter data by country
  const series = data.filter((d) => d.Entity === country);
  if (series.length === 0) return;

  // Scale the range of the data
  const x = d3
    .scaleLinear()
    .domain(d3.extent(series, (d) => d.Year))
    .nice()
    .range([0, width]);

  // Scale the range of the data
  const y = d3
    .scaleLinear()
    .domain([0, d3.max(series, (d) => d.Suicide_Rate_per_100k)])
    .nice()
    .range([height, 0]);

  // Axes
  svg
    .append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(series.length).tickFormat(d3.format("d")));
  svg.append("g").call(d3.axisLeft(y));

  // Axis labels
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 45)
    .attr("text-anchor", "middle")
    .text("Year");
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -50)
    .attr("text-anchor", "middle")
    .text("Suicide Rate (per 100k)");

  // Line generator
  const line = d3
    .line()
    .x((d) => x(d.Year))
    .y((d) => y(d.Suicide_Rate_per_100k))
    .curve(d3.curveMonotoneX);

  // Path with draw animation
  const path = svg
    .append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", "#d62728")
    .attr("stroke-width", 2.5)
    .attr("d", line);

  const totalLength = path.node().getTotalLength();
  path
    .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
    .attr("stroke-dashoffset", totalLength)
    .transition()
    .duration(1200)
    .ease(d3.easeCubicOut)
    .attr("stroke-dashoffset", 0);

  // Dots
  svg
    .selectAll(".dot")
    .data(series)
    .enter()
    .append("circle")
    .attr("class", "dot")
    .attr("cx", (d) => x(d.Year))
    .attr("cy", (d) => y(d.Suicide_Rate_per_100k))
    .attr("r", 0)
    .attr("fill", "#d62728")
    .on("mouseover", (event, d) => {
      tooltip
        .style("opacity", 1)
        .html(
          `<strong>${country}</strong><br/>Year: ${d.Year}<br/>Rate: ${d.Suicide_Rate_per_100k} per 100k`
        )
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 28 + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0))
    .transition()
    .delay((d, i) => 400 + i * 60)
    .attr("r", 4.5);

  // Title (optional)
  svg
    .append("text")
    .attr("x", 0)
    .attr("y", -8)
    .style("font-weight", "600")
    .text(`Suicide Rate Over Time — ${country}`);
}

// Init: load data, build country dropdown, draw default
(async function init() {
  const rows = await loadSuicideTimeseries();

  // Unique countries
  const countries = Array.from(new Set(rows.map((d) => d.Entity))).sort();

  // Country dropdown
  const sel = d3.select("#countrySelect");
  sel
    .selectAll("option")
    .data(countries)
    .enter()
    .append("option")
    .attr("value", (d) => d)
    .text((d) => d);

  sel.on("change", function () {
    drawLineChart(rows, this.value);
  });

  // Default = United States if present, else first country
  const defaultCountry = countries.includes("United States")
    ? "United States"
    : countries[0];
  sel.property("value", defaultCountry);
  drawLineChart(rows, defaultCountry);

  // Redraw on resize
  window.addEventListener("resize", () =>
    drawLineChart(rows, sel.property("value"))
  );
})();
