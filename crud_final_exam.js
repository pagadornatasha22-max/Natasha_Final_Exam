const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// DATABASE CONNECTION (AIVEN)
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

db.connect(err => {
    if (err) {
        console.log("❌ DB CONNECTION FAILED:", err);
    } else {
        console.log("✅ CONNECTED TO AIVEN MYSQL");
    }
});

// ================= CRUD =================

// CREATE
app.post("/students", (req, res) => {
    const { student_id, fullname, course, year_level, email } = req.body;

    const sql = "INSERT INTO students VALUES (?,?,?,?,?)";

    db.query(sql, [student_id, fullname, course, year_level, email], (err) => {
        if (err) {
            console.log(err);
            return res.json({ error: err });
        }
        res.json({ message: "Student added" });
    });
});

// READ
app.get("/students", (req, res) => {
    db.query("SELECT * FROM students", (err, result) => {
        if (err) {
            console.log(err);
            return res.json([]);
        }
        res.json(result);
    });
});

// UPDATE
app.put("/students/:id", (req, res) => {
    const { fullname, course, year_level, email } = req.body;

    const sql = `
        UPDATE students 
        SET fullname=?, course=?, year_level=?, email=? 
        WHERE student_id=?
    `;

    db.query(sql, [fullname, course, year_level, email, req.params.id], (err) => {
        if (err) return res.json(err);
        res.json({ message: "Student Updated" });
    });
});

// DELETE
app.delete("/students/:id", (req, res) => {
    db.query("DELETE FROM students WHERE student_id=?", [req.params.id], (err) => {
        if (err) return res.json(err);
        res.json({ message: "Student Deleted" });
    });
});

app.get("/debug", (req, res) => {
    db.query("SELECT * FROM students", (err, result) => {

        if (err) {
            console.log("DEBUG ERROR:", err);
            return res.json({ error: err });
        }

        console.log("DEBUG RESULT:", result);
        res.json(result);
    });
});

app.get("/create-table", (req, res) => {
    const sql = `
        CREATE TABLE IF NOT EXISTS students (
            student_id VARCHAR(20) PRIMARY KEY,
            fullname VARCHAR(100),
            course VARCHAR(100),
            year_level VARCHAR(20),
            email VARCHAR(100)
        )
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.json(err);
        }
        res.json({ message: "Table created successfully" });
    });
});

app.put("/students/:id", (req, res) => {
    const id = req.params.id;
    const { fullname, course, year_level, email } = req.body;

    const sql = `
        UPDATE students 
        SET fullname=?, course=?, year_level=?, email=? 
        WHERE student_id=?
    `;

    db.query(sql, [fullname, course, year_level, email, id], (err) => {
        if (err) {
            console.log(err);
            return res.json(err);
        }
        res.json({ message: "Student updated successfully" });
    });
});

app.delete("/students/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM students WHERE student_id=?", [id], (err) => {
        if (err) {
            console.log(err);
            return res.json(err);
        }
        res.json({ message: "Student deleted successfully" });
    });
});

// SERVER START
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("🚀 Server running on port " + PORT);
});