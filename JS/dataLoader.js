// Load CSV data and convert numeric values, plus helpers for years & filtering
async function loadMentalHealthData() {
  const data = await d3.csv("data/mental_health.csv");
  data.forEach((d) => {
    d.Anxiety_Depression_Percentage = +d.Anxiety_Depression_Percentage;
    d.Suicide_Rate_per_100k = +d.Suicide_Rate_per_100k;
    d.Mental_Health_Spending_Per_Capita = +d.Mental_Health_Spending_Per_Capita;
    d.Disorder_Percentage = +d.Disorder_Percentage;
  });
  return data;
}

// Load mental health data by year
async function loadMentalHealthDataByYear(selectedYear) {
  const data = await loadMentalHealthData();
  return selectedYear
    ? data.filter((d) => String(d.Year) === String(selectedYear))
    : data;
}

// Get unique years from CSV
async function getUniqueYears() {
  const raw = await d3.csv("data/mental_health.csv");
  return Array.from(new Set(raw.map((d) => d.Year))).sort();
}
