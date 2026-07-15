/* Scroll-journey smoke test: captures frames at several scroll depths,
   logs console errors, and reports FPS. */
const puppeteer = require("puppeteer-core");

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: "new",
    args: [
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--window-size=1440,900",
      "--disable-gpu-sandbox",
    ],
    defaultViewport: { width: 1440, height: 900 },
  });
  const page = await browser.newPage();

  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

  await page.goto("http://localhost:3400/", { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 3000));

  const doc = await page.evaluate(() => ({
    scrollH: document.documentElement.scrollHeight,
    innerH: window.innerHeight,
    canvas: !!document.querySelector("canvas"),
  }));
  console.log("DOC:", JSON.stringify(doc));

  // Journey stops as fraction of hero progress (hero pin = 4 * innerH of scroll).
  const heroScroll = 4 * doc.innerH;
  const stops = [0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1.0];

  for (const s of stops) {
    const y = Math.round(heroScroll * s);
    // Simulate smooth wheel-driven approach so Lenis + damping settle.
    await page.evaluate((target) => {
      window.scrollTo({ top: target, behavior: "instant" });
      window.dispatchEvent(new Event("scroll"));
    }, y);
    await new Promise((r) => setTimeout(r, 2600));
    await page.screenshot({
      path: `C:\\Users\\zascs\\AppData\\Local\\Temp\\luminashots\\journey-${Math.round(s * 100)}.png`,
    });
    console.log(`captured ${Math.round(s * 100)}% (y=${y})`);
  }

  // Shop section
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({
    path: "C:\\Users\\zascs\\AppData\\Local\\Temp\\luminashots\\journey-shop.png",
  });

  // FPS probe at mid-journey
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(heroScroll * 0.5));
  await new Promise((r) => setTimeout(r, 1000));
  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        const tick = () => {
          frames++;
          if (performance.now() - start < 2000) requestAnimationFrame(tick);
          else resolve((frames / (performance.now() - start)) * 1000);
        };
        requestAnimationFrame(tick);
      })
  );
  console.log("FPS(swiftshader):", fps.toFixed(1));
  console.log("CONSOLE ERRORS:", errors.length ? errors.slice(0, 10) : "none");

  await browser.close();
})().catch((e) => {
  console.error("TEST FAILED:", e.message);
  process.exit(1);
});
