import { readFileSync } from "node:fs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../app.ts";

describe("GET /docs", () => {
  it("redirects to the page, so that its relative links work", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(301);
    expect(res.headers["location"]).toBe("/docs/");
  });

  it("shows the Swagger UI page without login", async () => {
    const res = await request(app).get("/docs/");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain('id="swagger-ui"');
  });

  it("serves the files of the page from this server", async () => {
    for (const file of [
      "swagger-ui.css",
      "swagger-ui-bundle.js",
      "swagger-ui-standalone-preset.js",
    ]) {
      const res = await request(app).get(`/docs/${file}`);
      expect(res.status).toBe(200);
    }
  });

  it("loads the description from this server and calls no validator", async () => {
    const res = await request(app).get("/docs/swagger-ui-init.js");

    expect(res.status).toBe(200);
    expect(res.text).toContain('"swaggerUrl": "/docs/openapi.yaml"');
    expect(res.text).toContain('"validatorUrl": null');
  });

  it("does not serve the stock page of Swagger UI", async () => {
    const page = await request(app).get("/docs/index.html");
    expect(page.status).toBe(302);
    expect(page.headers["location"]).toBe("/docs/");

    const script = await request(app).get("/docs/swagger-initializer.js");
    expect(script.status).toBe(404);
  });

  it("returns 404 for an unknown path", async () => {
    const res = await request(app).get("/docs/unknown");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Route not found" });
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("returns the description file without login", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/yaml");
    expect(res.text).toBe(readFileSync("docs/openapi.yaml", "utf8"));
  });
});

describe("GET /", () => {
  it("still returns 404", async () => {
    const res = await request(app).get("/");

    expect(res.status).toBe(404);
  });
});
