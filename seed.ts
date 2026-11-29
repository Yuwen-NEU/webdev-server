// Loads Kambaz/Database/*.json into MongoDB, but only into collections that
// are still empty, so it never overwrites existing data.
//   npm run seed   (uses DATABASE_CONNECTION_STRING from .env)
import "dotenv/config";
import fs from "fs";
import mongoose from "mongoose";

const COLLECTIONS = [
  "users",
  "courses",
  "modules",
  "assignments",
  "enrollments",
  "quizzes",
];

await mongoose.connect(
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz",
);
const db = mongoose.connection.db;
console.log(`Seeding database "${db.databaseName}"`);
for (const name of COLLECTIONS) {
  const collection = db.collection(name);
  if ((await collection.countDocuments()) > 0) {
    console.log(`  ${name}: already has data, skipped`);
    continue;
  }
  const docs = JSON.parse(
    fs.readFileSync(`Kambaz/Database/${name}.json`, "utf8"),
  );
  const result = await collection.insertMany(docs);
  console.log(`  ${name}: inserted ${result.insertedCount}`);
}
await mongoose.disconnect();
