# 🐾 Adoptable Pals Online
### A Full-Stack Pet Adoption Web Application

> A complete, production-ready pet adoption website built as a Computer Science project. Includes a warm, emotional frontend with full backend API and database support.

---

## 📸 Overview

**Adoptable Pals Online** is a modern NGO-style pet adoption platform featuring:
- Beautiful pastel-themed, mobile-responsive UI
- Full user authentication (register/login/JWT)
- Pet browsing with real-time filters
- Adoption request system with status tracking
- Admin dashboard for pet & request management

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16+ installed ([Download](https://nodejs.org))
- A modern web browser

### 1. Start the Backend

```bash
cd backend
npm install
node server.js
```

The backend will start on **http://localhost:5000**

You'll see:
```
🐾 Adoptable Pals Backend running on http://localhost:5000
✅ Admin user created: admin@adoptablepals.com / Admin@123
✅ Sample pets seeded
```

### 2. Open the Frontend

Simply open `frontend/index.html` in your browser.

Or use a local server for best experience:
```bash
# With VS Code Live Server extension (recommended)
# OR with Python
cd frontend
python -m http.server 3000
# Then open http://localhost:3000
```

---

## 🔐 Demo Credentials

| Role  | Email                      | Password   |
|-------|----------------------------|------------|
| Admin | admin@adoptablepals.com    | Admin@123  |
| User  | Register a new account     | Your choice|

---

## 📁 Project Structure

```
adoptable-pals/
├── backend/
│   ├── server.js              # Main Express server
│   ├── package.json           # Dependencies
│   ├── models/
│   │   └── database.js        # SQLite DB + seed data
│   ├── routes/
│   │   ├── auth.js            # Register, Login, Me
│   │   ├── pets.js            # Public pet routes
│   │   ├── adoptions.js       # Adoption requests
│   │   └── admin.js           # Admin CRUD + stats
│   ├── middleware/
│   │   └── auth.js            # JWT auth + admin guard
│   └── uploads/               # Uploaded pet images
│
├── frontend/
│   ├── index.html             # Home page
│   ├── css/
│   │   └── styles.css         # All styles (1 file)
│   ├── js/
│   │   └── api.js             # API helpers, auth, toasts
│   └── pages/
│       ├── browse.html        # Browse pets with filters
│       ├── pet-detail.html    # Individual pet + adoption form
│       ├── login.html         # Login page
│       ├── signup.html        # Registration page
│       ├── dashboard.html     # User's adoption requests
│       └── admin.html         # Admin dashboard
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint            | Description           | Auth Required |
|--------|---------------------|-----------------------|---------------|
| POST   | /api/auth/register  | Create new account    | No            |
| POST   | /api/auth/login     | Login & get token     | No            |
| GET    | /api/auth/me        | Get current user      | Yes           |

### Pets (Public)
| Method | Endpoint            | Description                      |
|--------|---------------------|----------------------------------|
| GET    | /api/pets           | List all pets (with filters)     |
| GET    | /api/pets/featured  | Random 6 featured pets           |
| GET    | /api/pets/:id       | Get single pet details           |

### Adoptions
| Method | Endpoint            | Description                      | Auth Required |
|--------|---------------------|----------------------------------|---------------|
| POST   | /api/adoptions      | Submit adoption request          | User          |
| GET    | /api/adoptions/my   | Get user's requests              | User          |

### Admin
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/admin/pets                 | All pets                 |
| POST   | /api/admin/pets                 | Add new pet (w/ image)   |
| PUT    | /api/admin/pets/:id             | Edit pet                 |
| DELETE | /api/admin/pets/:id             | Delete pet               |
| GET    | /api/admin/adoptions            | All adoption requests    |
| PUT    | /api/admin/adoptions/:id/status | Approve/reject request   |
| GET    | /api/admin/stats                | Dashboard statistics     |

---

## 🗄️ Database Schema

**Users**
```sql
id, name, email, password (hashed), role (user/admin), created_at
```

**Pets**
```sql
id, name, breed, species, age, gender, size, description, health,
vaccinated, neutered, microchipped, location, image_url, adoption_fee,
available, created_at
```

**Adoption Requests**
```sql
id, user_id, pet_id, address, phone, experience, reason,
has_yard, other_pets, status (pending/approved/rejected), created_at
```

---

## ✨ Features Summary

### Frontend
- 🏠 **Home Page** – Hero banner, featured pets, 3-step process, testimonials
- 🔍 **Browse Pets** – Grid gallery, filter sidebar (species/gender/size), search bar
- 🐾 **Pet Details** – Full profile, health badges, adoption fee, request form modal
- 🔐 **Auth Pages** – Login/Signup with validation, Google login placeholder
- 👤 **User Dashboard** – Adoption request history with status badges
- ⚙️ **Admin Dashboard** – Pet CRUD, image upload, approve/reject requests, stats

### Backend
- 🔒 JWT Authentication with role-based access control
- 📸 File upload with Multer (image preview & storage)
- 💾 SQLite database (no setup required!)
- 🌱 Auto-seed: 12 sample pets + admin account
- ✅ Input validation & error handling

### UI/UX
- 📱 Fully mobile responsive
- 🍞 Toast notifications (success/error/info)
- ⏳ Loading spinners
- 📭 Empty states
- 🎨 Hover animations & transitions
- 🖼️ Image upload preview

---

## 🛠️ Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript   |
| Backend  | Node.js, Express.js               |
| Database | SQLite (via better-sqlite3)       |
| Auth     | JWT (jsonwebtoken) + bcryptjs     |
| Uploads  | Multer                            |
| Fonts    | Google Fonts (Nunito + Playfair)  |
| Images   | Unsplash (placeholder photos)     |

---

## 📝 License

MIT — Free to use for educational purposes.

---

*Made with ❤️ for animals everywhere — Adoptable Pals Online © 2024*
