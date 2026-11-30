# Campus Connect — Campus Lost & Found Portal

A responsive full-stack Lost & Found portal built for the Sai University Web Technology and Internet Programming individual project.

## Features
- Responsive home page, recent listings, keyword search and category/location/type filters.
- Registration, login, logout, JWT-protected endpoints and role-based admin authorization.
- Create, view, update and delete lost/found listings.
- Claim submission, owner review, approval/rejection and status update.
- Student dashboard for own listings, own claims and received claims.
- Admin statistics and listing/claim management APIs.
- Date sorting (`newest` / `oldest`) as the additional feature.
- MongoDB persistence, sample seed data (10 records), input checks, Helmet, rate limiting and password hashing.
- Postman collection covering 12 API scenarios.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas
- Postman (for API testing)

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.
3. Start MongoDB locally, or paste your MongoDB Atlas connection string into `.env`.
4. Seed the database: `npm run seed`
5. Start the app: `npm start`
6. Open `http://localhost:5000`

## Demo accounts (after seeding)
- **Admin:** `saisrinivas45@gmail.com` / `saisrinivas@45`
- **Student:** `karthikvarma@gmail.com` / `sathish@45`

The seed script creates or updates these two accounts every time `npm run seed` runs. The admin account receives the `admin` role; the student account receives the normal `user` role. You can override the credentials using the four account variables in `.env`.

**Security:** These credentials were supplied for your local project demonstration. Do not publish this ZIP or commit `.env` to GitHub. Because the passwords are included in the project package, change them before public deployment and use strong private values.

## Deployment
Deploy the Node/Express service to Render, Railway, or another instructor-approved host. Create a MongoDB Atlas database, set the environment variables from `.env.example` in the host dashboard, then deploy the repository. The app serves its frontend and API from the same origin. Do not commit `.env`.

## API overview
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| POST | `/api/auth/logout` | User | Logout response |
| GET | `/api/items` | Public | Search/filter listings |
| GET | `/api/items/:id` | Public | Item detail |
| POST | `/api/items` | User | Create listing |
| GET | `/api/items/mine` | User | My listings |
| PATCH | `/api/items/:id` | Owner/Admin | Update listing |
| DELETE | `/api/items/:id` | Owner/Admin | Delete listing |
| POST | `/api/claims` | User | Submit claim |
| GET | `/api/claims/mine` | User | My claims |
| GET | `/api/claims/received` | User | Claims on my listings |
| PATCH | `/api/claims/:id/status` | Owner/Admin | Approve/reject claim |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/admin/items` | Admin | All listings |
| GET | `/api/admin/claims` | Admin | All claims |

## Postman
Import `postman/Campus-Lost-Found.postman_collection.json`. Set collection variables:
- `baseUrl`: `http://localhost:5000`
- `token`: JWT returned by login
- `itemId`: an existing item id
- `claimId`: a claim id

Run registration/login first and paste the returned token into `token`. For admin tests, log in as the seeded admin and replace the token. See `docs/API-TEST-CASES.md`.

## Before submission
- Add your own name, register number, screenshots and actual deployed URL to the report.
- Test all Postman requests on your running deployment and attach screenshots of actual responses.
- Push your source to your own GitHub repository and add the repository URL here.
- Replace demo credentials, rotate secrets, and confirm the instructor accepts MongoDB Atlas and your hosting provider.
- This package is a project scaffold/reference. Read and understand the implementation, make your own modifications, and disclose AI assistance according to university policy.
