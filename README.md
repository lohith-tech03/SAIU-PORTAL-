<<<<<<< HEAD
# SAIU-PORTAL-
=======
# Campus Lost and Found Portal — Sai University

A full-stack web application built for the **Web Technology and Internet Programming** individual project at **Sai University (School of Computing and Data Science)**.

Students can report lost or found belongings on campus, search and filter listings by category, campus building/location, type, and date, submit ownership claims, and track claim status from their dashboard. Administrators can review, approve, or reject claims and manage all listings and statistics.

---

## Technology Stack

- **Frontend:** Semantic HTML5, Responsive CSS3, JavaScript ES6+ Modules (`fetch`, `async/await`)
- **Backend:** Node.js, Express.js, Multer (optional image uploads)
- **Database:** MongoDB with Mongoose ODM
- **Authentication & Security:** `bcryptjs` password hashing, JWT (`jsonwebtoken`), role-based middleware (`user` & `admin`)
- **API Testing:** Postman (`postman_collection.json` included)

---

## Project Structure

```text
campus-lost-and-found/
├── config/
│   └── db.js                 # MongoDB connection helper
├── middleware/
│   ├── auth.js               # JWT protect & adminOnly middleware
│   └── upload.js             # Multer image upload configuration
├── models/
│   ├── User.js               # User schema + bcrypt password hashing
│   ├── Item.js               # Lost/Found item schema
│   └── Claim.js              # Ownership claim schema
├── routes/
│   ├── authRoutes.js         # Register, login, logout, current user
│   ├── itemRoutes.js         # CRUD, search, filters, date sorting
│   ├── claimRoutes.js        # Submit & view personal claims
│   └── adminRoutes.js        # Admin stats, listings & claim review
├── public/
│   ├── css/styles.css        # Responsive university theme styles
│   ├── js/                   # Modular ES6+ frontend scripts
│   ├── uploads/              # Uploaded item photos
│   ├── index.html            # Home page
│   ├── browse.html           # Browse, search, filter & date sort
│   ├── report.html           # Report lost or found item
│   ├── item.html             # Item detail & claim submission
│   ├── login.html            # Login page
│   ├── register.html         # Registration page
│   ├── dashboard.html        # User dashboard
│   └── admin.html            # Admin dashboard
├── seed.js                   # Seeds 3 users, 12 items, 2 claims
├── server.js                 # Express app entry point
├── postman_collection.json   # 10 Postman API test cases
├── .env.example              # Environment variable template
├── .gitignore
└── package.json
```

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret_key
NODE_ENV=development
```

### 3. Seed Sample Data (12 Campus Items + Users)
```bash
npm run seed
```
This creates:
- **Admin:** `admin@saiuniversity.edu.in` / `AdminPassword123!`
- **Student:** `aarav.sharma@saiuniversity.edu.in` / `StudentPassword123!`
- **12 sample Lost & Found items** across campus locations and categories

### 4. Run the Application
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```
Open `http://localhost:5000` in your browser.

---

## Custom Feature Implemented
- **Date Sorting (`sort=newest` / `sort=oldest`)** combined with **Campus-Building Location Filters** on both the backend (`GET /api/items?sort=...`) and the Browse Items UI.

---

## API Endpoints Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new student account |
| POST | `/api/auth/login` | Public | Log in and receive JWT |
| POST | `/api/auth/logout` | Public | Log out |
| GET | `/api/auth/me` | Private | Get current user profile |
| GET | `/api/items` | Public | List items (search, category, location, type, sort) |
| GET | `/api/items/my` | Private | Get logged-in user's listings |
| GET | `/api/items/:id` | Public | Get single item details |
| POST | `/api/items` | Private | Report a lost or found item |
| PUT | `/api/items/:id` | Private | Update own listing (or admin) |
| DELETE | `/api/items/:id` | Private | Delete own listing (or admin) |
| POST | `/api/claims` | Private | Submit ownership claim for a found item |
| GET | `/api/claims/my` | Private | View logged-in user's claims |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/admin/items` | Admin | All listings |
| PUT | `/api/admin/items/:id/status` | Admin | Update item status |
| GET | `/api/admin/claims` | Admin | All submitted claims |
| PUT | `/api/admin/claims/:id` | Admin | Approve or reject a claim |

---

## Postman API Testing
Import `postman_collection.json` into Postman. Set `baseUrl` to `http://localhost:5000` (default) and run the collection to test all 10 scenarios including registration, login, CRUD, invalid input (`400`), claim submission, and unauthorized access (`401`/`403`).

---

## Deployment (Render / Railway)
1. Push the repository to GitHub (ensure `.env` is ignored).
2. Create a new Web Service on Render or Railway connected to your GitHub repo.
3. Set Build Command: `npm install` and Start Command: `npm start`.
4. Add environment variables `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production`.
5. Deploy and verify your public URL.
>>>>>>> 528663e (Initial commit - Campus Lost and Found)
