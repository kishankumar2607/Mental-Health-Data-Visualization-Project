# Mental Health Data Visualization Project

An interactive D3.js dashboard visualizing mental health indicators across countries.  
Includes multiple chart types, year-based filtering, tooltips, and responsive UI.

## 👥 Authors
**Shehana**, **Kishan**, **Komalpreet**, **Harwinder**

---

## 📊 Features
- **Overview** – Scatter plot of Anxiety/Depression (%) vs Suicide Rate per 100k, colored by mental health spending per capita.
- **Depression Rates** – Bar chart showing Anxiety & Depression percentages by country.
- **Suicide Trends** – Bar chart of suicide rates per 100k over time.
- **Mental Health Spending** – Pie chart categorizing countries into Low, Medium, and High spending.
- **Disorder Distribution** – Donut chart showing prevalence of various mental disorders.

---

## 📂 Dataset
The main dataset is stored in:
```
data/mental_health.csv
```
with fields:
- `Entity` – Country name  
- `Code` – Country code  
- `Year` – Year of the data  
- `Anxiety_Depression_Percentage` – Percentage of population with anxiety or depression  
- `Suicide_Rate_per_100k` – Number of suicides per 100,000 people  
- `Mental_Health_Spending_Per_Capita` – USD spending estimate  
- `Disorder` – Most common disorder  
- `Disorder_Percentage` – Percentage of population with that disorder

An additional dataset for suicide rate trends is stored in:
```
data/us_suicide_rate.csv
```

---

## 🛠 How to Run the Project Locally

D3.js requires the files to be served from an HTTP server.  
You **cannot** just open the HTML files directly with `file://` because CSV loading will be blocked.

Here are some easy options:

### 1️⃣ VS Code Live Server (Recommended)
1. Open the project folder in **VS Code**.
2. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
3. Right-click on `index.html` → **"Open with Live Server"**.
4. Your browser will open at something like `http://127.0.0.1:5500`.

### 2️⃣ Node.js (No Install Needed if Node Installed)
```bash
npx http-server .
```
Then open `http://localhost:8080` in your browser.

### 3️⃣ PHP Built-in Server
```bash
php -S localhost:8000
```
Then visit `http://localhost:8000`.

---

## 💻 Navigation
- **index.html** – Project intro & navigation
- **overview.html** – Overview scatter plot
- **depression.html** – Depression rates bar chart
- **suicide.html** – Suicide trends bar chart
- **spending.html** – Spending pie chart
- **disorders.html** – Disorders donut chart

---

## 📸 Interactivity
- Hover over data points, bars, or slices to view details in tooltips.
- Use the **Year** dropdown to filter data.
- Zoom & pan available in the **Overview** chart.

---

## 🎨 Styling
- Colors and layout are consistent across all pages.
- Modern, minimal, and responsive UI using CSS variables.
- Active navigation highlighting.

---

## 📜 License
This project is created for academic purposes as part of a group project.
