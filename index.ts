import Elysia from "elysia";
import { scrape } from "./modules/index";
import { store } from "./modules/store";
import { db } from "./modules/utils/database";

const server = new Elysia().onStart(async () => {
  db.query(
    `CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT,
        category TEXT,
        level TEXT,
        publishedAt TEXT,
        timeRemaining TEXT,
        proposals INTEGER,
        interested INTEGER,
        description TEXT,
        client TEXT,
        createdAt TEXT
    )`
  ).run();
  const result = await scrape();
  store(result);
  console.log("Scraping completed!");
});

server.get("/projects", () => {
  const result = db.query("SELECT * FROM projects").all();
  return result;
});

server.listen(3000);
