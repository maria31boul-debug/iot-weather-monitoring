

const express = require("express");
const router = express.Router();

const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

// Fetch and store a new reading
router.post("/readings/fetch-now", async (req, res) => {
    try {
        console.log("STEP 1: Fetching weather...");

        const data = await fetchWeather();

        console.log("STEP 2: Weather data received:", data);

        const reading = await Reading.create(data);

        console.log("STEP 3: Reading saved to MongoDB:", reading);

        res.status(200).json(reading);

    } catch (error) {
        console.error("FETCH NOW ERROR:", error);
        console.error("ERROR MESSAGE:", error.message);
        console.error("ERROR STACK:", error.stack);

        res.status(500).json({
            message: error.message,
            name: error.name
        });
    }
});

// Get current reading
router.get("/readings/current", async (req, res) => {
    try {
        const reading = await Reading.findOne()
            .sort({ timestamp: -1 });

        res.json(reading);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get last 24 hours
router.get("/readings/last24", async (req, res) => {
    try {
        const date = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const readings = await Reading.find({
            timestamp: { $gte: date }
        }).sort({ timestamp: -1 });

        res.json(readings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all readings
router.get("/readings", async (req, res) => {
    try {
        const readings = await Reading.find()
            .sort({ timestamp: -1 });

        res.json(readings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete one reading
router.delete("/readings/:id", async (req, res) => {
    try {
        const reading = await Reading.findByIdAndDelete(req.params.id);

        if (!reading) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({ message: "Reading deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/readings/from-browser", async (req, res) => {
    try {
        const { temperature, humidity } = req.body;
        const reading = await Reading.create({ temperature, humidity, timestamp: new Date() });
        res.status(201).json(reading);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
module.exports = router;
