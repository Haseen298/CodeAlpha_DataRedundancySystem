const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

/* =====================================================
   MIDDLEWARE
===================================================== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

/* =====================================================
   AIVEN MYSQL CONNECTION
===================================================== */

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        rejectUnauthorized: false
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

/* =====================================================
   DATABASE TEST
===================================================== */

async function testDatabase() {
    try {
        const connection = await db.getConnection();

        console.log("======================================");
        console.log("DATABASE CONNECTION");
        console.log("======================================");
        console.log("Status   : CONNECTED");
        console.log("Host     :", process.env.DB_HOST);
        console.log("Port     :", process.env.DB_PORT);
        console.log("Database :", process.env.DB_NAME);
        console.log("======================================");

        connection.release();

        return true;
    } catch (error) {
        console.log("======================================");
        console.log("DATABASE CONNECTION FAILED");
        console.log("======================================");
        console.log(error.message);
        console.log("======================================");

        return false;
    }
}

/* =====================================================
   CREATE TABLES
===================================================== */

async function createTables() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS duplicate_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS data_classification (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                classification VARCHAR(30) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log("All database tables are ready.");
    } catch (error) {
        console.log("TABLE CREATION ERROR:");
        console.log(error.message);
        throw error;
    }
}

/* =====================================================
   HTML PAGES
===================================================== */

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.html", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/add-data.html", (req, res) => {
    res.sendFile(path.join(__dirname, "add-data.html"));
});

app.get("/records.html", (req, res) => {
    res.sendFile(path.join(__dirname, "records.html"));
});

app.get("/verified-records.html", (req, res) => {
    res.sendFile(path.join(__dirname, "records.html"));
});

app.get("/classification.html", (req, res) => {
    res.sendFile(path.join(__dirname, "classification.html"));
});

app.get("/validation.html", (req, res) => {
    res.sendFile(path.join(__dirname, "validation.html"));
});

app.get("/validation-report.html", (req, res) => {
    res.sendFile(path.join(__dirname, "validation.html"));
});

app.get("/status.html", (req, res) => {
    res.sendFile(path.join(__dirname, "status.html"));
});

app.get("/system-status.html", (req, res) => {
    res.sendFile(path.join(__dirname, "status.html"));
});

/* =====================================================
   ADD AND VALIDATE DATA
===================================================== */

app.post("/add-user", async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();

    /* EMPTY DATA */

    if (!name || !email) {
        try {
            await db.query(
                `
                INSERT INTO data_classification
                (name, email, classification)
                VALUES (?, ?, ?)
                `,
                [
                    name || "Unknown",
                    email,
                    "FALSE POSITIVE"
                ]
            );
        } catch (error) {
            console.log("FALSE POSITIVE LOG ERROR:");
            console.log(error.message);
        }

        return res.status(400).json({
            success: false,
            classification: "FALSE POSITIVE",
            message: "FALSE POSITIVE: Name and email are required."
        });
    }

    /* EMAIL VALIDATION */

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        try {
            await db.query(
                `
                INSERT INTO data_classification
                (name, email, classification)
                VALUES (?, ?, ?)
                `,
                [
                    name,
                    email,
                    "FALSE POSITIVE"
                ]
            );
        } catch (error) {
            console.log("FALSE POSITIVE LOG ERROR:");
            console.log(error.message);
        }

        return res.status(400).json({
            success: false,
            classification: "FALSE POSITIVE",
            message: "FALSE POSITIVE: Invalid email format."
        });
    }

    try {
        /* CHECK DUPLICATE */

        const [existingUsers] = await db.query(
            `
            SELECT id
            FROM users
            WHERE LOWER(email) = ?
            LIMIT 1
            `,
            [email]
        );

        /* REDUNDANT DATA */

        if (existingUsers.length > 0) {
            console.log("REDUNDANT DATA DETECTED:", email);

            await db.query(
                `
                INSERT INTO duplicate_logs
                (name, email)
                VALUES (?, ?)
                `,
                [
                    name,
                    email
                ]
            );

            await db.query(
                `
                INSERT INTO data_classification
                (name, email, classification)
                VALUES (?, ?, ?)
                `,
                [
                    name,
                    email,
                    "REDUNDANT"
                ]
            );

            return res.status(409).json({
                success: false,
                classification: "REDUNDANT",
                message: "REDUNDANT: Duplicate data detected. User was not added."
            });
        }

        /* UNIQUE DATA */

        const [result] = await db.query(
            `
            INSERT INTO users
            (name, email)
            VALUES (?, ?)
            `,
            [
                name,
                email
            ]
        );

        await db.query(
            `
            INSERT INTO data_classification
            (name, email, classification)
            VALUES (?, ?, ?)
            `,
            [
                name,
                email,
                "UNIQUE"
            ]
        );

        console.log("UNIQUE DATA SAVED:", email);

        return res.status(201).json({
            success: true,
            classification: "UNIQUE",
            message: "UNIQUE: Data verified and saved successfully.",
            id: result.insertId
        });

    } catch (error) {
        console.log("ADD USER ERROR:");
        console.log(error.message);

        /* MYSQL DUPLICATE PROTECTION */

        if (error.code === "ER_DUP_ENTRY") {
            try {
                await db.query(
                    `
                    INSERT INTO duplicate_logs
                    (name, email)
                    VALUES (?, ?)
                    `,
                    [
                        name,
                        email
                    ]
                );

                await db.query(
                    `
                    INSERT INTO data_classification
                    (name, email, classification)
                    VALUES (?, ?, ?)
                    `,
                    [
                        name,
                        email,
                        "REDUNDANT"
                    ]
                );
            } catch (logError) {
                console.log("DUPLICATE LOG ERROR:");
                console.log(logError.message);
            }

            return res.status(409).json({
                success: false,
                classification: "REDUNDANT",
                message: "REDUNDANT: Duplicate data detected. User was not added."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Database error while processing data."
        });
    }
});

