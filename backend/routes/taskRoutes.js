// ============================================
// routes/taskRoutes.js — Task API Routes (with Swagger + Rate Limiting)
// ============================================
// ROUTE TABLE:
//   METHOD   URL                      CONTROLLER         DESCRIPTION
//   GET      /api/tasks               getTasks           Get all tasks (with filters)
//   GET      /api/tasks/stats         getTaskStats       Get task statistics
//   GET      /api/tasks/:id           getTaskById        Get one task
//   POST     /api/tasks               createTask         Create a task
//   PUT      /api/tasks/:id           updateTask         Update a task
//   DELETE   /api/tasks/completed     deleteCompleted    Delete all completed
//   DELETE   /api/tasks/:id           deleteTask         Delete one task
// ============================================

const express = require('express');
const router = express.Router();
const { writeLimiter } = require('../config/rateLimiter');

const {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteCompleted,
} = require('../controllers/taskController');

// ============================================
// SWAGGER DOCS — @openapi JSDoc comments
// ============================================

/**
 * @openapi
 * /api/tasks/stats:
 *   get:
 *     summary: Get task statistics
 *     description: Returns counts of total, pending, completed, high-priority tasks and the completion rate percentage.
 *     tags: [Statistics]
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Stats'
 */
router.get('/stats', getTaskStats);

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     summary: Get all tasks
 *     description: Returns all tasks. Supports filtering by status, priority, and searching by title.
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, completed]
 *         description: Filter tasks by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Filter tasks by priority
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *           enum: [work, personal, bug, feature, epic]
 *         description: Filter tasks by category tag
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search tasks by title (case-insensitive)
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Task'
 *       400:
 *         description: Invalid filter value
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', getTasks);

/**
 * @openapi
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     description: Returns a single task identified by its numeric ID.
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: The task ID
 *     responses:
 *       200:
 *         description: Task found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Invalid task ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Task not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', getTaskById);

/**
 * @openapi
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     description: Creates a new task with the given title, description, priority, and due date. Title is required. New tasks start with status "pending".
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTask'
 *     responses:
 *       201:
 *         description: Task created successfully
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
 *                   example: Task created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Validation error (missing title, invalid priority, etc.)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Rate limit exceeded
 */
router.post('/', writeLimiter, createTask);

/**
 * @openapi
 * /api/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     description: Updates one or more fields of an existing task. At least one field must be provided in the request body.
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: The task ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTask'
 *     responses:
 *       200:
 *         description: Task updated successfully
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
 *                   example: Task updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Validation error or empty body
 *       404:
 *         description: Task not found
 *       429:
 *         description: Rate limit exceeded
 */
router.put('/:id', writeLimiter, updateTask);

/**
 * @openapi
 * /api/tasks/completed:
 *   delete:
 *     summary: Delete all completed tasks
 *     description: Removes all tasks with status "completed" in one operation. Returns the count of deleted tasks.
 *     tags: [Tasks]
 *     responses:
 *       200:
 *         description: Completed tasks deleted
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
 *                   example: 3 completed task(s) deleted
 *                 data:
 *                   type: object
 *                   properties:
 *                     deletedCount:
 *                       type: integer
 *                       example: 3
 *       404:
 *         description: No completed tasks to delete
 *       429:
 *         description: Rate limit exceeded
 */
router.delete('/completed', writeLimiter, deleteCompleted);

/**
 * @openapi
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     description: Permanently removes a task by its ID.
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: The task ID to delete
 *     responses:
 *       200:
 *         description: Task deleted successfully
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
 *                   example: Task deleted successfully
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Invalid task ID
 *       404:
 *         description: Task not found
 *       429:
 *         description: Rate limit exceeded
 */
router.delete('/:id', writeLimiter, deleteTask);

module.exports = router;
