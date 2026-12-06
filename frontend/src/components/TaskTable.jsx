// ============================================
// src/components/TaskTable.jsx — Table View Component
// ============================================
import { memo, useMemo } from 'react';
import { Card, Table, Empty, Typography, Space, Tooltip, Button, Popconfirm } from 'antd';
import { CalendarOutlined, CheckCircleOutlined, UndoOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { PRIORITY_CONFIG, STATUS_BADGE, TAG_CONFIG } from '../constants/taskConfig';
import { isOverdue, formatDueDate } from '../utils/dateUtils';

const { Text } = Typography;

const TaskTable = memo(function TaskTable({
  tasks,
  totalCount,
  tagFilter,
  onTagClick,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}) {
  const columns = useMemo(() => [
    {
      title: 'Task',
      key: 'task',
      render: (_, record) => {
        const prio = PRIORITY_CONFIG[record.priority] || PRIORITY_CONFIG.medium;
        return (
          <div style={{ padding: '4px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text delete={record.status === 'completed'} strong={record.status !== 'completed'} style={{ fontSize: 14, color: '#f1f5f9' }}>
                {record.title}
              </Text>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '1px 8px',
                  borderRadius: 10,
                  color: prio.color,
                  background: prio.bg,
                  border: `1px solid ${prio.border}`,
                }}
              >
                {prio.label}
              </span>
            </div>
            {record.description && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2, color: '#94a3b8' }}>
                {record.description.length > 90 ? `${record.description.substring(0, 90)}...` : record.description}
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
                      onClick={() => onTagClick(tagFilter === tag ? 'all' : tag)}
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '1px 8px',
                        borderRadius: 10,
                        cursor: 'pointer',
                        color: cfg.color,
                        background: cfg.bg,
                        border: `1px solid ${cfg.border}`,
                      }}
                    >
                      #{cfg.label}
                    </span>
                  );
                })}
              </div>
            )}
            {record.due_date && (
              <Text
                style={{
                  fontSize: 11,
                  marginTop: 6,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: record.status !== 'completed' && isOverdue(record.due_date) ? '#f87171' : '#94a3b8',
                  background: record.status !== 'completed' && isOverdue(record.due_date) ? 'rgba(248,113,113,0.14)' : 'transparent',
                  padding: isOverdue(record.due_date) ? '1px 6px' : 0,
                  borderRadius: 4,
                }}
              >
                <CalendarOutlined />{formatDueDate(record.due_date)}
                {record.status !== 'completed' && isOverdue(record.due_date) && ' • Overdue'}
              </Text>
            )}
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 135,
      align: 'center',
      render: (status) => {
        const badge = STATUS_BADGE[status] || STATUS_BADGE.pending;
        return (
          <span
            style={{
              fontSize: 12,
              fontWeight: 500,
              padding: '3px 10px',
              borderRadius: 12,
              color: badge.color,
              background: badge.bg,
              border: `1px solid ${badge.border}`,
            }}
          >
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
            <Button
              type="text"
              size="small"
              icon={record.status === 'completed' ? <UndoOutlined style={{ color: '#60a5fa' }} /> : <CheckCircleOutlined style={{ color: '#34d399' }} />}
              onClick={() => onToggleStatus(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button type="text" size="small" icon={<EditOutlined style={{ color: '#94a3b8' }} />} onClick={() => onEditTask(record)} />
          </Tooltip>
          <Popconfirm
            title="Delete this task?"
            description={`"${record.title}" will be permanently deleted.`}
            onConfirm={() => onDeleteTask(record.id)}
            okText="Delete"
            okType="danger"
          >
            <Tooltip title="Delete">
              <Button type="text" size="small" icon={<DeleteOutlined style={{ color: '#f87171' }} />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ], [tagFilter, onTagClick, onToggleStatus, onEditTask, onDeleteTask]);

  return (
    <Card
      style={{ borderRadius: 12, background: '#111827', border: '1px solid rgba(255,255,255,0.08)' }}
      title={
        <Text strong style={{ fontSize: 15, color: '#f8fafc' }}>
          Tasks ({tasks.length}{tasks.length !== totalCount ? ` of ${totalCount}` : ''})
        </Text>
      }
    >
      {tasks.length === 0 ? (
        <Empty
          description={totalCount === 0 ? 'No tasks yet — create one to get started!' : 'No tasks match your filters.'}
          style={{ padding: '48px 0' }}
        />
      ) : (
        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          pagination={tasks.length > 10 ? { pageSize: 10, showTotal: (t) => `${t} tasks`, style: { marginBottom: 0 } } : false}
          size="middle"
          rowClassName={(record) => (record.status === 'completed' ? 'completed-row' : '')}
        />
      )}
    </Card>
  );
});

export default TaskTable;
