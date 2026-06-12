console.log("SERVER FILE STARTED");

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

/* PostgreSQL connection */
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "campus_cast",
    password: "1234567",
    port: 5432
});

/* Test route */
app.get("/", (req, res) => {
    res.send("Digital Notice Board Backend Running");
});

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {

    const { full_name, email, password, role } = req.body;

    try {

        const result = await pool.query(
            "INSERT INTO users (full_name,email,password,role) VALUES ($1,$2,$3,$4) RETURNING *",
            [full_name, email, password, role.trim().toLowerCase()]
        );

        res.json({
            success: true,
            message: "User registered successfully",
            user: result.rows[0]
        });

    } catch (err) {

        console.error(err);
        res.json({
            success: false,
            message: "Registration error"
        });

    }

});


/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
    

    const { email, password, role } = req.body;
    console.log("🚀 NEW LOGIN API RUNNING");

    try {

        const result = await pool.query(
            "SELECT * FROM users WHERE email=$1 AND password=$2 AND role=$3",
            [email, password, role.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: false,
                message: "Invalid credentials or wrong user type"
            });
        }
        
        console.log("LOGIN SUCCESS ✅");

        res.json({
            success: true,
            user: result.rows[0]
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }

});


/* ================= GET NOTICES ================= */
app.get("/notices", async (req, res) => {

    try {

        const notices = await pool.query("SELECT * FROM notices");

        res.json(notices.rows);

    } catch(err){
        console.error(err);
        res.status(500).send("Error fetching notices");
    }

});


/* ================= ADD NOTICE ================= */
app.post("/add-notice", async (req, res) => {

    const { title, description, category, expiry_date, email } = req.body;

    try {

        const user = await pool.query(
            "SELECT role FROM users WHERE email=$1",
            [email]
        );

        if(user.rows.length === 0){
            return res.json({
                success: false,
                message: "User not found"
            });
        }

        if(user.rows[0].role.trim().toLowerCase() !== "faculty"){
            return res.json({
                success: false,
                message: "Access Denied"
            });
        }

        await pool.query(
            "INSERT INTO notices (title,description,category,expiry_date) VALUES ($1,$2,$3,$4)",
            [title, description, category, expiry_date]
        );

        res.json({
            success: true,
            message: "Notice added successfully"
        });

    } catch(err){
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Error adding notice"
        });
    }

});


app.delete("/delete-notice/:id", async (req, res) => {

    const { id } = req.params;

    try {
await pool.query(
    "DELETE FROM notices WHERE notice_id=$1",
    [id]
);

        res.json({
            success: true,
            message: "Notice deleted"
        });

    } catch(err){
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Error deleting notice"
        });
    }

    console.log("DELETE ID:", id);

});


app.get("/notice/:id", async (req, res) => {

    const { id } = req.params;

    try {

        const result = await pool.query(
            "SELECT * FROM notices WHERE notice_id=$1",
            [id]
        );

        res.json(result.rows[0]);

    } catch(err){
        console.error(err);
        res.status(500).send("Error fetching notice");
    }

});

app.put("/update-notice/:id", async (req, res) => {

    const { id } = req.params;
    const { title, description, category, expiry_date } = req.body;

    console.log("Updating ID:", id);

    try {

        const result = await pool.query(
            "UPDATE notices SET title=$1, description=$2, category=$3, expiry_date=$4 WHERE notice_id=$5",
            [title, description, category, expiry_date, id]
        );

        console.log("Rows affected:", result.rowCount);

        res.json({
            success: true,
            message: "Notice updated"
        });

    } catch(err){
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Update error"
        });
    }

});



/* ================= ERROR HANDLING ================= */
process.on('uncaughtException', (err) => {
    console.error("UNCAUGHT ERROR:", err);
});

process.on('unhandledRejection', (err) => {
    console.error("UNHANDLED PROMISE:", err);
});


/* ================= KEEP SERVER ALIVE ================= */
setInterval(() => {
    console.log("Server still running...");
}, 5000);


/* ================= START SERVER ================= */
app.listen(5000, () => {
    console.log("Server running on port 5000");
});
