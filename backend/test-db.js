require("dotenv").config();
const { Client } = require("pg");

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function test() {
  await client.connect();
  const result = await client.query(
    "select product_name, brand from products"
  );
  console.log(result.rows);
  await client.end();
}

test().catch((error) => {
  console.log("Error:", error.message);
  process.exit(1);
});
