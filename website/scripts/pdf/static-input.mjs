import { fileURLToPath } from "node:url";
import { readPdfInputs } from "./read-inputs.mjs";

const id = "virtual:testerlab/pdf-summaries";
const resolved = "\0" + id;

export function pdfStaticInput() {
  return {
    name: "testerlab:pdf-static-input",
    hooks: {
      "astro:config:setup": async ({ config, updateConfig }) => {
        const summaries = await readPdfInputs(fileURLToPath(config.srcDir));
        updateConfig({
          vite: {
            plugins: [
              {
                name: "testerlab:pdf-summary-input",
                resolveId(request) {
                  if (request !== id) return;
                  if (this.environment.name === "client")
                    this.error(
                      "PDF Summary sources are server-only until requested through a static resource.",
                    );
                  return resolved;
                },
                load(request) {
                  if (request === resolved)
                    return (
                      "export const summaries=" +
                      JSON.stringify(summaries) +
                      ";"
                    );
                },
              },
            ],
          },
        });
      },
    },
  };
}
