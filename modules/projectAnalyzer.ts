import { Groq } from "groq-sdk";
import fs from "fs";
import path from "path";

interface ProjectAnalysis {
  nota: number;
  orcamento: {
    min: number;
    max: number;
  };
  prazo: string;
  proposta: string;
}

export class ProjectAnalyzer {
  private groq: Groq;
  private systemPrompt: string;

  constructor(apiKey: string) {
    this.groq = new Groq({
      apiKey: apiKey,
    });
    this.systemPrompt = fs.readFileSync(
      path.join(process.cwd(), "system.md"),
      "utf-8"
    );
  }

  async analyzeProject(projectDescription: string): Promise<ProjectAnalysis> {
    const prompt = `
      Com base no seguinte perfil e diretrizes:
      ${this.systemPrompt}

      Analise o seguinte projeto e retorne uma análise completa:
      ${projectDescription}

      Retorne a resposta no seguinte formato JSON:
      {
        "nota": number,
        "orcamento": {
          "min": number,
          "max": number
        },
        "prazo": string,
        "proposta": string
      }
    `;

    try {
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: this.systemPrompt,
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        model: "llama3-70b-8192",
        temperature: 0.7,
        max_tokens: 1024,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("Resposta vazia do Groq");
      }

      return JSON.parse(response);
    } catch (error) {
      console.error("Erro ao analisar projeto:", error);
      throw error;
    }
  }
}
