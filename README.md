# 🅿 Parking Point — Node.js + Express.js

A **complete PHP → Node.js migration** of the Parking Lot Management System.

---

## 📁 Project Structure

```
parking-management/
├── app.js                          # Express entry point (replaces all PHP bootstrapping)
├── package.json
├── .env                            # Environment variables (copy from .env.example)
├── .env.example
│
├── config/
│   └── db.js                       # MySQL2 connection pool (replaces mysqli_connect)
│
├── controllers/
│   ├── authController.js           # login.php, signup.php, logout.php, admin/login.php
│   ├── agentController.js          # agent/index.php, save.php, update.php, record.php, etc.
│   ├── adminController.js          # admin/index.php (expanded dashboard)
│   └── frontendController.js       # index.php, article.php, terms.php, privacy.php
│
├── middleware/
│   └── auth.js                     # Session guards (replaces isset($_SESSION) checks)
│
├── models/
│   ├── User.js                     # users table queries
│   ├── Admin.js                    # admin table queries
│   └── Vehicle.js                  # vehicle_info + update_info table queries
│
├── routes/
│   ├── auth.js                     # /login, /signup, /logout, /admin/login
│   ├── agent.js                    # /agent/*
│   ├── admin.js                    # /admin/*
│   └── frontend.js                 # /, /article, /terms, /privacy
│
├── views/                          # EJS templates (replaces PHP inline HTML)
│   ├── auth/
│   │   ├── login.ejs               # ← login.php
│   │   └── signup.ejs              # ← signup.php
│   ├── admin/
│   │   ├── login.ejs               # ← admin/login.php
│   │   ├── dashboard.ejs           # ← admin/index.php (expanded)
│   │   ├── users.ejs               # new: user management
│   │   └── vehicles.ejs            # new: vehicle reports
│   ├── agent/
│   │   ├── dashboard.ejs           # ← agent/index.php
│   │   ├── update.ejs              # ← agent/update.php
│   │   ├── records.ejs             # ← agent/record.php
│   │   └── make-admin.ejs          # ← agent/admin.php
│   └── frontend/
│       ├── index.ejs               # ← index.php
│       ├── article.ejs             # ← article.php
│       ├── terms.ejs               # ← terms.php
│       ├── privacy.ejs             # ← privacy.php
│       └── forgot-password.ejs    # ← forget-password.php
│
├── public/                         # Static assets served at URL root
│   ├── css/                        # All original CSS files
│   ├── js/                         # All original JS files (jQuery, Swiper, etc.)
│   ├── images/                     # All original images
│   ├── webfonts/                   # FontAwesome webfonts
│   └── agent/
│       ├── css/style.css           # Agent dashboard styles
│       ├── admin.css               # Make-admin page styles
│       └── images/                 # Agent-specific images (car.png, background)
│
└── database/
    └── parking_project.sql         # Improved schema with proper PKs and indexes
```

---

## 🔄 PHP → Node.js File Mapping

| PHP File | Express Equivalent |
|---|---|
| `login.php` | `GET/POST /login` → `authController.getLogin / postLogin` |
| `signup.php` | `GET/POST /signup` → `authController.getSignup / postSignup` |
| `logout.php` | `GET /logout` → `authController.logout` |
| `admin/login.php` | `GET/POST /admin/login` → `authController.getAdminLogin / postAdminLogin` |
| `admin/index.php` | `GET /admin/dashboard` → `adminController.getDashboard` |
| `agent/index.php` | `GET /agent/dashboard` → `agentController.getDashboard` |
| `agent/save.php` | `POST /agent/vehicles` → `agentController.postRegisterVehicle` |
| `agent/update.php` | `GET /agent/vehicles/:token/exit` → `agentController.getUpdateExit` |
| `agent/updatesave.php` | `POST /agent/vehicles/:token/exit` → `agentController.postUpdateExit` |
| `agent/delete-inline.php` | `GET /agent/vehicles/:token/delete` → `agentController.deleteVehicle` |
| `agent/record.php` | `GET /agent/records` → `agentController.getRecords` |
| `agent/delete-update.php` | `GET /agent/records/delete` → `agentController.deleteRecord` |
| `agent/admin.php` | `GET /agent/make-admin` → `agentController.getMakeAdmin` |
| `agent/registration.php` | `POST /agent/make-admin` → `agentController.postMakeAdmin` |
| `agent/logout.php` | `GET /logout` → `authController.logout` (shared) |
| `index.php` | `GET /` → `frontendController.getIndex` |
| `article.php` | `GET /article` → `frontendController.getArticle` |
| `terms.php` | `GET /terms` → `frontendController.getTerms` |
| `privacy.php` | `GET /privacy` → `frontendController.getPrivacy` |
| `forget-password.php` | `GET /forgot-password` → `frontendController.getForgotPassword` |

