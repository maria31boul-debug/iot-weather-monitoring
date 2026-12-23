
const axios = require("axios");

async function fetchWeather() {
    const url = "https://api.open-meteo.com/v1/forecast";

    const response = await axios.get(url, {
        params: {
            latitude: 36.7538,
            longitude: 3.0588,
            current: "temperature_2m,relative_humidity_2m"
        }
    });

    return {
        temperature: response.data.current.temperature_2m,
        humidity: response.data.current.relative_humidity_2m,
        timestamp: new Date()
    };
}

module.exports = fetchWeather;
