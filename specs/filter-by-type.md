# Spec: filter the media list by type

Every rule here comes from `PRD.md` or from the product owner's answers. When you meet a case that is not settled, add it to [Open questions](#open-questions) and get an answer before you build that part.

## Goal

A user filters their media list by type to see only their books, movies, series or games.

## Done when

- `GET /media?type=book` returns only the user's books. The same works for `movie`, `series` and `game`. One request accepts one type.
- Without `type`, the list works as before the feature, with items of every type.
- With `type` and `status` together, the list has only the items that match both. `type=book&status=completed` returns only completed books.
- With `type` and `sort=rating` together, the filter decides which items are in the list, and sorting decides only their order.
- The whole list is filtered and sorted, then divided into pages. `totalItems` and `totalPages` count only the items that match the filters.
- The API documentation describes the filter.
- `PRD.md` has the filter in Main features and its rules in Business rules, marked **(confirmed)**. Open question 6 there no longer covers the type filter.

New automated tests are optional.

## Edge cases

- **No matching items:** 200 with an empty `items`, `totalItems: 0` and `totalPages: 0`.
- **Page after the last one:** 200 with an empty `items` and the real `totalItems` and `totalPages` of the filtered list.
- **Invalid type:** 400, and the error names the `type` field, also when the request has `sort`. These values are invalid:
  - an unknown type: `type=podcast`
  - an empty value: `type=`
  - several values: `type=movie&type=series`
  - different letter case: `type=Book`
- **Unknown query parameter:** still ignored.

## Out of scope

- Several types in one request, or excluding a type.
- Several statuses in one request, or any other change to the status filter.
- Filters by rating, date or title, and search.
- Sorting by type.
- The number of items of each type.
- New media types.
- Remembering the chosen filter: each request states it.

## Open questions

None.