/* =====================================================
   GET VERIFIED RECORDS
===================================================== */

app.get("/users", async (req, res) => {
    const search = String(req.query.search || "").trim();

    try {
        let sql = `
            SELECT
                id,
                name,
                email,
                created_at
            FROM users
        `;

        const values = [];

        if (search) {
            sql += `
                WHERE name LIKE ?
                OR email LIKE ?
            `;

            const searchValue = `%${search}%`;

            values.push(searchValue, searchValue);
        }

        sql += `
            ORDER BY id DESC
        `;

        const [results] = await db.query(sql, values);

        console.log("Verified records loaded:", results.length);

        res.json(results);

    } catch (error) {
        console.log("GET /users ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Database error while loading records."
        });
    }
});

/* =====================================================
   DELETE VERIFIED RECORD
===================================================== */

app.delete("/users/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid record ID."
        });
    }

    try {
        const [users] = await db.query(
            `
            SELECT
                id,
                name,
                email
            FROM users
            WHERE id = ?
            LIMIT 1
            `,
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Record not found."
            });
        }

        const user = users[0];

        /* DELETE USER */

        await db.query(
            `
            DELETE FROM users
            WHERE id = ?
            `,
            [id]
        );

        /* DELETE UNIQUE CLASSIFICATION */

        await db.query(
            `
            DELETE FROM data_classification
            WHERE email = ?
            AND classification = 'UNIQUE'
            `,
            [user.email]
        );

        console.log("VERIFIED RECORD DELETED:", user.email);

        res.json({
            success: true,
            message: "Verified record deleted successfully."
        });

    } catch (error) {
        console.log("DELETE USER ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Database error while deleting record."
        });
    }
});

/* =====================================================
   CLASSIFICATION
===================================================== */

app.get("/classifications", async (req, res) => {
    try {
        const [results] = await db.query(
            `
            SELECT
                id,
                name,
                email,
                classification,
                created_at
            FROM data_classification
            ORDER BY id DESC
            `
        );

        console.log("Classification records:", results.length);

        res.json(results);

    } catch (error) {
        console.log("CLASSIFICATION ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Database error while loading classification."
        });
    }
});

/* =====================================================
   STATISTICS
===================================================== */

app.get("/statistics", async (req, res) => {
    try {
        const [totalResult] = await db.query(
            `
            SELECT COUNT(*) AS total
            FROM users
            `
        );

        const [uniqueResult] = await db.query(
            `
            SELECT COUNT(*) AS total
            FROM data_classification
            WHERE classification = 'UNIQUE'
            `
        );

        const [redundantResult] = await db.query(
            `
            SELECT COUNT(*) AS total
            FROM duplicate_logs
            `
        );

        const [falsePositiveResult] = await db.query(
            `
            SELECT COUNT(*) AS total
            FROM data_classification
            WHERE classification = 'FALSE POSITIVE'
            `
        );

        res.json({
            total: Number(totalResult[0].total) || 0,
            unique: Number(uniqueResult[0].total) || 0,
            duplicates: Number(redundantResult[0].total) || 0,
            falsePositives: Number(falsePositiveResult[0].total) || 0
        });

    } catch (error) {
        console.log("STATISTICS ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Database error while loading statistics."
        });
    }
});

