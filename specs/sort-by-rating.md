# Spec: sort the media list by rating

The product owner settled every rule here. When you meet a case this spec and `PRD.md` leave open, add it to [Open questions](#open-questions) and get an answer before you build that part.

## Goal

A user sorts their media list by rating to see the items they rated highest first.

## Terms

- **Usual order**: the order the list has today, the newest added items first.
- **Unrated item**: an item without a rating, whatever its status. A completed item can be unrated.

## Done when

- `GET /media?sort=rating` returns rated items from the highest rating to the lowest, then all unrated items. `rating` is the only supported value.
- Within one rating, and within the unrated items, the usual order applies.
- Without `sort`, the list comes in the usual order.
- With `status` and `sort=rating` together, the filter decides which items are in the list, and sorting decides only their order. Every status can be combined with sorting.
- The whole filtered list is sorted, then divided into pages. `totalItems` and `totalPages` are the same as without sorting.
- Tests in `src/media/media.router.test.ts` cover each rule in this section and in [Edge cases](#edge-cases); the existing test for the default order covers the list without sorting. `npm test` passes, with the existing list tests unchanged.
- `docs/openapi.yaml` describes every rule here and in Edge cases, including the exception for an unsupported value, and no longer calls the order fixed.
- `PRD.md` lists sorting in Main features and has these rules in Business rules, marked **(confirmed)**. Open question 6 keeps what is still open: other filters, other sorting and search.

## Edge cases

- **No rated items:** 200, all items in the usual order.
- **`status=planned` or `status=in_progress` with `sort=rating`:** all items are unrated, so the result is the usual order.
- **Unsupported or empty sorting value** (another field, lowest first, `sort=`): ignored, so the response is 200 in the usual order. This is a deliberate exception: an invalid `status`, `page` or `perPage` still gives 400, also when sorting is requested.
- **Boundary between rated and unrated items inside a page:** the page holds the last rated items, then the first unrated ones. Across all pages, each item appears exactly once. The pages test uses a `perPage` that puts the boundary inside a page and reads every page.
- **Page after the last one:** 200 with an empty `items` and the real `totalItems` and `totalPages` of the filtered list.

## Out of scope

- Sorting from the lowest rating, or by any other field.
- Filters by rating or type. The type filter is a separate task in `ROADMAP.md`.
- Search.
- Remembering the chosen sorting: each request states it.
- Changes to the rating rules, including open questions 1 and 2 in `PRD.md`.

## Open questions

None.
