import { Database } from "bun:sqlite";
import { db } from "./utils/database";

export const store = async (projects: any[]) => {
  // Query para verificar se o projeto existe
  const checkQuery = db.query(`SELECT id FROM projects WHERE id = ?`);

  // Query para inserir novo projeto
  const insertQuery = db.query(
    `INSERT INTO projects (id, title, category, level, publishedAt, timeRemaining, proposals, interested, description, client) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  let inserted = 0;
  let skipped = 0;

  for (const project of projects) {
    // Verifica se o projeto já existe
    const exists = checkQuery.get(project.id);

    if (!exists) {
      // Se não existe, insere o novo projeto
      insertQuery.run(
        project.id,
        project.title,
        project.category,
        project.level,
        project.publishedAt,
        project.timeRemaining,
        project.proposals,
        project.interested,
        project.description,
        JSON.stringify(project.client)
      );
      inserted++;
    } else {
      skipped++;
    }
  }

  console.log(`Projetos inseridos: ${inserted}`);
  console.log(`Projetos ignorados (já existentes): ${skipped}`);
};
