const scatterMargin = { top: 50, right: 30, bottom: 50, left: 80 };
const scatterWidth = 1000 - scatterMargin.left - scatterMargin.right;
const scatterHeight = 600 - scatterMargin.top - scatterMargin.bottom;

// Create SVG element for scatter chart
const scatterSvg = d3
  .select("#scatter-chart")
  .append("svg")
  .attr("width", scatterWidth + scatterMargin.left + scatterMargin.right)
  .attr("height", scatterHeight + scatterMargin.top + scatterMargin.bottom)
  .append("g")
  .attr("transform", `translate(${scatterMargin.left},${scatterMargin.top})`);

// Tooltip for scatter chart
const scatterTooltip = d3
  .select("body")
  .append("div")
  .attr("class", "tooltip")
  .style("opacity", 0);

// Load mental health data and filter for scatter chart
d3.csv("data/mental_health.csv")
  .then((data) => {
    const filteredData = data.filter((d) => d.Year === "2020");
    filteredData.forEach((d) => {
      d.Anxiety_Depression_Percentage = +d.Anxiety_Depression_Percentage;
      d.Suicide_Rate_per_100k = +d.Suicide_Rate_per_100k;
    });

    // Scale x and y axes for scatter chart
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(filteredData, (d) => d.Anxiety_Depression_Percentage)])
      .nice()
      .range([0, scatterWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(filteredData, (d) => d.Suicide_Rate_per_100k)])
      .nice()
      .range([scatterHeight, 0]);

    // Create axes for scatter chart
    scatterSvg
      .append("g")
      .attr("transform", `translate(0,${scatterHeight})`)
      .call(d3.axisBottom(x));

    scatterSvg.append("g").call(d3.axisLeft(y));

    scatterSvg
      .selectAll(".dot")
      .data(filteredData)
      .join("circle")
      .attr("class", "dot")
      .attr("cx", (d) => x(d.Anxiety_Depression_Percentage))
      .attr("cy", (d) => y(d.Suicide_Rate_per_100k))
      .attr("r", 5)
      .attr("fill", "#4285f4")
      .on("mouseover", (event, d) => {
        d3.select(event.currentTarget).attr("fill", "#fbbc05").attr("r", 8);
        scatterTooltip.transition().duration(200).style("opacity", 0.9);
        scatterTooltip
          .html(
            `${d.Entity}<br>Anxiety/Depression: ${d.Anxiety_Depression_Percentage}%<br>Suicide Rate: ${d.Suicide_Rate_per_100k}`
          )
          .style("left", event.pageX + 5 + "px")
          .style("top", event.pageY - 28 + "px");
      })
      .on("mouseout", (event) => {
        d3.select(event.currentTarget).attr("fill", "#4285f4").attr("r", 5);
        scatterTooltip.transition().duration(500).style("opacity", 0);
      });

    scatterSvg
      .append("text")
      .attr("x", scatterWidth / 2)
      .attr("y", -20)
      .attr("text-anchor", "middle")
      .style("font-size", "22px")
      .text("Anxiety/Depression vs. Suicide Rate (2020)");

    scatterSvg
      .append("text")
      .attr("x", scatterWidth / 2)
      .attr("y", scatterHeight + 40)
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .text("Anxiety/Depression (%)");

    scatterSvg
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", -60)
      .attr("x", -scatterHeight / 2)
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .text("Suicide Rate per 100k");
  })
  .catch((error) => console.error(error));
