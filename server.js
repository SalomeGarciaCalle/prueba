const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

// Pool de conexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ====================================
// RUTAS DE AUTENTICACIÓN
// ====================================

// Login para administradores
app.post('/api/login/admin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND role = "admin"',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    req.session.userId = user.id;
    req.session.role = user.role;

    res.json({
      message: 'Login admin exitoso',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Login para usuarios normales
app.post('/api/login/user', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND role = "user"',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    req.session.userId = user.id;
    req.session.role = user.role;

    res.json({
      message: 'Login exitoso',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Registro de usuarios (con rol por defecto "user")
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    res.status(201).json({ message: 'Usuario registrado exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// Logout
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Sesión cerrada' });
});

// Verificar sesión
app.get('/api/me', (req, res) => {
  if (req.session.userId) {
    res.json({ userId: req.session.userId, role: req.session.role });
  } else {
    res.status(401).json({ error: 'No autenticado' });
  }
});

// ====================================
// RUTAS DE LIBROS Y CALIFICACIONES
// ====================================

// Obtener libros destacados
app.get('/api/featured-books', async (req, res) => {
  try {
    const response = await fetch(
      'https://www.googleapis.com/books/v1/volumes?q=subject:fiction&orderBy=relevance&maxResults=6'
    );
    const data = await response.json();
    res.json(data.items || []);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener libros' });
  }
});

// Buscar libros
app.get('/api/search-books', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: 'Query requerida' });
    }

    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12`
    );
    const data = await response.json();
    res.json(data.items || []);
  } catch (error) {
    res.status(500).json({ error: 'Error al buscar libros' });
  }
});

// Calificar un libro
app.post('/api/rate-book', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Debes iniciar sesión' });
    }

    const { bookId, rating, review } = req.body;

    if (!bookId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    await pool.execute(
      `INSERT INTO ratings (user_id, book_id, rating, review) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE rating = ?, review = ?, updated_at = CURRENT_TIMESTAMP`,
      [req.session.userId, bookId, rating, review, rating, review]
    );

    res.json({ message: 'Calificación guardada' });
  } catch (error) {
    res.status(500).json({ error: 'Error al calificar' });
  }
});

// Obtener calificaciones de un libro
app.get('/api/book-ratings/:bookId', async (req, res) => {
  try {
    const { bookId } = req.params;

    const [ratings] = await pool.execute(
      `SELECT r.*, u.name as user_name 
       FROM ratings r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.book_id = ? 
       ORDER BY r.created_at DESC`,
      [bookId]
    );

    res.json(ratings);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener calificaciones' });
  }
});

// ====================================
// RUTAS DE ADMINISTRADOR
// ====================================

const requireAdmin = (req, res, next) => {
  if (req.session.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Acceso denegado' });
  }
};

// Obtener todas las calificaciones
app.get('/api/admin/ratings', requireAdmin, async (req, res) => {
  try {
    const [ratings] = await pool.execute(
      `SELECT r.*, u.name as user_name, u.email as user_email 
       FROM ratings r 
       JOIN users u ON r.user_id = u.id 
       ORDER BY r.created_at DESC`
    );

    res.json(ratings);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener calificaciones' });
  }
});

// Eliminar calificación
app.delete('/api/admin/ratings/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute('DELETE FROM ratings WHERE id = ?', [id]);

    res.json({ message: 'Calificación eliminada' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

// Iniciar servidor
app.listen(process.env.PORT, () => {
  console.log(`✅ Backend corriendo en http://localhost:${process.env.PORT}`);
});