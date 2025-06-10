import { ProjectAnalyzer } from "./projectAnalyzer";

async function main() {
  // Substitua pela sua chave API do Groq
  const apiKey = process.env.GROQ_API_KEY || "";

  const analyzer = new ProjectAnalyzer(apiKey);

  const projectDescription = `
    Preciso de um sistema de agendamento para uma clínica médica.
    O sistema deve ter:
    - Área administrativa para gestão de médicos e pacientes
    - Agendamento online de consultas
    - Notificações por email e SMS
    - Relatórios de atendimentos
    - Integração com prontuário eletrônico
  `;

  try {
    const analysis = await analyzer.analyzeProject(projectDescription);
    console.log("Análise do Projeto:", JSON.stringify(analysis, null, 2));
  } catch (error) {
    console.error("Erro ao analisar projeto:", error);
  }
}

main();
