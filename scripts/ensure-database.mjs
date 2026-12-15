import { createRequire } from "node:module";
import pg from "pg";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");
loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Add it to the project .env file.");
}

const target = new URL(connectionString);
const databaseName = decodeURIComponent(target.pathname.slice(1));
if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
  throw new Error("DATABASE_URL must use a simple PostgreSQL database name.");
}

target.pathname = "/postgres";
target.searchParams.delete("schema");
const client = new pg.Client({ connectionString: target.toString() });

try {
  await client.connect();
  const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [databaseName]);
  if (exists.rowCount === 0) {
    await client.query(`CREATE DATABASE "${databaseName}"`);
    console.log(`Created PostgreSQL database "${databaseName}".`);
  } else {
    console.log(`PostgreSQL database "${databaseName}" already exists.`);
  }
} finally {
  await client.end();
}
