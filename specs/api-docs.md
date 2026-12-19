# Spec: API documentation

Sources: `PRD.md` and the product owner's answers. If you find something they do not settle, add it to [Open questions](#open-questions) and get an answer before you build that part.

## Goal

A developer opens one page, reads how the API works and tries every operation there, without `curl`.

## Behavior

### The page is done when

- `/docs` shows a Swagger UI page with the standard look, without login.
- `/docs/openapi.yaml` returns the OpenAPI description from `docs/openapi.yaml`, without login, so that a user can import it into another API client.
- Every `/auth` and `/media` operation can be executed from the page, including the ones that change or delete data. The requests are real.
- After a login or a registration on the page, the next requests from the page run as that user.
- The page works without internet access.
- Requests from the page go to the server that served it, on any port.

### The description is done when

- It covers every `/auth` and `/media` operation, and nothing that the API does not have.
- It is in English and matches what the API does now.
- Each operation lists every 400, 401, 404 and 409 response that a client can cause there, each with an example.
- The introduction describes 500 and rare errors such as 413, once for all operations. This includes the 400 for a JSON body with a syntax error, which every operation can return.
- The introduction explains how to log in on the page: run the login operation. The session is a cookie that a user cannot type into the page.
- It states that a rating for an item that is not completed gives 400.
- It states that another user's item gives the same 404 as a missing item.
- It states that an unknown query parameter is ignored, that a page after the last one is an empty list, and that logout without a session succeeds.
- Behavior that is an open question in `PRD.md` is described as current behavior, not as a final rule. Example: a completed item can have no rating.

### The examples are done when

- The login example is the demo user from `README.md` and works unchanged on a database with the demo data.
- The registration example uses a different email from the demo user.
- The example for updating an item changes only one field.
- The examples for a single item use a sample `id`, with a note to take a real `id` from the media list.

### The project docs are done when

- `CLAUDE.md` has this rule: whoever changes an endpoint updates `docs/openapi.yaml` in the same change and compares it with the code. The change is done only when paths, fields, limits and response codes match.
- `README.md` has a short section with the `/docs` address and keeps its `curl` examples.
- `PRD.md` has one line about the documentation page in Main features.

## Edge cases

| Case                                                     | Expected result                                                |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| A `/media` request from the page without login           | 401; the page itself stays available                           |
| `POST`, `PATCH` or `DELETE` from the page                | The data in the database changes, as with any other client     |
| The login example on a database without the demo data    | 401; the user needs the demo data or their own account         |
| Registration with the demo user's email                  | 409, when the demo data is loaded                              |
| A request to `/`                                         | 404, as now                                                    |
| An endpoint changed, but the description was not updated | No test fails. Accepted risk: the `CLAUDE.md` rule covers this |

## Out of scope

- Changes to how `/auth` and `/media` behave. Report a bug found during the work; leave the code as it is.
- Answers to the open questions in `PRD.md`.
- Sorting by rating and the filter by type. Each of those tasks updates the description itself.
- Generating the description from the code: it is written by hand.
- An automated check that the description matches the code.
- A custom page design, translations and API versions.
- Generated clients and a Postman collection.

## Open questions

None.
