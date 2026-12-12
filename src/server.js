const express = require('express');
const session = require('express-session');
const path = require('path');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const quoteRoutes = require('./routes/quoteRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { isAuthenticated } = require('./middlewares/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares globales
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'burgos_gutierrez_secret_key_upao_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 8 // 8 horas
  }
}));

// Hacer disponible el usuario en todas las vistas EJS
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// Rutas Web y API
app.get('/', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/reports');
  }
  res.redirect('/auth/login');
});

app.get('/dashboard', isAuthenticated, (req, res) => res.redirect('/reports'));

app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);

app.use('/inventory', inventoryRoutes);
app.use('/api/inventory', inventoryRoutes);

app.use('/quotes', quoteRoutes);
app.use('/api/quotes', quoteRoutes);

app.use('/reports', reportRoutes);
app.use('/api/reports', reportRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Servidor Burgos & Gutiérrez S.A.C. corriendo en http://localhost:${PORT}`);
});
