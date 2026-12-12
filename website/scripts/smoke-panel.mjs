import assert from "node:assert/strict";

const cases = [
  { width: 390, path: "/learn/demo/", open: false },
  { width: 390, path: "/learn/demo-markdown/", open: false },
  { width: 390, path: "/review/demo/", open: false },
  { width: 390, path: "/practice/demo/", open: true },
  { width: 1100, path: "/learn/demo/", open: false },
  { width: 1100, path: "/learn/demo/", saved: "open", open: true },
  { width: 1440, path: "/learn/demo/", open: true },
  { width: 1440, path: "/learn/demo/", saved: "closed", open: false },
];

export async function smokeInitialPanels(browser, origin) {
  for (const { width, path, saved, open } of cases) {
    const label = `${path} at ${width}px${saved ? ` (saved ${saved})` : ""}`;
    const context = await browser.newContext({
      viewport: { width, height: 844 },
    });
    const { promise: scriptsReady, resolve: releaseScripts } =
      Promise.withResolvers();
    try {
      if (saved) {
        const section = path.split("/")[1];
        await context.addInitScript(
          ({ section, saved }) =>
            localStorage.setItem(`testerlab.panels.${section}.right`, saved),
          { section, saved },
        );
      }
      // Keep the late client modules suspended until we've measured the
      // visible, CSS-styled HTML. Inline bootstrap scripts still run normally.
      await context.route("**/*", async (route) => {
        if (route.request().resourceType() === "script") await scriptsReady;
        await route.continue();
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const navigation = await page.goto(new URL(path, origin).href, {
        waitUntil: "commit",
      });
      assert.equal(navigation?.status(), 200, label);
      await page.locator("h1").waitFor();
      const capture = () =>
        page.evaluate(async () => {
          await document.fonts.ready;
          const panel = document.querySelector("#content-panel");
          const heading = document.querySelector("h1");
          const content = document.querySelector(".content-body");
          if (!panel || !heading || !content) {
            throw new Error("Expected the panel, heading and article body");
          }
          return {
            open: panel.open,
            top: Math.round(heading.getBoundingClientRect().top),
            contentWidth: Math.round(content.getBoundingClientRect().width),
          };
        });
      const first = await capture();
      assert.equal(first.open, open, `${label}: incorrect first render`);
      releaseScripts();
      await page.waitForLoadState("load");
      assert.deepEqual(
        await capture(),
        first,
        `${label}: layout moved on load`,
      );
    } finally {
      releaseScripts();
      await context.close();
    }
  }
  console.log(`Panel first render stayed stable in ${cases.length} cases.`);
}
