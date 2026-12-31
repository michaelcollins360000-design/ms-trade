import { database } from "./database";

async function testDatabase() {
  try {
    const result = await database.query(
      "SELECT NOW() AS current_time"
    );

    console.log("MS TRADE database connected!");
    console.log(result.rows[0]);

  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await database.end();
  }
}

testDatabase();
