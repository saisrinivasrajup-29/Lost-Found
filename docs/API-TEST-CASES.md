# Postman API test plan

Run against your own local/deployed instance. Capture actual Postman request and response screenshots; do not use this document as a substitute for execution evidence.

| # | Test | Request | Expected result |
|---|---|---|---|
| 1 | Health check | GET `/api/health` | 200, API running |
| 2 | Register valid user | POST `/api/auth/register` | 201, user and token |
| 3 | Reject incomplete registration | POST `/api/auth/register` with missing fields | 400 |
| 4 | Login valid user | POST `/api/auth/login` | 200, token |
| 5 | Reject invalid login | POST `/api/auth/login` with wrong password | 401 |
| 6 | List items | GET `/api/items` | 200, item array |
| 7 | Filter and sort | GET `/api/items?type=found&sort=oldest` | 200, filtered items |
| 8 | Create listing | POST `/api/items` with Bearer token | 201 |
| 9 | Unauthorized create | POST `/api/items` without token | 401 |
| 10 | Update item | PATCH `/api/items/:id` with owner token | 200, updated item |
| 11 | Submit claim | POST `/api/claims` with itemId and message | 201 |
| 12 | Admin stats with student token | GET `/api/admin/stats` | 403 |
| 13 | Admin stats with admin token | GET `/api/admin/stats` | 200, counts |

Example JSON for listing:
```json
{
  "title": "Blue notebook",
  "type": "lost",
  "category": "Books & Notes",
  "description": "A blue spiral notebook with a name written inside.",
  "location": "Library, first floor",
  "date": "2026-11-25"
}
```
Example JSON for claim:
```json
{
  "itemId": "{{itemId}}",
  "message": "There is a small sticker on the back that I placed there."
}
```
