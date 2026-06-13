import postgres from 'postgres';
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const sql = postgres(process.env.DATABASE_URL!, { prepare: false });
  try {
    await sql`DELETE FROM restaurants`;
    console.log("Deleted test row from restaurants");
  } catch (err: any) {
    console.error("Raw Delete failed!");
  }
  process.exit(0);
}
main();
