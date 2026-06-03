'use strict';

/**
 * app.js — Main Express application
 *
 * PHP equivalent: there was no single entry point in the PHP project.
 * Every .php file was its own entry point hit directly by the web server.
 * Express centralises everything here:
 *   - middleware stack (session, flash, body parsing, static files)
 *   - view engine (EJS replaces PHP's inline HTML)
 *   - route mounting (one router per module)
 *   - 404 / error handlers
 */

require('dotenv').config();

const express        = require('express');
const session        = require('express-session');
const flash          = require('connect-flash');
const methodOverride = require('method-override');
const path           = require('path');

// Route modules
const authRoutes     = require('./routes/auth');
const agentRoutes    = require('./routes/agent');
const adminRoutes    = require('./routes/admin');
const frontendRoutes = require('./routes/frontend');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────
// 1. VIEW ENGINE — EJS
//    PHP rendered HTML inline; Express uses a template engine.
//    EJS syntax is deliberately close to PHP: <%= %> ≈ <?= ?>
// ─────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─────────────────────────────────────────────────────────────
// 2. STATIC FILES
//    PHP served files from the webroot directly.
//    Express maps /public → URL root so existing HTML asset
//    references (css/, js/, images/, webfonts/) all resolve.
// ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─────────────────────────────────────────────────────────────
// 3. BODY PARSING
//    Replaces $_POST in PHP.
//    urlencoded handles standard HTML form submissions.
//    json handles fetch/axios API requests.
// ─────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ─────────────────────────────────────────────────────────────
// 4. METHOD OVERRIDE
//    Allows HTML forms to send PUT/DELETE via ?_method=DELETE.
//    Not strictly required by the original project (it only
//    used GET/POST) but needed for future REST improvements.
// ─────────────────────────────────────────────────────────────
app.use(methodOverride('_method'));

// ─────────────────────────────────────────────────────────────
// 5. SESSION
//    Replaces PHP's session_start() + $_SESSION[].
//    express-session stores the session server-side and sends
//    a signed cookie to the browser — same trust model as PHP.
//
//    PHP original:
//      session_start();
//      $_SESSION["username"] = $username;
//      $_SESSION["user_type"] = $user_type;
//
//    Node.js equivalent (set in authController):
//      req.session.username  = username;
//      req.session.user_type = user_type;
// ─────────────────────────────────────────────────────────────
app.use(session({
  secret:            process.env.SESSION_SECRET || 'parking_point_secret_change_in_production',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    secure:   process.env.NODE_ENV === 'production', // HTTPS-only in prod
    httpOnly: true,                                  // JS cannot read cookie
    maxAge:   parseInt(process.env.SESSION_MAX_AGE, 10) || 24 * 60 * 60 * 1000, // 24h
  },
}));

// ─────────────────────────────────────────────────────────────
// 6. FLASH MESSAGES
//    connect-flash stores one-time messages in the session.
//    Used to show success/error after redirects — the same
//    pattern PHP achieved by passing query strings or storing
//    messages in $_SESSION manually.
//
//    Usage in controllers:
//      req.flash('error', 'Invalid password.');
//    Usage in EJS:
//      <%= error %>  (already passed by controller via res.render)
// ─────────────────────────────────────────────────────────────
app.use(flash());

// ─────────────────────────────────────────────────────────────
// 7. GLOBAL TEMPLATE LOCALS
//    Make session data available to every EJS view automatically,
//    so controllers don't have to pass it explicitly every time.
//    Mirrors PHP's global $_SESSION access inside any .php file.
// ─────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.session      = req.session;
  res.locals.currentUser  = req.session.username  || null;
  res.locals.userType     = req.session.user_type ?? null;
  res.locals.flashError   = req.flash('error');
  res.locals.flashSuccess = req.flash('success');
  next();
});

// ─────────────────────────────────────────────────────────────
// 8. ROUTES
//    PHP routed by file path (login.php, agent/index.php, etc.).
//    Express routes are mounted at URL prefixes.
//
//    PHP path          → Express mount
//    ─────────────────────────────────
//    /login.php        → authRoutes    (GET/POST /login)
//    /signup.php       → authRoutes    (GET/POST /signup)
//    /logout.php       → authRoutes    (GET /logout)
//    /admin/login.php  → authRoutes    (GET/POST /admin/login)
//    /admin/index.php  → adminRoutes   (GET /admin/dashboard)
//    /agent/index.php  → agentRoutes   (GET /agent/dashboard)
//    /agent/save.php   → agentRoutes   (POST /agent/vehicles)
//    /index.php        → frontendRoutes(GET /)
//    /article.php      → frontendRoutes(GET /article)
//    /terms.php        → frontendRoutes(GET /terms)
//    /privacy.php      → frontendRoutes(GET /privacy)
// ─────────────────────────────────────────────────────────────
app.use('/',       authRoutes);       // /login, /signup, /logout, /admin/login, /admin/logout
app.use('/agent',  agentRoutes);      // /agent/dashboard, /agent/vehicles, /agent/records, etc.
app.use('/admin',  adminRoutes);      // /admin/dashboard, /admin/users, /admin/vehicles
app.use('/',       frontendRoutes);   // /, /article, /terms, /privacy, /forgot-password

// ─────────────────────────────────────────────────────────────
// 9. 404 HANDLER
//    PHP returned a raw Apache/Nginx 404 for missing .php files.
//    Express requires an explicit catch-all.
// ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8"/>
      <title>404 – Page Not Found</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-50 min-h-screen flex items-center justify-center">
      <div class="text-center">
        <h1 class="text-6xl font-bold text-cyan-500 mb-4">404</h1>
        <p class="text-gray-600 text-xl mb-6">Page not found</p>
        <a href="/" class="px-6 py-3 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600">Go Home</a>
      </div>
    </body>
    </html>
  `);
});

// ─────────────────────────────────────────────────────────────
// 10. GLOBAL ERROR HANDLER
//     PHP showed raw error messages (dangerous in production).
//     Express lets us control what the user sees.
// ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {  // eslint-disable-line no-unused-vars
  console.error('Unhandled error:', err.stack || err.message);
  const isDev = process.env.NODE_ENV !== 'production';
  res.status(500).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8"/>
      <title>500 – Server Error</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-50 min-h-screen flex items-center justify-center">
      <div class="text-center max-w-lg">
        <h1 class="text-6xl font-bold text-red-500 mb-4">500</h1>
        <p class="text-gray-600 text-xl mb-4">Something went wrong on our end.</p>
        ${isDev ? `<pre class="text-left bg-gray-100 p-4 rounded text-xs overflow-auto">${err.stack}</pre>` : ''}
        <a href="/" class="mt-6 inline-block px-6 py-3 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600">Go Home</a>
      </div>
    </body>
    </html>
  `);
});

// ─────────────────────────────────────────────────────────────
// 11. START SERVER
// ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  Parking Point running on http://localhost:${PORT}`);
  console.log(`   ENV:  ${process.env.NODE_ENV || 'development'}`);
  console.log(`   DB:   ${process.env.DB_NAME  || 'parking_project'} @ ${process.env.DB_HOST || 'localhost'}\n`);
});

module.exports = app; // exported for testing
