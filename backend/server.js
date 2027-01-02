const dotenv = require('dotenv');
const path = require('path');

// Load environment variables BEFORE reading process.env.TZ
dotenv.config({ path: path.join(__dirname, '.env') });
process.env.TZ = process.env.TZ || 'Asia/Kolkata';

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

// Connect Database
const connectDB = require('./src/config/db');
connectDB();

const app = express();

// Middleware (Supports local dev + comma-separated production origins from CLIENT_ORIGIN)
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
];

const PROJECT_VERCEL_RE = /^https:\/\/admin-repo-employee(-[a-z0-9-]+)?\.vercel\.app$/i;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || PROJECT_VERCEL_RE.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'WorkSync Enterprise HRMS Backend API',
    version: '1.0.0',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected / pending',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    port: process.env.PORT || 5000,
  });
});

// Database connection readiness check (prevents 10s buffering timeout freeze)
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database service temporarily unavailable. Please try again shortly.',
      dbState: mongoose.connection.readyState === 0 ? 'disconnected' : 'connecting',
    });
  }
  next();
});

// Mount Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/branches', require('./src/routes/branchRoutes'));
app.use('/api/employees', require('./src/routes/employeeRoutes'));
app.use('/api/attendance', require('./src/routes/attendanceRoutes'));
app.use('/api/leaves', require('./src/routes/leaveRoutes'));
app.use('/api/loans', require('./src/routes/loanRoutes'));
app.use('/api/payroll', require('./src/routes/payrollRoutes'));
app.use('/api/tasks', require('./src/routes/taskRoutes'));
app.use('/api/teams', require('./src/routes/teamRoutes'));
app.use('/api/departments', require('./src/routes/departmentRoutes'));
app.use('/api/holidays', require('./src/routes/holidayRoutes'));

// Error Middleware
const { notFound, errorHandler } = require('./src/middleware/errorMiddleware');
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 WorkSync HRMS Backend running on port ${PORT}`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🌿 Node Env: ${process.env.NODE_ENV || 'development'}`);
  console.log(`====================================================`);
});

// Handle unhandled promise rejections & uncaught exceptions cleanly
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Rejection]: ${err?.message || err}`);
});
process.on('uncaughtException', (err) => {
  console.error(`[Uncaught Exception]: ${err?.message || err}`);
});

const shutdown = (signal) => {
  console.log(`[${signal}] Closing HTTP server & MongoDB connection...`);
  server.close(() => {
    mongoose.connection.close(false).finally(() => process.exit(0));
  });
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

