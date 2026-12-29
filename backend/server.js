
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Welcome route
app.get("/", (req, res) => {
  res.send("Welcome to Ingrelist API!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.send("Ingrelist backend is running!");
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Products error:", error.message);
    res.status(500).json({ error: "Unable to fetch products" });
  }
});

// Get one product with ingredients and nutrition
app.get("/api/products/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        p.*,
        i.ingredients,
        n.energy_kcal,
        n.protein_g,
        n.carbs_g,
        n.total_sugar_g,
        n.added_sugar_g,
        n.fibre_g,
        n.total_fat_g,
        n.saturated_fat_g,
        n.trans_fat_g,
        n.sodium_mg
      FROM products p
      LEFT JOIN ingredients i ON p.id = i.product_id
      LEFT JOIN nutrition n ON p.id = n.product_id
      WHERE p.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Product details error:", error.message);
    res.status(500).json({ error: "Unable to fetch product details" });
  }
});

// Start server
app.listen(5000, () => {
  console.log("Server started on port 5000");
});
