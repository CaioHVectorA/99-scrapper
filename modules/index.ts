import {
  Browser,
  executablePath,
  Puppeteer,
  PuppeteerNode,
  type LaunchOptions,
} from "puppeteer";
import stealthPlugin from "puppeteer-extra-plugin-stealth";
import puppeteer from "puppeteer-extra";
//@ts-ignore
import PCR from "puppeteer-chromium-resolver";
import { store } from "./store";
import { titleToLink } from "./utils/title-to-link";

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
const stealth = stealthPlugin();
stealth.enabledEvasions.delete("iframe.contentWindow");
stealth.enabledEvasions.delete("media.codecs");
puppeteer.use(stealth);
export const scrape = async () => {
  console.log("Iniciando scraping!");
  const browser = (await puppeteer.launch({
    headless: false,
    executablePath: stats.executablePath,
    ignoreDefaultArgs: ["--disable-extensions"],
    args: ["--start-maximized", "--no-sandbox", "--disable-setuid-sandbox"],
  } satisfies LaunchOptions)) as Browser;

  const page = await browser.newPage();
  let allProjects: Project[] = [];
  await page.goto("https://www.99freelas.com.br/login");
  await sleep(2000);
  // Clica no terceiro link de forma mais robusta
  await page.waitForSelector("a");
  const links = await page.$$("a");
  if (links.length >= 3) {
    await links[2].click();
  } else {
    throw new Error("Não foi possível encontrar o terceiro link para clicar.");
  }
  await sleep(2000);
  await page.type("input", process.env.GOOGLE_EMAIL!, { delay: 100 });
  await page.keyboard.press("Enter");
  await sleep(2000);
  await page.type("input", process.env.GOOGLE_PASS!, {
    delay: 100,
  });
  await sleep(2000);
  await page.keyboard.press("Enter");
  await sleep(5000);
  // Função para extrair dados de uma página
  const extractPageData = async (pageNumber: number): Promise<Project[]> => {
    console.log(`Scraping página ${pageNumber}...`);
    await page.goto(
      `https://www.99freelas.com.br/projects?order=mais-recentes&categoria=web-mobile-e-software&page=${pageNumber}`
    );

    // Aguarda a lista de projetos carregar
    await page.waitForSelector(".result-item");

    const projects = await page.evaluate(async () => {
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
        const promise = async () => {
          if (proposals < 3) return;
          const projectPage = await browser.newPage();
          await projectPage.goto(
            `https://www.99freelas.com.br/project/bid/${titleToLink(
              title
            )}-${id}`
          );
        };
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
