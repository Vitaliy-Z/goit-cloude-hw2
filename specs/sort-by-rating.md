# Spec: sort the media list by rating

The product owner settled every rule here. When you meet a case this spec and `PRD.md` leave open, add it to [Open questions](#open-questions) and get an answer before you build that part.

## Goal

A user sorts their media list by rating to see the items they rated highest first.

## Terms

- **Usual order**: the order the list has today, the newest added items first.
- **Unrated item**: an item without a rating, whatever its status. A completed item can be unrated.

## Behavior

- **Request:** `GET /media?sort=rating`. `rating` is the only supported value.
- **Order:** rated items from the highest rating to the lowest, then all unrated items. Within one rating, and within the unrated items, the usual order applies.
- **No sorting requested:** the usual order.
- **Status filter:** the filter decides which items are in the list; sorting decides only their order. Every status can be combined with sorting. With `planned` or `in_progress` all items are unrated, so the result is the usual order.
- **Pages:** the whole filtered list is sorted, then divided into pages. `totalItems` and `totalPages` are the same as without sorting.
- **Unsupported sorting value** (another field, lowest first, an empty value): ignored, so the response is 200 in the usual order. This is a deliberate exception: an invalid `status`, `page` or `perPage` still gives 400, also when sorting is requested.

## Done when

- Tests in `src/media/media.router.test.ts` cover each rule in Behavior; the existing test for the default order already covers the list without sorting. The pages test uses a `perPage` where the boundary between rated and unrated items falls inside a page, and reads every page: each item appears exactly once.
- `npm test` passes, with the existing list tests unchanged.
- `docs/openapi.yaml` describes every rule in Behavior, including the exception for an unsupported value, and no longer calls the order fixed.
- `PRD.md` lists sorting in Main features and has these rules in Business rules, marked **(confirmed)**. Open question 6 keeps what is still open: other filters, other sorting and search.

## Out of scope

- Sorting from the lowest rating, or by any other field.
- Filters by rating or type. The type filter is a separate task in `ROADMAP.md`.
- Search.
- Remembering the chosen sorting: each request states it.
- Changes to the rating rules, including open questions 1 and 2 in `PRD.md`.

## Open questions

None.
