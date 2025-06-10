import { ProjectAnalyzer } from "./projectAnalyzer";
import { db } from "./utils/database";

interface Project {
  id: string;
  title: string;
  description: string;
  [key: string]: any;
}

export const analyzeProjects = async () => {
  const analyzer = new ProjectAnalyzer(process.env.GROQ_API_KEY || "");

  // Buscar todos os projetos
  const projects = db.query("SELECT * FROM projects").all() as Project[];

  // Query para inserir proposta
  const insertProposal = db.query(`
    INSERT INTO proposals (nota, min, max, prazo, project_id, proposta)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  let analyzed = 0;
  let errors = 0;

  for (const project of projects) {
    try {
      // Verificar se já existe proposta para este projeto
      const existingProposal = db
        .query("SELECT id FROM proposals WHERE project_id = ?")
        .get(project.id);

      if (existingProposal) {
        console.log(`Proposta já existe para o projeto ${project.id}`);
        continue;
      }

      // Analisar projeto
      const analysis = await analyzer.analyzeProject(project.description);

      // Inserir proposta
      insertProposal.run(
        analysis.nota,
        analysis.orcamento.min,
        analysis.orcamento.max,
        analysis.prazo,
        project.id,
        analysis.proposta
      );

      analyzed++;
      console.log(`Projeto ${project.id} analisado com sucesso!`);

      // Aguardar um pouco para não sobrecarregar a API
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Erro ao analisar projeto ${project.id}:`, error);
      errors++;
    }
  }

  console.log(
    `Análise concluída! ${analyzed} projetos analisados, ${errors} erros.`
  );
};
