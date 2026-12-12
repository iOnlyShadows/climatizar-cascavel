// Captura a página em pontos da rolagem. Uso: node tools/cenas.cjs <url> <pasta> [largura] [altura]
const puppeteer = require("D:/Projetos/maestria-video/node_modules/puppeteer-core");
const path = require("path");

(async () => {
  const [url = "http://localhost:5178/", pasta = "capturas", w = "1440", h = "900"] = process.argv.slice(2);
  const largura = Number(w), altura = Number(h);
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage();
  await p.setViewport({ width: largura, height: altura, deviceScaleFactor: 1, isMobile: largura < 600, hasTouch: largura < 600 });
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  p.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  await p.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2500));

  const pontos = await p.evaluate(() => {
    const vh = innerHeight;
    const lig = document.querySelector("section[aria-label^='Como a Climatizar']");
    const topoLig = lig.getBoundingClientRect().top + scrollY;
    const curso = lig.offsetHeight - vh;
    const y = (sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY - 72;
    return [
      ["01-abertura", 0],
      ["02-ligando-0", topoLig + curso * 0.04],
      ["03-ligando-30", topoLig + curso * 0.32],
      ["04-ligando-60", topoLig + curso * 0.62],
      ["05-ligando-95", topoLig + curso * 0.97],
      ["06-servicos", y("#servicos")],
      ["07-servicos-b", y("#servicos") + vh * 0.8],
      ["08-sinais", y("#lembrete") - vh * 0.9],
      ["09-lembrete", y("#lembrete")],
      ["10-nota", y("#avaliacoes")],
      ["11-duvidas", y("#duvidas")],
      ["12-orcamento", y("#orcamento")],
      ["13-orcamento-b", y("#orcamento") + vh * 0.85],
    ];
  });

  for (const [nome, y] of pontos) {
    await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
    await new Promise((r) => setTimeout(r, 1600));
    await p.screenshot({ path: path.join(pasta, `${nome}.png`) });
  }
  const largo = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log("estouro horizontal:", largo, "| erros:", erros.length ? erros.join(" || ") : "nenhum");
  await b.close();
})();
