// ============================================
// src/App.jsx — TaskFlow (Production-Grade UI)
// ============================================

import { useState, useEffect, useCallback } from 'react';
import {
  Layout, Typography, Input, Button, Table, Tag, Space, message,
  Modal, Spin, Alert, Card, Empty, Select, DatePicker, Row, Col,
  Statistic, Tooltip, Popconfirm, Segmented, Progress, Avatar,
  Dropdown, Badge, Divider, ConfigProvider, theme,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined,
  UndoOutlined, SearchOutlined, FireOutlined, ClockCircleOutlined,
  TrophyOutlined, ClearOutlined, ReloadOutlined,
  ExclamationCircleOutlined, CalendarOutlined, ArrowUpOutlined,
  BellOutlined, UserOutlined, SettingOutlined, LogoutOutlined,
  ThunderboltFilled, DashboardOutlined, CheckSquareOutlined,
  RocketOutlined, MenuOutlined,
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

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, highPriority: 0, completionRate: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium', due_date: null });

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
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
  const addTask = async () => {
    if (!newTitle.trim()) { message.warning('Please enter a task title'); return; }
    setSubmitting(true);
    try {
      const payload = { title: newTitle.trim(), description: newDescription.trim(), priority: newPriority };
      if (newDueDate) payload.due_date = newDueDate.format('YYYY-MM-DD');
      const response = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      setNewTitle(''); setNewDescription(''); setNewPriority('medium'); setNewDueDate(null); setShowAddForm(false);
      message.success('Task created!');
      fetchTasks();
    } catch (err) { message.error(err.message); }
    finally { setSubmitting(false); }
  };

  const updateTask = async (id, updateData) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updateData) });
      if (!response.ok) { const r = await response.json(); throw new Error(r.message || 'Failed'); }
      message.success('Task updated!');
      fetchTasks();
    } catch (err) { message.error(err.message); }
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
    updateTask(task.id, { status: task.status === 'pending' ? 'completed' : 'pending' });
  };

  const startEditing = (task) => {
    setEditingTask(task);
    setEditForm({ title: task.title, description: task.description || '', priority: task.priority, due_date: task.due_date ? dayjs(task.due_date) : null });
  };

  const saveEdit = () => {
    if (!editForm.title.trim()) { message.warning('Task title cannot be empty'); return; }
    const payload = { title: editForm.title.trim(), description: editForm.description.trim(), priority: editForm.priority, due_date: editForm.due_date ? editForm.due_date.format('YYYY-MM-DD') : null };
    updateTask(editingTask.id, payload);
    setEditingTask(null);
  };

  // ---- Filters ----
  const filteredTasks = tasks.filter((task) => {
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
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
            <Text delete={record.status === 'completed'} strong={record.status === 'pending'} style={{ fontSize: 14 }}>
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
      width: 110,
      align: 'center',
      render: (status) => (
        <span style={{
          fontSize: 12, fontWeight: 500, padding: '3px 10px', borderRadius: 12,
          color: status === 'completed' ? '#389e0d' : '#1677ff',
          background: status === 'completed' ? '#f6ffed' : '#e6f4ff',
          border: `1px solid ${status === 'completed' ? '#b7eb8f' : '#91caff'}`,
        }}>
          {status === 'completed' ? '✓ Done' : '◷ Pending'}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title={record.status === 'pending' ? 'Mark done' : 'Undo'}>
            <Button type="text" size="small"
              icon={record.status === 'pending' ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <UndoOutlined style={{ color: '#1677ff' }} />}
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

  // ---- Greeting ----
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // ============================================
  // RENDER
  // ============================================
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

          {/* Center: Nav Links */}
          <nav style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 4 }}>
            {[
              { icon: <DashboardOutlined />, label: 'Dashboard', active: true },
              { icon: <CheckSquareOutlined />, label: 'Tasks' },
              { icon: <CalendarOutlined />, label: 'Calendar' },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 16px', borderRadius: 8, cursor: 'pointer',
                  fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                  color: item.active ? '#fff' : 'rgba(255,255,255,0.55)',
                  background: item.active ? 'rgba(255,255,255,0.12)' : 'transparent',
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </nav>

          {/* Right: Actions + Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tooltip title="Notifications">
              <Badge count={stats.highPriority} size="small" offset={[-4, 4]}>
                <Button
                  type="text"
                  icon={<BellOutlined />}
                  style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }}
                />
              </Badge>
            </Tooltip>

            <Tooltip title="Settings">
              <Button
                type="text"
                icon={<SettingOutlined />}
                style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }}
              />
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
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                padding: '4px 8px 4px 4px', borderRadius: 10,
                transition: 'background 0.2s',
              }}>
                <Avatar
                  size={32}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    fontWeight: 700, fontSize: 13,
                  }}
                >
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
        <Content style={{ maxWidth: 1040, width: '100%', margin: '0 auto', padding: '28px 20px' }}>

          {/* ---- Welcome + Quick Action ---- */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
                {greeting}, Shashwat 👋
              </Title>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {stats.pending > 0
                  ? `You have ${stats.pending} pending task${stats.pending > 1 ? 's' : ''} to complete`
                  : 'All tasks are done! 🎉'}
              </Text>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => setShowAddForm(true)}
              style={{
                borderRadius: 10, fontWeight: 600, height: 42, paddingInline: 24,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none', boxShadow: '0 2px 8px rgba(102,126,234,0.3)',
              }}
            >
              New Task
            </Button>
          </div>

          {/* ---- Error ---- */}
          {error && (
            <Alert message="Connection Error" description={error} type="error" showIcon closable
              onClose={() => setError(null)} style={{ marginBottom: 24, borderRadius: 10 }}
              action={<Button size="small" type="primary" onClick={fetchTasks}>Retry</Button>}
            />
          )}

          {/* ---- Stats Dashboard ---- */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {[
              { title: 'Total Tasks', value: stats.total, icon: <DashboardOutlined />, color: '#6366f1', bg: '#eef2ff' },
              { title: 'In Progress', value: stats.pending, icon: <ClockCircleOutlined />, color: '#f59e0b', bg: '#fffbeb' },
              { title: 'Completed', value: stats.completed, icon: <TrophyOutlined />, color: '#10b981', bg: '#ecfdf5' },
              { title: 'High Priority', value: stats.highPriority, icon: <FireOutlined />, color: '#ef4444', bg: '#fef2f2' },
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
            <Card size="small" style={{ borderRadius: 12, border: '1px solid #f0f0f0', marginBottom: 24 }} styles={{ body: { padding: '12px 20px' } }}>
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
                size={['100%', 10]}
                style={{ marginBottom: 0 }}
              />
            </Card>
          )}

          {/* ---- Add Task Form ---- */}
          {showAddForm && (
            <Card style={{ marginBottom: 24, borderRadius: 12, border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                  <PlusOutlined style={{ marginRight: 8, color: '#6366f1' }} />Create New Task
                </Title>
                <Button type="text" size="small" onClick={() => { setShowAddForm(false); setNewTitle(''); setNewDescription(''); setNewPriority('medium'); setNewDueDate(null); }}>
                  ✕ Close
                </Button>
              </div>
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Input placeholder="What needs to be done?" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onPressEnter={addTask} size="large" maxLength={200} showCount autoFocus style={{ borderRadius: 8 }} />
                <TextArea placeholder="Add a description (optional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={2} maxLength={1000} showCount style={{ borderRadius: 8 }} />
                <Row gutter={12} align="middle">
                  <Col xs={24} sm={8}>
                    <Select value={newPriority} onChange={setNewPriority} style={{ width: '100%' }} size="middle"
                      options={[
                        { value: 'high', label: '🔴 High Priority' },
                        { value: 'medium', label: '🟡 Medium Priority' },
                        { value: 'low', label: '🔵 Low Priority' },
                      ]}
                    />
                  </Col>
                  <Col xs={24} sm={8}>
                    <DatePicker value={newDueDate} onChange={setNewDueDate} placeholder="Due date" style={{ width: '100%' }} disabledDate={(c) => c && c < dayjs().startOf('day')} />
                  </Col>
                  <Col xs={24} sm={8}>
                    <Space>
                      <Button type="primary" icon={<PlusOutlined />} onClick={addTask} loading={submitting}
                        style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 8, fontWeight: 600 }}>
                        Create
                      </Button>
                      <Button onClick={() => { setShowAddForm(false); setNewTitle(''); setNewDescription(''); setNewPriority('medium'); setNewDueDate(null); }}
                        style={{ borderRadius: 8 }}>
                        Cancel
                      </Button>
                    </Space>
                  </Col>
                </Row>
              </Space>
            </Card>
          )}

          {/* ---- Filters ---- */}
          <Card size="small" style={{ marginBottom: 16, borderRadius: 12, border: '1px solid #f0f0f0' }} styles={{ body: { padding: '12px 16px' } }}>
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={7}>
                <Input placeholder="Search tasks..." prefix={<SearchOutlined style={{ color: '#bbb' }} />} value={searchText} onChange={(e) => setSearchText(e.target.value)} allowClear style={{ borderRadius: 8 }} />
              </Col>
              <Col xs={24} sm={9}>
                <Segmented block value={statusFilter} onChange={setStatusFilter}
                  options={[
                    { label: 'All', value: 'all' },
                    { label: `Pending (${stats.pending})`, value: 'pending' },
                    { label: `Done (${stats.completed})`, value: 'completed' },
                  ]}
                  style={{ borderRadius: 8 }}
                />
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <Select value={priorityFilter} onChange={setPriorityFilter} style={{ width: 150 }}
                    options={[
                      { value: 'all', label: 'All Priorities' },
                      { value: 'high', label: '🔴 High' },
                      { value: 'medium', label: '🟡 Medium' },
                      { value: 'low', label: '🔵 Low' },
                    ]}
                  />
                  <Tooltip title="Refresh">
                    <Button icon={<ReloadOutlined />} onClick={fetchTasks} loading={loading} style={{ borderRadius: 8 }} />
                  </Tooltip>
                </div>
              </Col>
            </Row>
          </Card>

          {/* ---- Tasks Table ---- */}
          <Card
            style={{ borderRadius: 12, border: '1px solid #f0f0f0', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text strong style={{ fontSize: 15 }}>
                  Tasks ({filteredTasks.length}{filteredTasks.length !== tasks.length ? ` of ${tasks.length}` : ''})
                </Text>
                {stats.completed > 0 && (
                  <Popconfirm title="Clear completed tasks?" description={`This will delete ${stats.completed} completed task(s).`}
                    onConfirm={deleteAllCompleted} okText="Clear All" okType="danger">
                    <Button size="small" icon={<ClearOutlined />} danger type="text" style={{ fontWeight: 500 }}>Clear Done</Button>
                  </Popconfirm>
                )}
              </div>
            }
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}><Spin size="large" /></div>
            ) : filteredTasks.length === 0 ? (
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
        </Content>

        <Footer style={{ textAlign: 'center', color: '#bbb', fontSize: 12, padding: '16px 0', background: 'transparent' }}>
          TaskFlow — Built with React + Ant Design + Express.js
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
              <Row gutter={12}>
                <Col span={12}>
                  <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Priority</Text>
                  <Select value={editForm.priority} onChange={(v) => setEditForm({ ...editForm, priority: v })} style={{ width: '100%' }}
                    options={[
                      { value: 'high', label: '🔴 High' },
                      { value: 'medium', label: '🟡 Medium' },
                      { value: 'low', label: '🔵 Low' },
                    ]}
                  />
                </Col>
                <Col span={12}>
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
          .ant-table-thead > tr > th { text-transform: uppercase; letter-spacing: 0.5px; font-size: 11px !important; font-weight: 600 !important; }
          .ant-card:hover { border-color: #e0e0e0; }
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