---

## 🗄️ Database Schema

### Tables

| Table | Purpose |
|---|---|
| `admin` | Super-admin accounts (login via email + bcrypt hash) |
| `users` | All users — `user_type 0` = public user, `user_type 1` = agent |
| `vehicle_info` | Currently parked vehicles (active sessions) |
| `update_info` | Completed sessions (entry + exit recorded) |

### Relationships
- `admin` and `users` are **separate** tables — admins are not in `users`
- `vehicle_info` records move to `update_info` when an agent logs the exit date
- `Token_number` is the natural key linking `vehicle_info` → `update_info`

### ER Diagram
```
admin         users
─────         ─────
id (PK)       id (PK)
email         username (UQ)
password      email    (UQ)
created_at    password
updated_at    user_type  (0=user, 1=agent)
              created_at
              updated_at

vehicle_info (active parking)
─────────────────────────────
id (PK)
Token_number (UQ)  ──────────────┐
Owner_name                       │
Vehicle_name                     │ same token links
Vehicle_number                   │ active → completed
Entry_date                       │
                                 │
update_info (completed sessions) │
────────────────────────────────-┘
id (PK)
Token_number  ◄──────────────────┘
Owner_name
Vehicle_name
Vehicle_number
Entry_date
Exit_date
```

---

## 🚀 Setup & Run

### Prerequisites
- **Node.js** ≥ 18.0.0
- **MySQL** 8.0+ or **MariaDB** 10.4+
- **npm** ≥ 8

### 1. Install dependencies
```bash
cd parking-management
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and set your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=parking_project
SESSION_SECRET=change_this_to_a_long_random_string
```

### 3. Import the database
```bash
mysql -u root -p < database/parking_project.sql
```
Or via phpMyAdmin: import `database/parking_project.sql`.

### 4. Start the server
```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

### 5. Open in browser
```
http://localhost:3000
```

---

## 🔐 Default Credentials

| Role | Username / Email | Password |
|---|---|---|
| Admin | `abhisheksinghsci123@gmail.com` | *(same as original PHP project)* |
| Agent | `Abhi1234` | *(same as original PHP project)* |
| User | `Abhi123` | *(same as original PHP project)* |

> ⚠️ **Change all passwords immediately after first login in any real deployment.**

---

## 🏗️ Architecture Decisions

| PHP Approach | Node.js Approach | Reason |
|---|---|---|
| `mysqli_connect()` in each file | `config/db.js` pool, imported once | DRY, connection pooling |
| `$_SESSION["username"]` | `req.session.username` | Same concept, express-session |
| `password_verify()` | `bcrypt.compare()` | 100% compatible — same bcrypt format |
| `password_hash()` | `bcrypt.hash()` | Produces PHP-compatible hashes |
| Raw SQL in PHP files | Model methods with prepared statements | SQL injection prevention, separation of concerns |
| `header("Location: ...")` | `res.redirect(...)` | Direct equivalent |
| `echo $error` in PHP | `<%= error %>` in EJS | Direct equivalent |
| `require './header.php'` | EJS layout conventions | Partial templates |
| One file = one route | Router → Controller → Model | MVC separation |

---

## 🛡️ Security Improvements Over PHP Original

| Issue in PHP | Fix in Node.js |
|---|---|
| Raw string interpolation in SQL (`"... WHERE Token = '{$token}'"`) | Parameterised queries everywhere via mysql2 `?` placeholders |
| Plaintext passwords in `admin` (registration.php) | bcrypt hashing with 10 salt rounds |
| No session regeneration on login | `req.session.regenerate()` pattern available |
| Missing CSRF protection | Add `csurf` package for form submissions in production |
| `die()` on DB error exposes stack | Structured error handler, nothing leaked to client |
| `echo $_SESSION['user_type']` debug output in production | Removed completely |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---|---|---|
| `express` | ^4.19 | Web framework |
| `ejs` | ^3.1 | Template engine (replaces PHP inline HTML) |
| `mysql2` | ^3.9 | MySQL driver with Promise support |
| `express-session` | ^1.18 | Session management (replaces `$_SESSION`) |
| `connect-flash` | ^0.1 | Flash messages across redirects |
| `bcryptjs` | ^2.4 | Password hashing (compatible with PHP's `password_hash`) |
| `dotenv` | ^16.4 | Environment variable loading |
| `method-override` | ^3.0 | PUT/DELETE from HTML forms |
| `nodemon` *(dev)* | ^3.1 | Auto-restart during development |
