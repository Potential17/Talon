// ============================================
// src/App.jsx — TaskFlow (Kanban + Table Production UI)
// ============================================

import { useState, useEffect, useCallback } from 'react';
import {
  Layout, Typography, Input, Button, Table, Space, message,
  Modal, Spin, Alert, Card, Empty, Select, DatePicker, Row, Col,
  Tooltip, Popconfirm, Segmented, Progress, Avatar,
  Dropdown, Badge, Divider, ConfigProvider,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined,
  UndoOutlined, SearchOutlined, FireOutlined, ClockCircleOutlined,
  TrophyOutlined, ClearOutlined, ReloadOutlined,
  ExclamationCircleOutlined, CalendarOutlined, ArrowUpOutlined,
  BellOutlined, UserOutlined, SettingOutlined, LogoutOutlined,
  ThunderboltFilled, DashboardOutlined, CheckSquareOutlined,
  RocketOutlined, AppstoreOutlined, UnorderedListOutlined,
  ArrowLeftOutlined, ArrowRightOutlined, HolderOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Content, Footer } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

const API_URL = 'http://localhost:5000/api/tasks';

const PRIORITY_CONFIG = {
  high:   { color: '#ff4d4f', bg: '#fff1f0', border: '#ffa39e', label: 'High',   icon: <FireOutlined /> },
  medium: { color: '#fa8c16', bg: '#fff7e6', border: '#ffd591', label: 'Medium', icon: <ExclamationCircleOutlined /> },
  low:    { color: '#1677ff', bg: '#e6f4ff', border: '#91caff', label: 'Low',    icon: <ArrowUpOutlined rotate={180} /> },
};

const KANBAN_COLUMNS = [
  {
    key: 'pending',
    title: 'To Do',
    accent: '#6366f1',
    bgTint: '#eef2ff',
    dropBorder: '#818cf8',
    icon: <ClockCircleOutlined />,
  },
  {
    key: 'in_progress',
    title: 'In Progress',
    accent: '#f59e0b',
    bgTint: '#fffbeb',
    dropBorder: '#fbbf24',
    icon: <SyncOutlined spin={false} />,
  },
  {
    key: 'completed',
    title: 'Done',
    accent: '#10b981',
    bgTint: '#ecfdf5',
    dropBorder: '#34d399',
    icon: <CheckCircleOutlined />,
  },
];

