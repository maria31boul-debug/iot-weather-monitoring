
require("dotenv").config();
console.log("Mongo URI loaded:", !!process.env.MONGO_URI);
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch(error => {
        console.log(error);
    });

// API routes
app.use("/api", readingRoutes);

// Automatic collection
async function fetchAndStore() {
    try {
        const data = await fetchWeather();
        await Reading.create(data);

        console.log("New reading stored");
    } catch (error) {
        console.log("Weather fetch error:", error.message);
    }
}

// Every hour
setInterval(fetchAndStore, 60 * 60 * 1000);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


//

