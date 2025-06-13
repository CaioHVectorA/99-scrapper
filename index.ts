import Elysia from "elysia";
import { scrape } from "./modules/index";
import { store } from "./modules/store";
import { analyzeProjects } from "./modules/analyzeProjects";
import { db } from "./modules/utils/database";
import { html, Html } from "@elysiajs/html";
import { titleToLink } from "./modules/utils/title-to-link";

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
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();

  db.query(
    `CREATE TABLE IF NOT EXISTS proposals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nota REAL,
        min REAL,
        max REAL,
        prazo TEXT,
        project_id TEXT,
        proposta TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id)
    )`
  ).run();

  const result = await scrape();
  await store(result);
  await analyzeProjects();
  console.log("Scraping completed!");
});
server.use(html());
server.get("/projects", () => {
  const result = db.query("SELECT * FROM projects").all();
  return result;
});

server.get("/proposals", () => {
  const result = db
    .query(
      `
    SELECT 
      p.*,
      pr.title as project_title,
      pr.description as project_description
    FROM proposals p
    JOIN projects pr ON p.project_id = pr.id
    ORDER BY p.nota DESC
  `
    )
    .all();
  return result;
});

server.get("/", () => {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Análise de Projetos</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 min-h-screen">
      <div class="container mx-auto px-4 py-8">
        <h1 class="text-3xl font-bold mb-8 text-gray-800">Análise de Projetos</h1>
        
        <div id="proposals" class="space-y-6">
          <!-- Propostas serão inseridas aqui -->
        </div>
      </div>

      <script>
        async function loadProposals() {
          const response = await fetch('/proposals');
          const proposals = await response.json();
          
          const container = document.getElementById('proposals');
          container.innerHTML = proposals.map(proposal => \`
            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex justify-between items-start mb-4">
                <div>
                  <h2 class="text-xl font-semibold text-gray-800">\${proposal.project_title}</h2>
                  <p class="text-sm text-gray-600 mt-1">Nota: \${proposal.nota.toFixed(1)}</p>
                </div>
                <div class="text-right">
                  <p class="text-lg font-bold text-green-600">R$ \${proposal.min.toLocaleString()} - R$ \${proposal.max.toLocaleString()}</p>
                  <p class="text-sm text-gray-600">Prazo: \${proposal.prazo}</p>
                </div>
              </div>
              
              <div class="mt-4">
                <h3 class="font-medium text-gray-700 mb-2">Proposta:</h3>
                <p class="text-gray-600 whitespace-pre-line">\${proposal.proposta}</p>
              </div>
              
              <div class="mt-4 pt-4 border-t border-gray-200">
                <h3 class="font-medium text-gray-700 mb-2">Descrição do Projeto:</h3>
                <p class="text-gray-600">\${proposal.project_description}</p>
              </div>
            </div>
            <a href="https://www.99freelas.com.br/project/\${proposal.project_title.toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '')}-\${proposal.id}">Ver projeto</a>
          \`).join('');
        }

        loadProposals();
      </script>
    </body>
    </html>
  `;
});

server.listen(3000);
