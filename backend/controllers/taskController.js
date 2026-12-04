// ============================================
// controllers/taskController.js — Task Controller (Production-Hardened)
// ============================================
// AUDIT FIXES APPLIED:
//   ✅ parseInt NaN validation — returns 400 on non-numeric ID
//   ✅ Type checking — title must be a string
//   ✅ Empty PUT body rejected with 400
//   ✅ updated_at timestamp on every update
//   ✅ Title max length validation (200 chars)
//   ✅ Description max length validation (1000 chars)
//
// NEW FEATURES:
//   ✅ Tasks now have: title, description, priority, due_date, status
//   ✅ Priority levels: low, medium, high
//   ✅ Filtering by status and priority via query params
//   ✅ Search by title via ?search= query param
//   ✅ Task statistics endpoint data
// ============================================

// ---- Helper: Validate ID parameter ----
const parseId = (rawId) => {
  // Must be a string of digits only (no "3abc", no negatives, no floats)
  if (!/^\d+$/.test(rawId)) return null;
  const id = parseInt(rawId, 10);
  return id > 0 ? id : null;
};

// ---- In-Memory Data Store ----
let tasks = [
  {
    id: 1,
    title: 'Learn Node.js',
    description: 'Go through the official Node.js documentation and build a simple server',
    priority: 'high',
    status: 'pending',
    tags: ['personal', 'feature'],
    due_date: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Build REST API',
    description: 'Create Express routes with full CRUD operations',
    priority: 'medium',
    status: 'in_progress',
    tags: ['work', 'feature'],
    due_date: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 3,
    title: 'Setup Express.js',
    description: 'Initialize the project with Express, middleware, and folder structure',
    priority: 'low',
    status: 'completed',
    tags: ['work', 'epic'],
    due_date: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

let nextId = 4;

// Valid enum values
const VALID_STATUSES = ['pending', 'in_progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_TAGS = ['work', 'personal', 'bug', 'feature', 'epic'];

// ---- Helper: Validate and normalize tags array ----
const validateTags = (tags) => {
  if (!Array.isArray(tags)) {
    return { error: 'Tags must be an array of strings' };
  }
  const normalized = [];
  for (const tag of tags) {
    if (typeof tag !== 'string' || !VALID_TAGS.includes(tag.toLowerCase())) {
      return { error: `Invalid tag "${tag}". Must be one of: ${VALID_TAGS.join(', ')}` };
    }
    const lower = tag.toLowerCase();
    if (!normalized.includes(lower)) normalized.push(lower);
  }
  return { value: normalized };
};

// ============================================
// GET /api/tasks — Get All Tasks (with filtering & search)
// ============================================
// Query params:
//   ?status=pending     → filter by status
//   ?priority=high      → filter by priority
//   ?search=node        → search title (case-insensitive)
const getTasks = (req, res) => {
  let result = [...tasks];

  // Filter by status
  const { status, priority, tag, search } = req.query;

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }
    result = result.filter((t) => t.status === status);
  }

  // Filter by priority
  if (priority) {
    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: `Invalid priority filter. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
      });
    }
    result = result.filter((t) => t.priority === priority);
  }

  // Filter by tag
  if (tag) {
    const normalizedTag = String(tag).toLowerCase();
    if (!VALID_TAGS.includes(normalizedTag)) {
      return res.status(400).json({
        success: false,
        message: `Invalid tag filter. Must be one of: ${VALID_TAGS.join(', ')}`,
      });
    }
    result = result.filter((t) => Array.isArray(t.tags) && t.tags.includes(normalizedTag));
  }

  // Search by title
  if (search && typeof search === 'string' && search.trim()) {
    const query = search.trim().toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(query));
  }

  res.status(200).json({
    success: true,
    count: result.length,
    data: result,
  });
};

// ============================================
// GET /api/tasks/stats — Get Task Statistics
// ============================================
const getTaskStats = (req, res) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;

  res.status(200).json({
    success: true,
    data: {
      total,
      completed,
      inProgress,
      pending,
      highPriority,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    },
  });
};

// ============================================
// GET /api/tasks/:id — Get Single Task
// ============================================
const getTaskById = (req, res) => {
  const id = parseId(req.params.id);

  // Audit fix: return 400 for non-numeric IDs instead of NaN
  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID. Must be a positive integer.',
    });
  }

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  res.status(200).json({ success: true, data: task });
};

// ============================================
// POST /api/tasks — Create a New Task
// ============================================
const createTask = (req, res) => {
  const { title, description, priority, status, tags, due_date } = req.body;

  // --- Validation ---

  // Title: required, must be string, max 200 chars
  if (title === undefined || title === null) {
    return res.status(400).json({
      success: false,
      message: 'Task title is required',
    });
  }

  // Audit fix: type check (was crashing on non-string values)
  if (typeof title !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Task title must be a string',
    });
  }

  if (title.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Task title cannot be empty',
    });
  }

  if (title.trim().length > 200) {
    return res.status(400).json({
      success: false,
      message: 'Task title must be 200 characters or less',
    });
  }

  // Description: optional, must be string, max 1000 chars
  if (description !== undefined) {
    if (typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string',
      });
    }
    if (description.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Description must be 1000 characters or less',
      });
    }
  }

  // Priority: optional, must be valid enum
  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
    });
  }

  // Status: optional, must be valid enum (defaults to 'pending')
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  // Tags: optional, must be valid array of enum strings
  let validatedTags = [];
  if (tags !== undefined) {
    const tagCheck = validateTags(tags);
    if (tagCheck.error) {
      return res.status(400).json({ success: false, message: tagCheck.error });
    }
    validatedTags = tagCheck.value;
  }

  // Due date: optional, must be a valid date string
  if (due_date !== undefined && due_date !== null) {
    if (typeof due_date !== 'string' || isNaN(Date.parse(due_date))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid due date format. Use ISO 8601 (e.g., 2026-12-31)',
      });
    }
  }

  const now = new Date().toISOString();
  const newTask = {
    id: nextId++,
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: priority || 'medium',
    status: status || 'pending',
    tags: validatedTags,
    due_date: due_date || null,
    created_at: now,
    updated_at: now,
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: newTask,
  });
};

// ============================================
// PUT /api/tasks/:id — Update Task
// ============================================
const updateTask = (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID. Must be a positive integer.',
    });
  }

  const { title, description, priority, status, tags, due_date } = req.body;

  // Audit fix: reject empty body
  const hasUpdate = [title, description, priority, status, tags, due_date].some((v) => v !== undefined);
  if (!hasUpdate) {
    return res.status(400).json({
      success: false,
      message: 'Request body must contain at least one field to update (title, description, priority, status, tags, due_date)',
    });
  }

  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  // --- Validate each field if provided ---

  if (title !== undefined) {
    if (typeof title !== 'string') {
      return res.status(400).json({ success: false, message: 'Title must be a string' });
    }
    if (title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title cannot be empty' });
    }
    if (title.trim().length > 200) {
      return res.status(400).json({ success: false, message: 'Title must be 200 characters or less' });
    }
  }

  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({ success: false, message: 'Description must be a string' });
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
    });
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  let validatedTags;
  if (tags !== undefined) {
    const tagCheck = validateTags(tags);
    if (tagCheck.error) {
      return res.status(400).json({ success: false, message: tagCheck.error });
    }
    validatedTags = tagCheck.value;
  }

  if (due_date !== undefined && due_date !== null) {
    if (typeof due_date !== 'string' || isNaN(Date.parse(due_date))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid due date format. Use ISO 8601 (e.g., 2026-12-31)',
      });
    }
  }

  // Apply updates
  const task = tasks[taskIndex];
  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (validatedTags !== undefined) task.tags = validatedTags;
  if (due_date !== undefined) task.due_date = due_date;

  // Audit fix: track when task was last updated
  task.updated_at = new Date().toISOString();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
};

// ============================================
// DELETE /api/tasks/:id — Delete Task
// ============================================
const deleteTask = (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID. Must be a positive integer.',
    });
  }

  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: deletedTask,
  });
};

// ============================================
// DELETE /api/tasks — Delete All Completed Tasks
// ============================================
const deleteCompleted = (req, res) => {
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  if (completedCount === 0) {
    return res.status(404).json({
      success: false,
      message: 'No completed tasks to delete',
    });
  }

  tasks = tasks.filter((t) => t.status !== 'completed');

  res.status(200).json({
    success: true,
    message: `${completedCount} completed task(s) deleted`,
    data: { deletedCount: completedCount },
  });
};

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteCompleted,
};