const STATUS_BADGE = {
  pending:     { label: '◷ To Do',       color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
  in_progress: { label: '⚡ In Progress', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  completed:   { label: '✓ Done',        color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
};

const TAG_CONFIG = {
  work:     { label: 'Work',     color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  personal: { label: 'Personal', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  bug:      { label: 'Bug',      color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  feature:  { label: 'Feature',  color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  epic:     { label: 'Epic',     color: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
};

const TAG_OPTIONS = Object.entries(TAG_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0, highPriority: 0, completionRate: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View mode: 'board' (Kanban) or 'table'
  const [viewMode, setViewMode] = useState('board');

  // Drag & Drop state
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Add Task state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newStatus, setNewStatus] = useState('pending');
  const [newTags, setNewTags] = useState([]);
  const [newDueDate, setNewDueDate] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit Modal state
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium', status: 'pending', tags: [], due_date: null });

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  // ---- Fetch ----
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
      const tasksData = await tasksRes.json();
      const statsData = await statsRes.json();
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

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ---- CRUD ----
  const openAddFormForStatus = (status = 'pending') => {
    setNewStatus(status);
    setShowAddForm(true);
  };

  const addTask = async () => {
    if (!newTitle.trim()) { message.warning('Please enter a task title'); return; }
    setSubmitting(true);
    try {
      const payload = {
        title: newTitle.trim(),
        description: newDescription.trim(),
        priority: newPriority,
        status: newStatus,
        tags: newTags,
      };
      if (newDueDate) payload.due_date = newDueDate.format('YYYY-MM-DD');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      setNewTitle(''); setNewDescription(''); setNewPriority('medium'); setNewStatus('pending'); setNewTags([]); setNewDueDate(null); setShowAddForm(false);
      message.success('Task created!');
      fetchTasks();
    } catch (err) { message.error(err.message); }
    finally { setSubmitting(false); }
  };

  const updateTask = async (id, updateData, silent = false) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      if (!silent) message.success('Task updated!');
      fetchTasks();
    } catch (err) {
      message.error(err.message);
      fetchTasks(); // revert optimistic state on error
    }
  };

  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      message.success('Task deleted!');
      fetchTasks();
    } catch (err) { message.error(err.message); }
  };

  const deleteAllCompleted = async () => {
    try {
      const response = await fetch(`${API_URL}/completed`, { method: 'DELETE' });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      const result = await response.json();
      message.success(result.message);
      fetchTasks();
    } catch (err) { message.error(err.message); }
  };

  const toggleStatus = (task) => {
    updateTask(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' });
  };

  // ---- Move task to target status (Optimistic UI for Kanban Drag & Drop) ----
  const moveTaskToStatus = (taskId, targetStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;

    // Optimistic update so card snaps to new column instantly
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)));
    const colLabel = KANBAN_COLUMNS.find((c) => c.key === targetStatus)?.title || targetStatus;
    message.success(`Moved "${task.title}" → ${colLabel}`);
    updateTask(taskId, { status: targetStatus }, true);
  };

  // ---- Drag & Drop Handlers ----
  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(taskId));
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e, colKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colKey) setDragOverCol(colKey);
  };

  const handleDragLeave = (e, colKey) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverCol === colKey) {
      setDragOverCol(null);
    }
  };

  const handleDrop = (e, targetColKey) => {
    e.preventDefault();
    const id = parseInt(e.dataTransfer.getData('text/plain'), 10) || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverCol(null);
    if (id) moveTaskToStatus(id, targetColKey);
  };

  // ---- Edit Handlers ----
  const startEditing = (task) => {
    setEditingTask(task);
    setEditForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      tags: Array.isArray(task.tags) ? task.tags : [],
      due_date: task.due_date ? dayjs(task.due_date) : null,
    });
  };

  const saveEdit = () => {
    if (!editForm.title.trim()) { message.warning('Task title cannot be empty'); return; }
    const payload = {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      priority: editForm.priority,
      status: editForm.status,
      tags: editForm.tags || [],
      due_date: editForm.due_date ? editForm.due_date.format('YYYY-MM-DD') : null,
    };
    updateTask(editingTask.id, payload);
    setEditingTask(null);
  };

  // ---- Filters ----
  const filteredTasks = tasks.filter((task) => {
    if (viewMode === 'table' && statusFilter !== 'all' && task.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
    if (tagFilter !== 'all' && !(Array.isArray(task.tags) && task.tags.includes(tagFilter))) return false;
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      if (!task.title.toLowerCase().includes(q) && !(task.description || '').toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // ---- Due date helpers ----
  const isOverdue = (d) => d && dayjs(d).isBefore(dayjs(), 'day');
  const formatDueDate = (d) => {
    if (!d) return null;
    const dd = dayjs(d), today = dayjs();
    if (dd.isSame(today, 'day')) return 'Today';
    if (dd.isSame(today.add(1, 'day'), 'day')) return 'Tomorrow';
    if (dd.isSame(today.subtract(1, 'day'), 'day')) return 'Yesterday';
    return dd.format('MMM D, YYYY');
  };

  // ---- Table columns ----
  const columns = [
    {
      title: 'Task',
      key: 'task',
      render: (_, record) => (
        <div style={{ padding: '4px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Text delete={record.status === 'completed'} strong={record.status !== 'completed'} style={{ fontSize: 14 }}>
              {record.title}
            </Text>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: '1px 8px', borderRadius: 10,
              color: PRIORITY_CONFIG[record.priority].color,
              background: PRIORITY_CONFIG[record.priority].bg,
              border: `1px solid ${PRIORITY_CONFIG[record.priority].border}`,
            }}>
              {PRIORITY_CONFIG[record.priority].label}
            </span>
          </div>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
              {record.description.length > 90 ? record.description.substring(0, 90) + '...' : record.description}
            </Text>
          )}
          {Array.isArray(record.tags) && record.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
              {record.tags.map((tag) => {
                const cfg = TAG_CONFIG[tag];
                if (!cfg) return null;
                return (
                  <span
                    key={tag}
                    onClick={() => setTagFilter(tagFilter === tag ? 'all' : tag)}
                    style={{
                      fontSize: 11, fontWeight: 600, padding: '1px 8px', borderRadius: 10, cursor: 'pointer',
                      color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
                    }}
                  >
                    #{cfg.label}
                  </span>
                );
              })}
            </div>
          )}
          {record.due_date && (
            <Text style={{
              fontSize: 11, marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4,
              color: record.status !== 'completed' && isOverdue(record.due_date) ? '#ff4d4f' : '#8c8c8c',
              background: record.status !== 'completed' && isOverdue(record.due_date) ? '#fff1f0' : 'transparent',
              padding: isOverdue(record.due_date) ? '1px 6px' : 0, borderRadius: 4,
            }}>
              <CalendarOutlined />{formatDueDate(record.due_date)}
              {record.status !== 'completed' && isOverdue(record.due_date) && ' • Overdue'}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      align: 'center',
      render: (status) => {
        const badge = STATUS_BADGE[status] || STATUS_BADGE.pending;
        return (
          <span style={{
            fontSize: 12, fontWeight: 500, padding: '3px 10px', borderRadius: 12,
            color: badge.color, background: badge.bg, border: `1px solid ${badge.border}`,
          }}>
            {badge.label}
          </span>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title={record.status === 'completed' ? 'Reopen' : 'Mark done'}>
            <Button type="text" size="small"
              icon={record.status === 'completed' ? <UndoOutlined style={{ color: '#1677ff' }} /> : <CheckCircleOutlined style={{ color: '#52c41a' }} />}
              onClick={() => toggleStatus(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button type="text" size="small" icon={<EditOutlined style={{ color: '#8c8c8c' }} />} onClick={() => startEditing(record)} />
          </Tooltip>
          <Popconfirm title="Delete this task?" description={`"${record.title}" will be permanently deleted.`} onConfirm={() => deleteTask(record.id)} okText="Delete" okType="danger">
            <Tooltip title="Delete">
              <Button type="text" size="small" icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <ConfigProvider theme={{
      token: { borderRadius: 8, fontFamily: "'Inter', sans-serif" },
      components: { Table: { headerBg: '#fafafa', headerColor: '#8c8c8c', fontSize: 13 } },
    }}>
      <Layout style={{ minHeight: '100vh', background: '#f5f6fa' }}>
        {/* ======== PREMIUM NAVBAR ======== */}
        <header style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
          padding: '0 32px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}>
          {/* Left: Logo + Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(102,126,234,0.4)',
            }}>
              <ThunderboltFilled style={{ color: '#fff', fontSize: 18 }} />
            </div>
            <div>
              <div style={{ color: '#ffffff', fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                TaskFlow
              </div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                Project Manager
              </div>
            </div>
          </div>

          {/* Center: Nav Links (interactive view switch) */}
          <nav style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 4 }}>
            {[
              { icon: <AppstoreOutlined />, label: 'Board', mode: 'board' },
              { icon: <UnorderedListOutlined />, label: 'Table', mode: 'table' },
            ].map((item) => {
              const active = viewMode === item.mode;
              return (
                <div
                  key={item.label}
                  onClick={() => setViewMode(item.mode)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 16px', borderRadius: 8, cursor: 'pointer',
                    fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                    color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                    background: active ? 'rgba(255,255,255,0.14)' : 'transparent',
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>

          {/* Right: Actions + Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tooltip title="High priority tasks">
              <Badge count={stats.highPriority} size="small" offset={[-4, 4]}>
                <Button type="text" icon={<BellOutlined />} style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }} />
              </Badge>
            </Tooltip>

            <Tooltip title="Refresh data">
              <Button type="text" icon={<ReloadOutlined spin={loading} />} onClick={fetchTasks} style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }} />
            </Tooltip>

            <Divider type="vertical" style={{ height: 24, borderColor: 'rgba(255,255,255,0.12)', margin: '0 4px' }} />

            <Dropdown menu={{
              items: [
                { key: '1', icon: <UserOutlined />, label: 'Profile' },
                { key: '2', icon: <SettingOutlined />, label: 'Settings' },
                { type: 'divider' },
                { key: '3', icon: <LogoutOutlined />, label: 'Sign Out', danger: true },
              ],
            }} trigger={['click']} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '4px 8px 4px 4px', borderRadius: 10 }}>
                <Avatar size={32} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontWeight: 700, fontSize: 13 }}>
                  SP
                </Avatar>
                <div style={{ lineHeight: 1.3 }}>
                  <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>Shashwat</div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{dayjs().format('ddd, MMM D')}</div>
                </div>
              </div>
            </Dropdown>
          </div>
        </header>

        {/* ======== MAIN CONTENT ======== */}
        <Content style={{ maxWidth: 1160, width: '100%', margin: '0 auto', padding: '28px 20px' }}>

          {/* ---- Welcome + Quick Action ---- */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
                {greeting}, Shashwat 👋
              </Title>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {stats.pending + (stats.inProgress || 0) > 0
                  ? `You have ${stats.pending} to do and ${stats.inProgress || 0} in progress`
                  : 'All tasks are done! 🎉'}
              </Text>
            </div>
            <Space>
              <Segmented
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { label: 'Kanban Board', value: 'board', icon: <AppstoreOutlined /> },
                  { label: 'Table', value: 'table', icon: <UnorderedListOutlined /> },
                ]}
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                size="large"
                onClick={() => openAddFormForStatus('pending')}
                style={{
                  borderRadius: 10, fontWeight: 600, height: 40, paddingInline: 20,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none', boxShadow: '0 2px 8px rgba(102,126,234,0.3)',
                }}
              >
                New Task
              </Button>
            </Space>
          </div>

          {/* ---- Error ---- */}
          {error && (
            <Alert message="Connection Error" description={error} type="error" showIcon closable
              onClose={() => setError(null)} style={{ marginBottom: 24, borderRadius: 10 }}
              action={<Button size="small" type="primary" onClick={fetchTasks}>Retry</Button>}
            />
          )}

          {/* ---- Stats Dashboard ---- */}
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            {[
              { title: 'Total Tasks', value: stats.total, icon: <DashboardOutlined />, color: '#6366f1', bg: '#eef2ff' },
              { title: 'To Do', value: stats.pending, icon: <ClockCircleOutlined />, color: '#4f46e5', bg: '#eef2ff' },
              { title: 'In Progress', value: stats.inProgress || 0, icon: <SyncOutlined />, color: '#f59e0b', bg: '#fffbeb' },
              { title: 'Completed', value: stats.completed, icon: <TrophyOutlined />, color: '#10b981', bg: '#ecfdf5' },
            ].map((item) => (
              <Col xs={12} sm={6} key={item.title}>
                <Card size="small" hoverable style={{ borderRadius: 12, border: '1px solid #f0f0f0' }} styles={{ body: { padding: '16px 20px' } }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ color: '#8c8c8c', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{item.value}</div>
                    </div>
                    <div style={{
                      width: 42, height: 42, borderRadius: 12,
                      background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, color: item.color,
                    }}>
                      {item.icon}
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>

          {/* ---- Completion progress bar ---- */}
          {stats.total > 0 && (
            <Card size="small" style={{ borderRadius: 12, border: '1px solid #f0f0f0', marginBottom: 20 }} styles={{ body: { padding: '12px 20px' } }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
                  <RocketOutlined style={{ marginRight: 6 }} />Overall Progress
                </Text>
                <Text style={{ fontSize: 13, fontWeight: 700, color: stats.completionRate === 100 ? '#10b981' : '#6366f1' }}>
                  {stats.completionRate}%
                </Text>
              </div>
              <Progress
                percent={stats.completionRate}
                showInfo={false}
                strokeColor={stats.completionRate === 100 ? '#10b981' : { from: '#667eea', to: '#764ba2' }}
                trailColor="#f0f0f0"
                size={['100%', 8]}
                style={{ marginBottom: 0 }}
              />
            </Card>
          )}

          {/* ---- Add Task Form ---- */}
          {showAddForm && (
            <Card style={{ marginBottom: 20, borderRadius: 12, border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                  <PlusOutlined style={{ marginRight: 8, color: '#6366f1' }} />Create New Task
                </Title>
                <Button type="text" size="small" onClick={() => { setShowAddForm(false); setNewTitle(''); setNewDescription(''); setNewPriority('medium'); setNewStatus('pending'); setNewTags([]); setNewDueDate(null); }}>
                  ✕ Close
                </Button>
              </div>
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Input placeholder="What needs to be done?" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onPressEnter={addTask} size="large" maxLength={200} showCount autoFocus style={{ borderRadius: 8 }} />
                <TextArea placeholder="Add a description (optional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={2} maxLength={1000} showCount style={{ borderRadius: 8 }} />
                <Select
                  mode="multiple"
                  allowClear
                  placeholder="Select tags (Work, Personal, Bug, Feature, Epic)"
                  value={newTags}
                  onChange={setNewTags}
                  style={{ width: '100%' }}
                  options={TAG_OPTIONS}
                />
                <Row gutter={12} align="middle">
                  <Col xs={24} sm={6}>
                    <Select value={newStatus} onChange={setNewStatus} style={{ width: '100%' }}
                      options={[
                        { value: 'pending',     label: '◷ To Do' },
                        { value: 'in_progress', label: '⚡ In Progress' },
                        { value: 'completed',   label: '✓ Done' },
                      ]}
                    />
                  </Col>
                  <Col xs={24} sm={6}>
                    <Select value={newPriority} onChange={setNewPriority} style={{ width: '100%' }}
                      options={[
                        { value: 'high',   label: '🔴 High Priority' },
                        { value: 'medium', label: '🟡 Medium Priority' },
                        { value: 'low',    label: '🔵 Low Priority' },
                      ]}
                    />
                  </Col>
                  <Col xs={24} sm={6}>
                    <DatePicker value={newDueDate} onChange={setNewDueDate} placeholder="Due date" style={{ width: '100%' }} disabledDate={(c) => c && c < dayjs().startOf('day')} />
                  </Col>
                  <Col xs={24} sm={6}>
                    <Space>
                      <Button type="primary" icon={<PlusOutlined />} onClick={addTask} loading={submitting}
                        style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 8, fontWeight: 600 }}>
                        Create
                      </Button>
                      <Button onClick={() => setShowAddForm(false)} style={{ borderRadius: 8 }}>Cancel</Button>
                    </Space>
                  </Col>
                </Row>
              </Space>
            </Card>
          )}

          {/* ---- Search & Priority Filter Bar ---- */}
          <Card size="small" style={{ marginBottom: 20, borderRadius: 12, border: '1px solid #f0f0f0' }} styles={{ body: { padding: '12px 16px' } }}>
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={viewMode === 'table' ? 7 : 12}>
                <Input placeholder="Search tasks..." prefix={<SearchOutlined style={{ color: '#bbb' }} />} value={searchText} onChange={(e) => setSearchText(e.target.value)} allowClear style={{ borderRadius: 8 }} />
              </Col>
              {viewMode === 'table' && (
                <Col xs={24} sm={10}>
                  <Segmented block value={statusFilter} onChange={setStatusFilter}
                    options={[
                      { label: 'All', value: 'all' },
                      { label: `To Do (${stats.pending})`, value: 'pending' },
                      { label: `In Progress (${stats.inProgress || 0})`, value: 'in_progress' },
                      { label: `Done (${stats.completed})`, value: 'completed' },
                    ]}
                    style={{ borderRadius: 8 }}
                  />
                </Col>
              )}
              <Col xs={24} sm={viewMode === 'table' ? 7 : 12}>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
                  <Select value={tagFilter} onChange={setTagFilter} style={{ width: 135 }}
                    options={[
                      { value: 'all', label: 'All Tags' },
                      { value: 'work', label: '🔵 Work' },
                      { value: 'personal', label: '🟢 Personal' },
                      { value: 'bug', label: '🔴 Bug' },
                      { value: 'feature', label: '🟣 Feature' },
                      { value: 'epic', label: '🩷 Epic' },
                    ]}
                  />
                  <Select value={priorityFilter} onChange={setPriorityFilter} style={{ width: 140 }}
                    options={[
                      { value: 'all', label: 'All Priorities' },
                      { value: 'high', label: '🔴 High' },
                      { value: 'medium', label: '🟡 Medium' },
                      { value: 'low', label: '🔵 Low' },
                    ]}
                  />
                  {stats.completed > 0 && (
                    <Popconfirm title="Clear completed tasks?" description={`Delete ${stats.completed} completed task(s)?`}
                      onConfirm={deleteAllCompleted} okText="Clear All" okType="danger">
                      <Button icon={<ClearOutlined />} danger size="middle" style={{ borderRadius: 8 }}>Clear Done</Button>
                    </Popconfirm>
                  )}
                </div>
              </Col>
            </Row>
          </Card>

          {/* ======== KANBAN BOARD VIEW ======== */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '64px 0' }}><Spin size="large" /></div>
          ) : viewMode === 'board' ? (
            <Row gutter={[16, 16]} align="stretch">
              {KANBAN_COLUMNS.map((col, colIndex) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.key);
                const isOver = dragOverCol === col.key;

                return (
                  <Col xs={24} md={8} key={col.key}>
                    <div
                      onDragOver={(e) => handleDragOver(e, col.key)}
                      onDragLeave={(e) => handleDragLeave(e, col.key)}
                      onDrop={(e) => handleDrop(e, col.key)}
                      style={{
                        background: isOver ? col.bgTint : '#eef0f4',
                        borderRadius: 14,
                        padding: 14,
                        minHeight: 460,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        border: isOver ? `2px dashed ${col.dropBorder}` : '2px solid transparent',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {/* Column Header */}
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        marginBottom: 14, padding: '2px 4px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{
                            width: 10, height: 10, borderRadius: '50%',
                            background: col.accent, display: 'inline-block',
                          }} />
                          <Text strong style={{ fontSize: 14, color: '#0f172a' }}>{col.title}</Text>
                          <span style={{
                            fontSize: 11, fontWeight: 700, padding: '1px 8px', borderRadius: 10,
                            background: '#fff', color: '#475569', boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                          }}>
                            {colTasks.length}
                          </span>
                        </div>
                        <Tooltip title={`Add task to ${col.title}`}>
                          <Button
                            type="text"
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={() => openAddFormForStatus(col.key)}
                            style={{ color: '#64748b' }}
                          />
                        </Tooltip>
                      </div>

                      {/* Cards List */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {colTasks.length === 0 ? (
                          <div style={{
                            flex: 1, display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                            border: '1px dashed #cbd5e1', borderRadius: 10,
                            padding: 24, color: '#94a3b8', fontSize: 12, textAlign: 'center',
                          }}>
                            <div>{isOver ? 'Drop task here' : `No tasks in ${col.title}`}</div>
                          </div>
                        ) : (
                          colTasks.map((task) => {
                            const prio = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
                            const isDragging = draggedTaskId === task.id;
                            const prevCol = colIndex > 0 ? KANBAN_COLUMNS[colIndex - 1] : null;
                            const nextCol = colIndex < KANBAN_COLUMNS.length - 1 ? KANBAN_COLUMNS[colIndex + 1] : null;

                            return (
                              <div
                                key={task.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, task.id)}
                                onDragEnd={handleDragEnd}
                                className="kanban-card"
                                style={{
                                  background: '#ffffff',
                                  borderRadius: 10,
                                  padding: '12px 14px',
                                  borderLeft: `4px solid ${prio.color}`,
                                  boxShadow: isDragging
                                    ? '0 8px 20px rgba(0,0,0,0.12)'
                                    : '0 1px 3px rgba(0,0,0,0.06)',
                                  opacity: isDragging ? 0.5 : task.status === 'completed' ? 0.78 : 1,
                                  cursor: 'grab',
                                  transition: 'transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease',
                                }}
                              >
                                {/* Top row: Priority pill + Drag grip */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                  <span style={{
                                    fontSize: 11, fontWeight: 600, padding: '1px 8px', borderRadius: 10,
                                    color: prio.color, background: prio.bg, border: `1px solid ${prio.border}`,
                                    display: 'inline-flex', alignItems: 'center', gap: 4,
                                  }}>
                                    {prio.icon} {prio.label}
                                  </span>
                                  <HolderOutlined style={{ color: '#cbd5e1', fontSize: 14 }} />
                                </div>

                                {/* Title */}
                                <Text
                                  strong
                                  delete={task.status === 'completed'}
                                  style={{ fontSize: 14, color: '#0f172a', display: 'block', marginBottom: 4 }}
                                >
                                  {task.title}
                                </Text>

                                {/* Description */}
                                {task.description && (
                                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8, lineHeight: 1.45 }}>
                                    {task.description.length > 90 ? task.description.substring(0, 90) + '...' : task.description}
                                  </Text>
                                )}

                                {/* Category Tags */}
                                {Array.isArray(task.tags) && task.tags.length > 0 && (
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                                    {task.tags.map((tag) => {
                                      const cfg = TAG_CONFIG[tag];
                                      if (!cfg) return null;
                                      return (
                                        <span
                                          key={tag}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setTagFilter(tagFilter === tag ? 'all' : tag);
                                          }}
                                          title={`Filter by ${cfg.label}`}
                                          style={{
                                            fontSize: 10, fontWeight: 600, padding: '1px 7px', borderRadius: 10, cursor: 'pointer',
                                            color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
                                          }}
                                        >
                                          #{cfg.label}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* Due Date */}
                                {task.due_date && (
                                  <div style={{ marginBottom: 8 }}>
                                    <span style={{
                                      fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4,
                                      color: task.status !== 'completed' && isOverdue(task.due_date) ? '#ff4d4f' : '#64748b',
                                      background: task.status !== 'completed' && isOverdue(task.due_date) ? '#fff1f0' : '#f8fafc',
                                      padding: '2px 8px', borderRadius: 6, fontWeight: 500,
                                    }}>
                                      <CalendarOutlined /> {formatDueDate(task.due_date)}
                                      {task.status !== 'completed' && isOverdue(task.due_date) && ' • Overdue'}
                                    </span>
                                  </div>
                                )}

                                {/* Card Footer: Quick move + Edit/Delete */}
                                <div style={{
                                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                  paddingTop: 8, marginTop: 4, borderTop: '1px solid #f1f5f9',
                                }}>
                                  <Space size={2}>
                                    {prevCol && (
                                      <Tooltip title={`Move to ${prevCol.title}`}>
                                        <Button
                                          type="text"
                                          size="small"
                                          icon={<ArrowLeftOutlined style={{ fontSize: 12 }} />}
                                          onClick={() => moveTaskToStatus(task.id, prevCol.key)}
                                          style={{ color: '#64748b' }}
                                        />
                                      </Tooltip>
                                    )}
                                    {nextCol && (
                                      <Tooltip title={`Move to ${nextCol.title}`}>
                                        <Button
                                          type="text"
                                          size="small"
                                          icon={<ArrowRightOutlined style={{ fontSize: 12 }} />}
                                          onClick={() => moveTaskToStatus(task.id, nextCol.key)}
                                          style={{ color: '#64748b' }}
                                        />
                                      </Tooltip>
                                    )}
                                  </Space>
                                  <Space size={2}>
                                    <Tooltip title="Edit">
                                      <Button type="text" size="small" icon={<EditOutlined style={{ color: '#64748b', fontSize: 13 }} />} onClick={() => startEditing(task)} />
                                    </Tooltip>
                                    <Popconfirm title="Delete this task?" description={`"${task.title}" will be permanently deleted.`} onConfirm={() => deleteTask(task.id)} okText="Delete" okType="danger">
                                      <Tooltip title="Delete">
                                        <Button type="text" size="small" icon={<DeleteOutlined style={{ color: '#ff4d4f', fontSize: 13 }} />} />
                                      </Tooltip>
                                    </Popconfirm>
                                  </Space>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          ) : (
            /* ======== TABLE VIEW ======== */
            <Card
              style={{ borderRadius: 12, border: '1px solid #f0f0f0', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}
              title={
                <Text strong style={{ fontSize: 15 }}>
                  Tasks ({filteredTasks.length}{filteredTasks.length !== tasks.length ? ` of ${tasks.length}` : ''})
                </Text>
              }
            >
              {filteredTasks.length === 0 ? (
                <Empty
                  description={tasks.length === 0 ? 'No tasks yet — create one to get started!' : 'No tasks match your filters.'}
                  style={{ padding: '48px 0' }}
                />
              ) : (
                <Table
                  columns={columns}
                  dataSource={filteredTasks}
                  rowKey="id"
                  pagination={filteredTasks.length > 10 ? { pageSize: 10, showTotal: (t) => `${t} tasks`, style: { marginBottom: 0 } } : false}
                  size="middle"
                  rowClassName={(record) => record.status === 'completed' ? 'completed-row' : ''}
                />
              )}
            </Card>
          )}
        </Content>

        <Footer style={{ textAlign: 'center', color: '#bbb', fontSize: 12, padding: '16px 0', background: 'transparent' }}>
          TaskFlow — Drag & drop cards across columns • React + Ant Design + Express.js
        </Footer>

        {/* ---- Edit Modal ---- */}
        <Modal title={<span style={{ fontWeight: 700 }}>✏️ Edit Task</span>} open={editingTask !== null} onOk={saveEdit} onCancel={() => setEditingTask(null)} okText="Save Changes" width={520} styles={{ body: { paddingTop: 16 } }}>
          {editingTask && (
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Title *</Text>
                <Input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} maxLength={200} showCount size="large" style={{ borderRadius: 8 }} />
              </div>
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Description</Text>
                <TextArea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} maxLength={1000} showCount style={{ borderRadius: 8 }} />
              </div>
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Tags</Text>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder="Select tags"
                  value={editForm.tags}
                  onChange={(v) => setEditForm({ ...editForm, tags: v })}
                  style={{ width: '100%' }}
                  options={TAG_OPTIONS}
                />
              </div>
              <Row gutter={12}>
                <Col span={8}>
                  <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Status</Text>
                  <Select value={editForm.status} onChange={(v) => setEditForm({ ...editForm, status: v })} style={{ width: '100%' }}
                    options={[
                      { value: 'pending',     label: '◷ To Do' },
                      { value: 'in_progress', label: '⚡ In Progress' },
                      { value: 'completed',   label: '✓ Done' },
                    ]}
                  />
                </Col>
                <Col span={8}>
                  <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Priority</Text>
                  <Select value={editForm.priority} onChange={(v) => setEditForm({ ...editForm, priority: v })} style={{ width: '100%' }}
                    options={[
                      { value: 'high', label: '🔴 High' },
                      { value: 'medium', label: '🟡 Medium' },
                      { value: 'low', label: '🔵 Low' },
                    ]}
                  />
                </Col>
                <Col span={8}>
                  <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Due Date</Text>
                  <DatePicker value={editForm.due_date} onChange={(v) => setEditForm({ ...editForm, due_date: v })} style={{ width: '100%' }} />
                </Col>
              </Row>
            </Space>
          )}
        </Modal>

        {/* ---- Global Styles ---- */}
        <style>{`
          .completed-row { opacity: 0.55; }
          .completed-row:hover > td { background: #fafafa !important; }
          .kanban-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(15, 23, 42, 0.09) !important;
          }
          .kanban-card:active { cursor: grabbing; }
          .ant-table-thead > tr > th { text-transform: uppercase; letter-spacing: 0.5px; font-size: 11px !important; font-weight: 600 !important; }
          .ant-segmented { border-radius: 8px !important; }
          header button:hover { background: rgba(255,255,255,0.1) !important; }
          ::-webkit-scrollbar { width: 6px; }
          ::-webkit-scrollbar-thumb { background: #d9d9d9; border-radius: 3px; }
        `}</style>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
