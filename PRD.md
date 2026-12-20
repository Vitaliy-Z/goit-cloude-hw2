# PRD: mediateka-api

## Product

mediateka-api is a REST API for keeping a personal list of books, movies, series and games. It has no frontend. It is a learning project with fictional data. It runs only locally: there is no deployed version. **(confirmed)**

## Users

People who want to keep track of what they plan to read, watch or play, and what they have finished.

## Main features

- **Account:** register, log in, log out, and get the current user.
- **Media list:** add, view, edit and delete items.
- **Progress:** give each item a status: `planned`, `in_progress` or `completed`.
- **Rating:** rate items.
- **Browsing:** page through the list, filter it by status and type, and sort it by rating.
- **API documentation:** read how the API works and try every operation on the `/docs` page.

## Business rules

The product owner confirmed the rules marked **(confirmed)**. The other rules describe what the code does now.

### Privacy and access

- Each user is one person who keeps their own personal list. **(confirmed)**
- Users do not see each other's items. **(confirmed)** A request for another user's item gets the same "not found" response as a missing item.
- All media operations require a logged-in user.

### Accounts

- An email can belong to only one account. Letter case does not matter.
- A password has at least 8 characters.
- Registration also logs the user in.
- A session lasts 7 days from login. Logout ends only the current session.
- A failed login gives the same message for an unknown email and a wrong password.

### Media items

- An item has a title (1 to 100 characters, outer spaces removed) and one type: `book`, `movie`, `series` or `game`.
- A new item is `planned` unless the user sets another status.
- A rating is a whole number from 1 to 5. Only a completed item can have one.
- The system sets the completion date when an item becomes completed. The date does not change while the item stays completed.
- When an item is no longer completed, its rating and completion date are removed.

### List

- Without sorting, the newest items come first.
- Sorting by rating goes from the highest rating to the lowest. Items without a rating stay in the list, after all rated items. Items with the same rating, and items without a rating, are ordered the newest first. **(confirmed)**
- The type filter keeps only items of one type. One request accepts one type. Without it, the list has items of every type. **(confirmed)**
- With both the status and the type filter, an item must match both. **(confirmed)**
- An invalid type is an error, also when sorting is requested: an unknown type, an empty value, several types or different letter case. **(confirmed)**
- Sorting works together with the filters and pages: the whole filtered list is sorted, then divided into pages. The totals count only the items that match the filters. **(confirmed)**
- When no item matches the filters, the list is empty and the totals are 0. A page after the last one is also empty, with the real totals. Neither is an error. **(confirmed)**
- An unsupported sorting value is ignored, and the list comes in the order without sorting. **(confirmed)**
- A page has 20 items by default and 100 at most.

### Language

- API messages are in English. **(confirmed)**

## Open questions

The product owner has not answered these. "Now" is the current behavior of the code, not an approved rule. When a question is answered, move the answer to Business rules, mark it **(confirmed)** and delete the question.

1. Must a completed item have a rating? Now: the rating is optional.
2. Can a user remove a rating and keep the item completed? Now: no, the user can only replace it.
3. Which completion date applies when an item is completed again? Now: the new date. The first date is lost.
4. Can a user set the completion date? Now: no, only the system sets it.
5. Can a user have duplicate items, for example the same title and type twice? Now: yes.
6. Which filters besides status and type, other sorting and search does the list need? Now: only these two filters and sorting by rating, from the highest.
7. Does a password need more than a minimum length? Now: no.
8. Is there a limit on the number of active sessions per user? Now: no.
9. Does a user need to log out on all devices at once? Now: not possible.
