import { fileURLToPath } from "node:url";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { notFound } from "../middleware/not-found.ts";

const DOCS_DIR = fileURLToPath(new URL("../../docs", import.meta.url));

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  // With `root`, a dot-directory in the path of the project is not a hidden
  // file for Express.
  res.sendFile("openapi.yaml", { root: DOCS_DIR });
});

// `swaggerUi.serve` also serves the stock page of Swagger UI, which loads an
// example API from the internet.
docsRouter.get("/index.html", (_req, res) => {
  res.redirect("/docs/");
});
docsRouter.get("/swagger-initializer.js", notFound);

docsRouter.use(swaggerUi.serve);
docsRouter.get(
  "/",
  swaggerUi.setup(undefined, {
    customSiteTitle: "mediateka-api docs",
    swaggerUrl: "/docs/openapi.yaml",
    // By default Swagger UI can send the description to an online validator.
    swaggerOptions: { validatorUrl: null },
  }),
);
