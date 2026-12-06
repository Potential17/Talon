// ============================================
// src/App.jsx — TaskFlow (Dark Mode + Custom Accent Theme)
// ============================================

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Layout, Typography, Button, Space, Spin, Alert, Segmented, ConfigProvider, theme,
} from 'antd';
import { PlusOutlined, AppstoreOutlined, UnorderedListOutlined } from '@ant-design/icons';

import { ACCENT_STORAGE_KEY } from './constants/taskConfig';
import { getGreeting, hexToRgba } from './utils/dateUtils';
import { useTasks } from './hooks/useTasks';
import { useDebounce } from './hooks/useDebounce';

import Navbar from './components/Navbar';
import StatsCards from './components/StatsCards';
import CreateTaskCard from './components/CreateTaskCard';
import FilterBar from './components/FilterBar';
import KanbanBoard from './components/KanbanBoard';
import TaskTable from './components/TaskTable';
import EditTaskModal from './components/EditTaskModal';

const { Content, Footer } = Layout;
const { Title, Text } = Typography;

function App() {
  const {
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
  } = useTasks();

  // ---- Theme: Dark mode only + User-customizable accent color ----
  const [accentColor, setAccentColor] = useState(() => {
    try {
      return localStorage.getItem(ACCENT_STORAGE_KEY) || '#6366f1';
    } catch {
      return '#6366f1';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentColor);
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.style.setProperty('--accent-color', accentColor);
    document.documentElement.style.setProperty('--accent-soft', hexToRgba(accentColor, 0.16));
  }, [accentColor]);

  // ---- View & Modal State ----
  const [viewMode, setViewMode] = useState('board');
  const [showAddForm, setShowAddForm] = useState(false);
  const [addInitialStatus, setAddInitialStatus] = useState('pending');
  const [editingTask, setEditingTask] = useState(null);

  // ---- Filter State (with debounced search) ----
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebounce(searchText, 180);

  const openAddFormForStatus = useCallback((status = 'pending') => {
    setAddInitialStatus(status);
    setShowAddForm(true);
  }, []);

  const handleSaveEdit = useCallback((id, payload) => {
    updateTask(id, payload);
    setEditingTask(null);
  }, [updateTask]);

  const filteredTasks = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return tasks.filter((task) => {
      if (viewMode === 'table' && statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (tagFilter !== 'all' && !(Array.isArray(task.tags) && task.tags.includes(tagFilter))) return false;
      if (q && !task.title.toLowerCase().includes(q) && !(task.description || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, viewMode, statusFilter, priorityFilter, tagFilter, debouncedSearch]);

  const greeting = useMemo(() => getGreeting(), []);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: accentColor,
          colorBgBase: '#0b0f19',
          colorBgContainer: '#111827',
          colorBgElevated: '#1e293b',
          borderRadius: 8,
          fontFamily: "'Inter', sans-serif",
        },
        components: {
          Table: {
            headerBg: '#1e293b',
            headerColor: '#94a3b8',
            colorBgContainer: '#111827',
            fontSize: 13,
          },
          Modal: {
            contentBg: '#111827',
            headerBg: '#111827',
          },
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: '#0b0f19' }}>
        <Navbar
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          highPriorityCount={stats.highPriority}
          loading={loading}
          onRefresh={fetchTasks}
          accentColor={accentColor}
          onAccentChange={setAccentColor}
        />

        <Content style={{ maxWidth: 1160, width: '100%', margin: '0 auto', padding: '28px 20px' }}>
          {/* Welcome + Quick Action */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 700, color: '#f8fafc' }}>
                {greeting}, Shashwat 👋
              </Title>
              <Text style={{ fontSize: 13, color: '#94a3b8' }}>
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
                  borderRadius: 10,
                  fontWeight: 600,
                  height: 40,
                  paddingInline: 20,
                  background: `linear-gradient(135deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.78)} 100%)`,
                  border: 'none',
                  boxShadow: `0 4px 14px ${hexToRgba(accentColor, 0.38)}`,
                }}
              >
                New Task
              </Button>
            </Space>
          </div>

          {error && (
            <Alert
              message="Connection Error"
              description={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
              style={{ marginBottom: 24, borderRadius: 10 }}
              action={<Button size="small" type="primary" onClick={fetchTasks}>Retry</Button>}
            />
          )}

          <StatsCards stats={stats} accentColor={accentColor} />

          <CreateTaskCard
            open={showAddForm}
            initialStatus={addInitialStatus}
            accentColor={accentColor}
            onClose={() => setShowAddForm(false)}
            onCreate={addTask}
          />

          <FilterBar
            viewMode={viewMode}
            searchText={searchText}
            onSearchChange={setSearchText}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            tagFilter={tagFilter}
            onTagFilterChange={setTagFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            stats={stats}
            onClearCompleted={deleteAllCompleted}
          />

          {loading ? (
            <div style={{ textAlign: 'center', padding: '64px 0' }}><Spin size="large" /></div>
          ) : viewMode === 'board' ? (
            <KanbanBoard
              tasks={filteredTasks}
              tagFilter={tagFilter}
              onTagClick={setTagFilter}
              onMoveTask={moveTaskToStatus}
              onEditTask={setEditingTask}
              onDeleteTask={deleteTask}
              onAddTaskInColumn={openAddFormForStatus}
            />
          ) : (
            <TaskTable
              tasks={filteredTasks}
              totalCount={tasks.length}
              tagFilter={tagFilter}
              onTagClick={setTagFilter}
              onToggleStatus={toggleStatus}
              onEditTask={setEditingTask}
              onDeleteTask={deleteTask}
            />
          )}
        </Content>

        <Footer style={{ textAlign: 'center', color: '#64748b', fontSize: 12, padding: '16px 0', background: 'transparent' }}>
          TaskFlow — Dark Workspace • Drag & drop cards across columns • React + Ant Design + Express.js
        </Footer>

        <EditTaskModal
          task={editingTask}
          onCancel={() => setEditingTask(null)}
          onSave={handleSaveEdit}
        />

        <style>{`
          .completed-row { opacity: 0.55; }
          .completed-row:hover > td { background: #1e293b !important; }
          .kanban-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35) !important;
            border-color: var(--accent-soft) !important;
          }
          .kanban-card:active { cursor: grabbing; }
          .ant-table-thead > tr > th { text-transform: uppercase; letter-spacing: 0.5px; font-size: 11px !important; font-weight: 600 !important; }
          .ant-segmented { border-radius: 8px !important; }
          header button:hover { background: rgba(255,255,255,0.1) !important; }
          ::-webkit-scrollbar { width: 6px; }
          ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        `}</style>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
