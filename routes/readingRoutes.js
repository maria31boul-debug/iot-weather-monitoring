
const express = require("express");
const router = express.Router();

const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

// Fetch and store a new reading
router.post("/readings/fetch-now", async (req, res) => {
    try {
        const data = await fetchWeather();

        const reading = await Reading.create(data);

        res.json(reading);
    } catch (error) {
        console.error("Fetch Now Error:", error);
        res.status(500).json({ message: error.message });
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

module.exports = router;