/* =====================================================
   VALIDATION REPORT
===================================================== */

app.get("/validation-report", async (req, res) => {
    try {
        const [results] = await db.query(
            `
            SELECT
                COUNT(*) AS totalChecks,

                SUM(
                    CASE
                        WHEN classification = 'UNIQUE'
                        THEN 1
                        ELSE 0
                    END
                ) AS uniqueRecords,

                SUM(
                    CASE
                        WHEN classification = 'REDUNDANT'
                        THEN 1
                        ELSE 0
                    END
                ) AS redundantRecords,

                SUM(
                    CASE
                        WHEN classification = 'FALSE POSITIVE'
                        THEN 1
                        ELSE 0
                    END
                ) AS falsePositiveRecords

            FROM data_classification
            `
        );

        const report = results[0];

        const total = Number(report.totalChecks) || 0;
        const unique = Number(report.uniqueRecords) || 0;
        const redundant = Number(report.redundantRecords) || 0;
        const falsePositive = Number(report.falsePositiveRecords) || 0;

        res.json({
            totalChecks: total,

            uniqueRecords: unique,

            redundantRecords: redundant,

            falsePositiveRecords: falsePositive,

            uniquePercentage:
                total > 0
                    ? ((unique / total) * 100).toFixed(1)
                    : "0.0",

            redundantPercentage:
                total > 0
                    ? ((redundant / total) * 100).toFixed(1)
                    : "0.0",

            falsePositivePercentage:
                total > 0
                    ? ((falsePositive / total) * 100).toFixed(1)
                    : "0.0"
        });

    } catch (error) {
        console.log("VALIDATION REPORT ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Database error while loading validation report."
        });
    }
});

/* =====================================================
   SYSTEM STATUS
===================================================== */

app.get("/system-status", async (req, res) => {
    try {
        const connection = await db.getConnection();

        connection.release();

        res.json({
            success: true,
            database: "Connected",
            server: "Running",
            system: "Online"
        });

    } catch (error) {
        console.log("SYSTEM STATUS ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            database: "Disconnected",
            server: "Running",
            system: "Database Error"
        });
    }
});

/* =====================================================
   404 HANDLER
===================================================== */

app.use((req, res) => {
    console.log("404:", req.method, req.originalUrl);

    res.status(404).json({
        success: false,
        message: "Route not found.",
        path: req.originalUrl
    });
});

/* =====================================================
   SERVER ERROR HANDLER
===================================================== */

app.use((error, req, res, next) => {
    console.log("SERVER ERROR:");
    console.log(error.message);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

/* =====================================================
   START SERVER
===================================================== */

async function startServer() {
    console.log("");
    console.log("======================================");
    console.log("STARTING DATA REDUNDANCY SYSTEM");
    console.log("======================================");

    const connected = await testDatabase();

    if (!connected) {
        console.log("Server stopped because database connection failed.");
        process.exit(1);
    }

    await createTables();

    app.listen(PORT, () => {
        console.log("");
        console.log("======================================");
        console.log("DATA REDUNDANCY REMOVAL SYSTEM");
        console.log("======================================");
        console.log(`http://localhost:${PORT}`);
        console.log("SERVER RUNNING");
        console.log("======================================");
        console.log("");
    });
}


// ==========================================
// DATA CLEANING - SCAN DUPLICATES
// ==========================================

app.get("/cleaning/scan", async (req, res) => {

    try {

        const [duplicates] = await db.query(`
            SELECT
                email,
                COUNT(*) AS count
            FROM users
            GROUP BY email
            HAVING COUNT(*) > 1
        `);

        res.json({
            success: true,
            duplicateGroups: duplicates.length,
            duplicates: duplicates
        });

    } catch (error) {

        console.log("CLEANING SCAN ERROR:");
        console.log(error.message);

        res.status(500).json({
            success: false,
            message: "Unable to scan database."
        });

    }

});


startServer();