import { Database } from "bun:sqlite";
export const db = new Database("database.sqlite");

// Criar tabela projects se não existir
db.query(
  `
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT,
    category TEXT,
    level TEXT,
    publishedAt TEXT,
    timeRemaining TEXT,
    proposals INTEGER,
    interested INTEGER,
    description TEXT,
    client TEXT
  )
`
).run();
