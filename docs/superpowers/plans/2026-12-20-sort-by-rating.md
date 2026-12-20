# Sort by Rating Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `GET /media?sort=rating` returns the user's list from the highest rating to the lowest, with unrated items at the end.

**Architecture:** The database sorts, so the order is correct across pages. The query schema turns an unsupported `sort` into `undefined`; the controller passes `sort` to the service; the service puts the rating in front of the existing `orderBy`. No migration and no new dependency.

**Tech Stack:** Express 5, Zod 4, Prisma 7 with SQLite, Vitest, Supertest.

**Spec:** `specs/sort-by-rating.md`

## Global Constraints

- `rating` is the only supported value of `sort`. Any other value is ignored: 200 in the usual order.
- An invalid `status`, `page` or `perPage` still gives 400, also with `sort`.
- The existing list tests stay unchanged.
- Work on `main`. Leave the changes uncommitted: the user reviews the diff and asks for the commit.

## Review Focus

- `sort` given twice (`sort=rating&sort=rating`): Express makes it an array; it is ignored, not a 400 or 500. Pinned in the Task 1 test for unsupported values.
- Different letter case (`sort=Rating`): unsupported, so ignored. Pinned in the same test.
- An invalid `page` together with `sort`: the fallback for `sort` must not hide the 400. Pinned in Task 1.

---

### Task 1: Sorting in the API and its description

**Files:**

- Modify: `src/media/media.schema.ts` (`listMediaQuerySchema`)
- Modify: `src/media/media.controller.ts` (`list`)
- Modify: `src/media/media.service.ts` (`ListParams`, `list`)
- Modify: `docs/openapi.yaml` (`listMedia`)
- Test: `src/media/media.router.test.ts`

**Interfaces:**

- Produces: `ListMediaQuery` and `ListParams` each get `sort?: "rating"`.

- [ ] **Step 1: Write the failing tests**

Add this block after `describe("GET /media", ...)`:

```ts
describe("GET /media?sort=rating", () => {
  // Expected order: Top, Newer 3, Older 3, Completed unrated, Planned.
  beforeEach(async () => {
    const items = [
      { title: "Older 3", status: "completed", rating: 3 },
      { title: "Planned", status: "planned" },
      { title: "Top", status: "completed", rating: 5 },
      { title: "Completed unrated", status: "completed" },
      { title: "Newer 3", status: "completed", rating: 3 },
    ];
    for (const item of items) {
      await agent.post("/media").send({ ...item, type: "book" });
    }
  });

  it("lists the highest rating first and unrated items last, the newest first within a rating", async () => {
    const res = await agent.get("/media?sort=rating");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      items: [
        { title: "Top" },
        { title: "Newer 3" },
        { title: "Older 3" },
        { title: "Completed unrated" },
        { title: "Planned" },
      ],
      totalItems: 5,
    });
  });

  it("sorts only the items that match the status filter", async () => {
    const res = await agent.get("/media?sort=rating&status=completed");

    expect(res.body).toMatchObject({
      items: [
        { title: "Top" },
        { title: "Newer 3" },
        { title: "Older 3" },
        { title: "Completed unrated" },
      ],
      totalItems: 4,
    });
  });

  it("lists the newest first when the status filter leaves only unrated items", async () => {
    await agent.post("/media").send({ title: "Newer planned", type: "book" });

    const res = await agent.get("/media?sort=rating&status=planned");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      items: [{ title: "Newer planned" }, { title: "Planned" }],
    });
  });

  it("sorts the whole list before dividing it into pages", async () => {
    const totals = { totalItems: 5, totalPages: 3 };

    const first = await agent.get("/media?sort=rating&perPage=2&page=1");
    const second = await agent.get("/media?sort=rating&perPage=2&page=2");
    const third = await agent.get("/media?sort=rating&perPage=2&page=3");

    expect(first.body).toMatchObject({
      items: [{ title: "Top" }, { title: "Newer 3" }],
      ...totals,
    });
    expect(second.body).toMatchObject({
      items: [{ title: "Older 3" }, { title: "Completed unrated" }],
      ...totals,
    });
    expect(third.body).toMatchObject({
      items: [{ title: "Planned" }],
      ...totals,
    });
  });

  it.each([
    "sort=title",
    "sort=-rating",
    "sort=Rating",
    "sort=",
    "sort=rating&sort=rating",
  ])("ignores an unsupported value: %s", async (query) => {
    const res = await agent.get(`/media?${query}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      items: [
        { title: "Newer 3" },
        { title: "Completed unrated" },
        { title: "Top" },
        { title: "Planned" },
        { title: "Older 3" },
      ],
    });
  });

  it("still rejects an invalid page number", async () => {
    const res = await agent.get("/media?sort=rating&page=0");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.page");
  });
});
```

- [ ] **Step 2: Run the tests and see the right ones fail**

Run: `npm test`
Expected: 3 tests fail on the item order: the full order, the status filter with `completed`, and the pages. The other new tests pass already, because `sort` is ignored today; they guard Step 3.

- [ ] **Step 3: Implement the sorting**

- Schema: `sort: z.enum(["rating"]).optional().catch(undefined)`, with a comment that an unsupported value is ignored on purpose (`specs/sort-by-rating.md`).
- Controller: pick `sort` from `res.locals.query` and pass it to `mediaService.list`.
- Service: when `sort` is `"rating"`, put `{ rating: { sort: "desc", nulls: "last" } }` before the existing `createdAt` and `id` entries of `orderBy`. Keep `where` as it is.

- [ ] **Step 4: Update `listMedia` in `docs/openapi.yaml`**

- Add the query parameter `sort` after `status`: `type: string`, `enum: [rating]`, not required. Its description covers the order, the unrated items at the end, and the newest first within one rating.
- In the operation description, say that the newest items come first unless `sort=rating` is used, that sorting applies to the whole filtered list before pages, and that an unsupported `sort` value is ignored, unlike an invalid `status`, `page` or `perPage`, which gives 400.
- Replace the "Current behavior" sentence: the only filter is `status`, and the only sorting is by rating, from the highest.

- [ ] **Step 5: Run all checks**

Run: `npm test && npm run lint && npm run typecheck && npm run format:check`
Expected: all pass, 52 tests in total (42 existing, 10 new).

Then compare the `listMedia` description with the schema, controller and service, line by line.

### Task 2: Product docs

**Files:**

- Modify: `PRD.md`
- Modify: `ROADMAP.md`

- [ ] **Step 1: Update `PRD.md`**

- Main features, Browsing: add sorting by rating.
- Business rules, List: "The newest items come first" becomes the order without sorting. Add these rules, each marked **(confirmed)**: the order with sorting, including unrated items and equal ratings; sorting works together with the status filter and pages; an unsupported sorting value is ignored.
- Open question 6: ask only about other filters, other sorting and search. "Now" becomes: a filter by status and sorting by rating, from the highest.

- [ ] **Step 2: Update `ROADMAP.md`**

Change `in progress` to `done` for this task. Keep the link to the spec.

- [ ] **Step 3: Check the format**

Run: `npm run format:check`
Expected: pass.
