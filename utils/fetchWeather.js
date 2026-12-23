

const axios = require("axios");

async function fetchWeather() {
    const url = "https://api.open-meteo.com/v1/forecast";

    try {
        const response = await axios.get(url, {
            params: {
                latitude: 36.7538,
                longitude: 3.0588,
                current: "temperature_2m,relative_humidity_2m"
            },
            timeout: 15000
        });

        return {
            temperature: response.data.current.temperature_2m,
            humidity: response.data.current.relative_humidity_2m,
            timestamp: new Date()
        };

    } catch (error) {
        console.log("OPEN-METEO STATUS:", error.response?.status);
        console.log("OPEN-METEO DATA:", error.response?.data);
        console.log("OPEN-METEO URL:", error.config?.url);

        throw error;
    }
}

module.exports = fetchWeather;
