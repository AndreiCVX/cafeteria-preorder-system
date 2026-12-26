require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const refreshUser = require('./middleware/refreshUser');
const csrf = require('./middleware/csrf');

const app = express();

const isProduction = process.env.NODE_ENV === 'production';

// No secret is written in the source. In production the host must provide one.
let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  if (isProduction) throw new Error('SESSION_SECRET is not set. Add it to the host\'s environment settings.');
  console.warn('WARNING: SESSION_SECRET is not set, so sessions reset on every restart. Copy .env.example to .env first.');
  sessionSecret = crypto.randomBytes(32).toString('hex');
}

// Sessions live in MySQL so users stay logged in across restarts and deploys.
// Tests (NODE_ENV=test) use the default memory store, so they need no extra table.
function buildSessionStore() {
  if (process.env.NODE_ENV === 'test') return undefined;
  const MySQLStore = require('express-mysql-session')(session);
  // Reuse the app's own pool (config/db.js) so the store gets the same TLS and connection settings
  return new MySQLStore({}, require('./config/db'));
}

// Behind the host's HTTPS proxy, trust it so secure cookies work
if (isProduction) app.set('trust proxy', 1);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Used by the automated tests and uptime checks; needs no session or database
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Safe defaults, so the error page can still render if the session store itself fails
app.use((req, res, next) => {
  res.locals.currentUser = null;
  res.locals.flash = null;
  res.locals.cartCount = 0;
  res.locals.errors = [];
  res.locals.old = {};
  res.locals.csrfToken = '';
  res.locals.path = req.originalUrl.split('?')[0];
  next();
});

app.use(
  session({
    store: buildSessionStore(),
    name: 'sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 1000 * 60 * 60 * 2 } // 2 hours
  })
);

// Re-check the user's account on every request (deactivation and role changes apply at once)
app.use(refreshUser);

// Values available in every view
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.cartCount = Object.values(req.session.cart || {}).reduce((a, b) => a + b, 0);
  res.locals.errors = [];
  res.locals.old = {};

  // Helpers used by the views
  res.locals.path = req.originalUrl.split('?')[0];
  res.locals.openHour = parseInt(process.env.OPEN_HOUR || '7', 10);
  res.locals.closeHour = parseInt(process.env.CLOSE_HOUR || '17', 10);
  res.locals.peso = (n) => '\u20B1' + Number(n).toFixed(2);
  res.locals.hourLabel = (h) => `${((Number(h) + 11) % 12) + 1}:00 ${Number(h) >= 12 ? 'pm' : 'am'}`;
  res.locals.pickupTime = (s) => {
    const hh = parseInt(s.slice(11, 13), 10);
    return `${((hh + 11) % 12) + 1}:${s.slice(14, 16)} ${hh >= 12 ? 'pm' : 'am'}`;
  };
  res.locals.pickupDay = (s) => {
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const d = s.slice(0, 10);
    const now = new Date();
    if (d === iso(now)) return 'Today';
    if (d === iso(new Date(now.getTime() + 864e5))) return 'Tomorrow';
    return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  next();
});

// Every POST must carry the session's CSRF token (runs after the view helpers so the 403 page can render)
app.use(csrf);

app.use('/', authRoutes);
app.use('/', menuRoutes);
app.use('/', orderRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('error', { code: 404, message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { code: 500, message: 'Something went wrong on our side.' });
});

module.exports = app;
