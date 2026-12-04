// ============================================
// config/swagger.js — Swagger / OpenAPI Configuration
// ============================================
// PURPOSE: Defines the API documentation structure.
//          Swagger scans JSDoc comments in route files
//          and generates interactive docs at /api-docs.
//
// HOW IT WORKS:
//   1. swaggerJsdoc reads @openapi comments from route files
//   2. It generates an OpenAPI 3.0 spec object
//   3. swagger-ui-express serves a beautiful interactive UI
//
// VISIT: http://localhost:5000/api-docs
// ============================================

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TaskFlow API',
      version: '1.0.0',
      description: `
**TaskFlow** — A production-grade Task Manager REST API built with Express.js.

### Features
- Full CRUD operations for tasks
- Priority levels (low, medium, high)
- Due dates with overdue tracking
- Filtering by status, priority, and search
- Task statistics dashboard
- Bulk delete completed tasks
- Rate limiting (100 requests/15 min)

### Response Format
All endpoints return JSON in this shape:
\`\`\`json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
\`\`\`
      `,
      contact: {
        name: 'TaskFlow Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Health', description: 'Server health check' },
      { name: 'Tasks', description: 'Task CRUD operations' },
      { name: 'Statistics', description: 'Task analytics and stats' },
    ],
    components: {
      schemas: {
        Task: {
          type: 'object',
          properties: {
            id:          { type: 'integer', example: 1, description: 'Auto-generated task ID' },
            title:       { type: 'string', example: 'Build REST API', description: 'Task title (max 200 chars)' },
            description: { type: 'string', example: 'Create Express routes with full CRUD', description: 'Task description (max 1000 chars)' },
            priority:    { type: 'string', enum: ['low', 'medium', 'high'], example: 'medium', description: 'Task priority level' },
            status:      { type: 'string', enum: ['pending', 'in_progress', 'completed'], example: 'pending', description: 'Task status (To Do, In Progress, Done)' },
            tags:        { type: 'array', items: { type: 'string', enum: ['work', 'personal', 'bug', 'feature', 'epic'] }, example: ['work', 'feature'], description: 'Category labels' },
            due_date:    { type: 'string', nullable: true, example: '2026-12-31', description: 'Due date in YYYY-MM-DD format' },
            created_at:  { type: 'string', format: 'date-time', description: 'ISO 8601 creation timestamp' },
            updated_at:  { type: 'string', format: 'date-time', description: 'ISO 8601 last update timestamp' },
          },
        },
        CreateTask: {
          type: 'object',
          required: ['title'],
          properties: {
            title:       { type: 'string', example: 'Learn Swagger', description: 'Task title (required, max 200 chars)' },
            description: { type: 'string', example: 'Add API documentation with Swagger UI', description: 'Optional description (max 1000 chars)' },
            priority:    { type: 'string', enum: ['low', 'medium', 'high'], example: 'high', description: 'Priority (defaults to medium)' },
            tags:        { type: 'array', items: { type: 'string', enum: ['work', 'personal', 'bug', 'feature', 'epic'] }, example: ['work', 'bug'], description: 'Optional category labels' },
            due_date:    { type: 'string', nullable: true, example: '2026-12-31', description: 'Optional due date (YYYY-MM-DD)' },
          },
        },
        UpdateTask: {
          type: 'object',
          properties: {
            title:       { type: 'string', example: 'Updated title', description: 'New title (max 200 chars)' },
            description: { type: 'string', example: 'Updated description', description: 'New description' },
            priority:    { type: 'string', enum: ['low', 'medium', 'high'], example: 'low' },
            status:      { type: 'string', enum: ['pending', 'in_progress', 'completed'], example: 'completed' },
            tags:        { type: 'array', items: { type: 'string', enum: ['work', 'personal', 'bug', 'feature', 'epic'] }, example: ['work', 'epic'] },
            due_date:    { type: 'string', nullable: true, example: '2026-12-31' },
          },
        },
        Stats: {
          type: 'object',
          properties: {
            total:          { type: 'integer', example: 10 },
            completed:      { type: 'integer', example: 4 },
            inProgress:     { type: 'integer', example: 2 },
            pending:        { type: 'integer', example: 4 },
            highPriority:   { type: 'integer', example: 2, description: 'Active high-priority tasks' },
            completionRate: { type: 'integer', example: 40, description: 'Percentage of completed tasks' },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data:    { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Task with ID 99 not found' },
          },
        },
      },
    },
  },
  // Scan these files for @openapi JSDoc comments
  apis: ['./routes/*.js', './server.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
