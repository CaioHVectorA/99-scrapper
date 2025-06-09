import puppeteer, { Browser, executablePath } from "puppeteer";
//@ts-ignore
import PCR from "puppeteer-chromium-resolver";
import { store } from "./store";

const stats = await PCR();
const runPromisesInSeries = (ps: (() => Promise<any>)[]) =>
  ps.reduce((p, next) => p.then(next), Promise.resolve());
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Project {
  id: string;
  title: string;
  category: string;
  level: string;
  publishedAt: string;
  timeRemaining: string;
  proposals: number;
  interested: number;
  description: string;
  client: {
    name: string;
    rating: number;
    reviews: number;
  };
}

export const scrape = async () => {
  console.log("Iniciando scraping!");
  const browser = (await stats.puppeteer.launch({
    headless: true,
    executablePath: stats.executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  })) as Browser;

  const page = await browser.newPage();
  let allProjects: Project[] = [];

  // Função para extrair dados de uma página
  const extractPageData = async (pageNumber: number): Promise<Project[]> => {
    console.log(`Scraping página ${pageNumber}...`);
    await page.goto(
      `https://www.99freelas.com.br/projects?order=mais-recentes&categoria=web-mobile-e-software&page=${pageNumber}`
    );

    // Aguarda a lista de projetos carregar
    await page.waitForSelector(".result-item");

    const projects = await page.evaluate(() => {
      const items = document.querySelectorAll(".result-item");
      return Array.from(items).map((item) => {
        const id = item.getAttribute("data-id") || "";
        const title = item.querySelector(".title a")?.textContent?.trim() || "";
        const info =
          item.querySelector(".information")?.textContent?.split("|") || [];
        const category = info[0]?.trim() || "";
        const level = info[1]?.trim() || "";
        const publishedAt =
          item.querySelector(".datetime")?.textContent?.trim() || "";
        const timeRemaining =
          item.querySelector(".datetime-restante")?.textContent?.trim() || "";
        const proposals = parseInt(
          item.querySelector(".information b:nth-of-type(2)")?.textContent ||
            "0"
        );
        const interested = parseInt(
          item.querySelector(".information b:nth-of-type(3)")?.textContent ||
            "0"
        );
        const description =
          item.querySelector(".description")?.textContent?.trim() || "";

        const clientName =
          item.querySelector(".client a")?.textContent?.trim() || "";
        const ratingElement = item.querySelector(".avaliacoes-star");
        const rating = parseFloat(
          ratingElement?.getAttribute("data-score") || "0"
        );
        const reviews = parseInt(
          item
            .querySelector(".avaliacoes-text")
            ?.textContent?.match(/\d+/)?.[0] || "0"
        );

        return {
          id,
          title,
          category,
          level,
          publishedAt,
          timeRemaining,
          proposals,
          interested,
          description,
          client: {
            name: clientName,
            rating,
            reviews,
          },
        };
      });
    });

    return projects;
  };

  try {
    // Scraping das 5 páginas
    for (let pageNumber = 1; pageNumber <= 5; pageNumber++) {
      const pageProjects = await extractPageData(pageNumber);
      allProjects = [...allProjects, ...pageProjects];

      // Aguarda um pouco entre as requisições para não sobrecarregar o servidor
      if (pageNumber < 5) {
        await sleep(2000);
      }
    }
  } catch (error) {
    console.error("Erro durante o scraping:", error);
  } finally {
    await browser.close();
  }

  console.log(
    `Scraping concluído! Total de ${allProjects.length} projetos encontrados.`
  );

  // Salva os projetos no banco de dados
  await store(allProjects);
  await browser.close();
  return allProjects;
};

// Executa o scraping
