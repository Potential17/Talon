// ============================================
// server.js — Main Entry Point (Production-Hardened)
// ============================================
// FEATURES:
//   ✅ express.json() body size limit (10kb) — prevents DoS
//   ✅ CORS restricted to localhost origins
//   ✅ 404 catch-all for undefined routes (JSON response)
//   ✅ Global error handler (JSON, never HTML)
//   ✅ Request logging middleware
//   ✅ Rate limiting (100 req/15min global, 30 req/15min writes)
//   ✅ Swagger API docs at /api-docs
// ============================================

// ---- Step 1: Load environment variables ----
const dotenv = require('dotenv');
dotenv.config();

// ---- Step 2: Import required packages ----
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { globalLimiter } = require('./config/rateLimiter');

// ---- Step 3: Import route files ----
const taskRoutes = require('./routes/taskRoutes');

// ---- Step 4: Create the Express app ----
const app = express();

// ---- Step 5: Middleware ----

// CORS — allow localhost in dev and Vercel deployment origins
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const isLocalhost = /^http:\/\/localhost:\d+$/.test(origin);
    const isVercel = /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(origin);
    const isConfigured = process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL;
    callback(null, isLocalhost || isVercel || Boolean(isConfigured));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

// JSON body parser with size limit (prevents OOM DoS attacks)
app.use(express.json({ limit: '10kb' }));

// Global rate limiter — 100 requests per 15 minutes per IP
app.use(globalLimiter);

// Simple request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ---- Step 6: Swagger API Documentation ----
// Serves interactive docs at http://localhost:5000/api-docs
/**
 * @openapi
 * /:
 *   get:
 *     summary: Health check
 *     description: Returns server status to verify the API is running.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Server is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "🚀 Task Manager API is running!"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
const swaggerSetup = swaggerUi.setup(swaggerSpec, {
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { font-size: 2em; }
  `,
  customSiteTitle: 'TaskFlow API Docs',
});

app.use('/api-docs', swaggerUi.serve, swaggerSetup);
app.use('/api/docs', swaggerUi.serve, swaggerSetup);

// ---- Step 7: Health-check route ----
const healthHandler = (req, res) => {
  res.json({
    success: true,
    message: '🚀 Task Manager API is running!',
    timestamp: new Date().toISOString(),
    docs: '/api/docs',
  });
};

app.get('/', healthHandler);
app.get('/api/health', healthHandler);

// ---- Step 8: API Routes ----
app.use('/api/tasks', taskRoutes);

// ---- Step 9: 404 catch-all ----
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ---- Step 10: Global error handler ----
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

// ---- Step 11: Start the server (standalone / local) & export for Vercel ----
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n✅ Server is running on http://localhost:${PORT}`);
    console.log(`📋 Health check:  http://localhost:${PORT}/api/health`);
    console.log(`📝 Task API:      http://localhost:${PORT}/api/tasks`);
    console.log(`📖 Swagger Docs:  http://localhost:${PORT}/api/docs\n`);
  });
}

module.exports = app;
