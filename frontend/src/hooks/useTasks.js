// ============================================
// src/hooks/useTasks.js — Task CRUD & Optimistic State Hook
// ============================================
import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { API_URL, KANBAN_COLUMNS } from '../constants/taskConfig';

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  highPriority: 0,
  completionRate: 0,
};

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [tasksRes, statsRes] = await Promise.all([
        fetch(API_URL),
        fetch(`${API_URL}/stats`),
      ]);
      if (!tasksRes.ok) throw new Error(`Server error: ${tasksRes.status}`);
      if (!statsRes.ok) throw new Error(`Server error: ${statsRes.status}`);

      const [tasksData, statsData] = await Promise.all([tasksRes.json(), statsRes.json()]);
      setTasks(tasksData.data);
      setStats(statsData.data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to server. Make sure the backend is running on port 5000.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = useCallback(async (payload) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || 'Failed to create task');
    }
    message.success('Task created!');
    await fetchTasks();
  }, [fetchTasks]);

  const updateTask = useCallback(async (id, updateData, silent = false) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to update task');
      }
      if (!silent) message.success('Task updated!');
      await fetchTasks();
    } catch (err) {
      message.error(err.message);
      await fetchTasks();
    }
  }, [fetchTasks]);

  const deleteTask = useCallback(async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to delete task');
      }
      message.success('Task deleted!');
      await fetchTasks();
    } catch (err) {
      message.error(err.message);
    }
  }, [fetchTasks]);

  const deleteAllCompleted = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/completed`, { method: 'DELETE' });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to clear completed tasks');
      }
      const result = await response.json();
      message.success(result.message);
      await fetchTasks();
    } catch (err) {
      message.error(err.message);
    }
  }, [fetchTasks]);

  const toggleStatus = useCallback((task) => {
    updateTask(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' });
  }, [updateTask]);

  const moveTaskToStatus = useCallback((taskId, targetStatus) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === taskId);
      if (!target || target.status === targetStatus) return prev;
      const colLabel = KANBAN_COLUMNS.find((c) => c.key === targetStatus)?.title || targetStatus;
      message.success(`Moved "${target.title}" → ${colLabel}`);
      return prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t));
    });
    updateTask(taskId, { status: targetStatus }, true);
  }, [updateTask]);

  return {
    tasks,
    stats,
    loading,
    error,
    setError,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    deleteAllCompleted,
    toggleStatus,
    moveTaskToStatus,
  };
}
