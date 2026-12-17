// Gera public/og.png (1200x630), a imagem da prévia do link no WhatsApp, a partir da abertura da página.
// Uso: node tools/og.cjs [url]   (padrão: o site na Vercel)
const pup = require(process.env.PUPPETEER || "D:/Projetos/maestria-video/node_modules/puppeteer-core");
const url = process.argv[2] || "https://climatizar-cascavel.vercel.app/";
(async () => {
  const b = await pup.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
  const p = await b.newPage();
  await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await p.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 4000));
  // a prévia não tem botão de WhatsApp flutuante
  await p.addStyleTag({ content: "a[aria-label='Conversar no WhatsApp']{display:none!important}" });
  await p.screenshot({ path: "public/og.png" });
  await b.close();
})();
