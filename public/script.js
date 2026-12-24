
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const readingsTable = document.getElementById("readingsTable");
const fetchBtn = document.getElementById("fetchBtn");

let temperatureChart;

// Create temperature chart
function createChart(readings) {
    const ctx = document.getElementById("temperatureChart");

    const labels = readings.map(reading =>
        new Date(reading.timestamp).toLocaleTimeString()
    ).reverse();

    const temperatures = readings.map(reading =>
        reading.temperature
    ).reverse();

    if (temperatureChart) {
        temperatureChart.destroy();
    }

    temperatureChart = new Chart(ctx, {
        type: "line",

        data: {
            labels: labels,
            datasets: [{
                label: "Temperature (°C)",
                data: temperatures,
                borderColor: "#2474b5",
                backgroundColor: "rgba(36, 116, 181, 0.12)",
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: true
                }
            },

            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

// Display current reading
async function loadCurrent() {
    const response = await fetch("/api/readings/current");

    if (!response.ok) {
        throw new Error("Cannot load current weather");
    }

    const data = await response.json();

    if (data) {
        temperature.textContent = data.temperature;
        humidity.textContent = data.humidity;
    } else {
        temperature.textContent = "--";
        humidity.textContent = "--";
    }
}

// Display last 24 hours
async function loadReadings() {
    const response = await fetch("/api/readings/last24");

    if (!response.ok) {
        throw new Error("Cannot load weather history");
    }

    const readings = await response.json();

    readingsTable.innerHTML = "";

    if (readings.length === 0) {
        readingsTable.innerHTML = `
            <tr>
                <td colspan="3">No measurements available yet.</td>
            </tr>
        `;

        createChart([]);
        return;
    }

    readings.forEach(reading => {
        const row = document.createElement("tr");

        const tempCell = document.createElement("td");
        tempCell.textContent = reading.temperature + " °C";

        const humidityCell = document.createElement("td");
        humidityCell.textContent = reading.humidity + " %";

        const dateCell = document.createElement("td");
        dateCell.textContent =
            new Date(reading.timestamp).toLocaleString();

        row.appendChild(tempCell);
        row.appendChild(humidityCell);
        row.appendChild(dateCell);

        readingsTable.appendChild(row);
    });

    createChart(readings);
}

// Fetch new reading
fetchBtn.addEventListener("click", async () => {
    fetchBtn.disabled = true;
    try {
        let response = await fetch("/api/readings/fetch-now", { method: "POST" });

        if (!response.ok) {
            const weather = await fetch("https://api.open-meteo.com/v1/forecast?latitude=36.7538&longitude=3.0588&current=temperature_2m,relative_humidity_2m");
            if (!weather.ok) throw new Error("Open-Meteo indisponible");
            const { current } = await weather.json();

            response = await fetch("/api/readings/from-browser", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    temperature: current.temperature_2m,
                    humidity: current.relative_humidity_2m
                })
            });
            if (!response.ok) throw new Error("Enregistrement impossible");
        }
        location.reload();
    } catch (error) {
        alert(error.message);
        fetchBtn.disabled = false;
    }
});

// Initial loading
async function initializeDashboard() {
    try {
        await loadCurrent();
        await loadReadings();
    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

initializeDashboard();