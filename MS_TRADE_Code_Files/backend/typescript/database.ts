import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const database = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: true }
    : false,
});

database.on("error", (error) => {
  console.error("Unexpected database error:", error);
});
