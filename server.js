const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database Connection
const db = mysql.createConnection({
    host: "your_addon_host",
    user: "your_addon_user",
    password: "your_addon_password",
    database: "your_addon_db",
    port: 3306 // Based on your XAMPP config
});

db.connect((error) => {
    if (error) {
        console.error("Database connection failed: " + error.message);
        return;
    }
    console.log("Connected to MySQL Successfully!");
});

// AI Fraud Detection & Voting API
app.post('/api/vote', (req, res) => {
    const { studentId, candidate } = req.body;

    // Fraud Detection: Check if the Student ID has already voted
    const checkQuery = "SELECT * FROM votes WHERE student_id = ?";
    
    db.query(checkQuery, [studentId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Database error during fraud detection" });
        }

        if (results.length > 0) {
            // Fraud Detected
            return res.status(400).json({ 
                success: false, 
                message: "Fraud Detected: You have already cast your vote!" 
            });
        }

        // Proceed if no fraud is detected
        const voteQuery = "INSERT INTO votes (student_id, candidate) VALUES (?, ?)";
        db.query(voteQuery, [studentId, candidate], (err, result) => {
            if (err) {
                return res.status(500).json({ error: "Failed to record vote" });
            }
            res.status(200).json({ 
                success: true, 
                message: "Vote cast successfully. No fraud detected." 
            });
        });
    });
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});