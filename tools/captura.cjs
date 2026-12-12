// Captura de tela da landing (desktop/celular, claro/escuro). Uso: node tools/captura.cjs [saida]
const puppeteer = require("D:/Projetos/maestria-video/node_modules/puppeteer-core");
const path = require("path");
const out = process.argv[2] || path.join(__dirname, "..", "capturas");
require("fs").mkdirSync(out, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
  const casos = [
    ["desktop-claro", 1366, 800, "light"], ["desktop-escuro", 1366, 800, "dark"],
    ["celular-claro", 390, 844, "light"],
  ];
  for (const [nome, w, h, tema] of casos) {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: tema }, { name: "prefers-reduced-motion", value: "reduce" }]);
    await p.goto("http://localhost:5178/", { waitUntil: "networkidle0" });
    const erros = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth ? "OVERFLOW-X" : "ok");
    await p.screenshot({ path: path.join(out, nome + ".png"), fullPage: true });
    console.log(nome, erros);
    await p.close();
  }
  await b.close();
})();
