const express = require("express");
require("dotenv").config();
const cors = require("cors");
const { Client } = require("pg");
const { createClient } = require("redis");

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3000;

const pgClient = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB
});

const redisClient = createClient({
    url: process.env.REDIS_URL || "redis://redis:6379"
});

async function connectServices() {
    try {
        await pgClient.connect();
        console.log("✅ Connected to PostgreSQL");
    } catch (err) {
        console.error("❌ PostgreSQL Error:", err.message);
    }

    try {
        await redisClient.connect();
        console.log("✅ Connected to Redis");
    } catch (err) {
        console.error("❌ Redis Error:", err.message);
    }
}

connectServices();

app.get("/", (req, res) => {
    res.send("Backend is running 🚀");
});

app.get("/api/users", async (req, res) => {

    try {

        const result = await pgClient.query("SELECT * FROM users");

        res.json(result.rows);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Database Error",
            error: err.message
        });

    }

});

app.get("/api/cache", async (req, res) => {

    try {

        const cache = await redisClient.get("message");

        if (cache) {

            return res.json({
                source: "Redis Cache",
                data: cache
            });

        }

        const data = `Hello Redis ${new Date().toLocaleTimeString()}`;

        await redisClient.set("message", data);

        res.json({
            source: "Database (Fake)",
            data: data
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }

});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});