// ============================================
// src/components/KanbanBoard.jsx — Drag & Drop Kanban Board
// ============================================
import { memo, useMemo, useState } from 'react';
import { Row, Col, Typography, Button, Tooltip, Space, Popconfirm } from 'antd';
import {
  PlusOutlined, HolderOutlined, CalendarOutlined,
  ArrowLeftOutlined, ArrowRightOutlined, EditOutlined, DeleteOutlined,
} from '@ant-design/icons';
import { KANBAN_COLUMNS, PRIORITY_CONFIG, TAG_CONFIG } from '../constants/taskConfig';
import { isOverdue, formatDueDate } from '../utils/dateUtils';

const { Text } = Typography;

const KanbanBoard = memo(function KanbanBoard({
  tasks,
  tagFilter,
  onTagClick,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onAddTaskInColumn,
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Memoize grouping by column status
  const groupedTasks = useMemo(() => {
    const groups = { pending: [], in_progress: [], completed: [] };
    for (const task of tasks) {
      if (groups[task.status]) groups[task.status].push(task);
      else groups.pending.push(task);
    }
    return groups;
  }, [tasks]);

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
    if (id) onMoveTask(id, targetColKey);
  };

  return (
    <Row gutter={[16, 16]} align="stretch">
      {KANBAN_COLUMNS.map((col, colIndex) => {
        const colTasks = groupedTasks[col.key] || [];
        const isOver = dragOverCol === col.key;

        return (
          <Col xs={24} md={8} key={col.key}>
            <div
              onDragOver={(e) => handleDragOver(e, col.key)}
              onDragLeave={(e) => handleDragLeave(e, col.key)}
              onDrop={(e) => handleDrop(e, col.key)}
              style={{
                background: isOver ? col.bgTint : '#111827',
                borderRadius: 14,
                padding: 14,
                minHeight: 460,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                border: isOver ? `2px dashed ${col.dropBorder}` : '1px solid rgba(255,255,255,0.08)',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Column Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, padding: '2px 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: col.accent, display: 'inline-block' }} />
                  <Text strong style={{ fontSize: 14, color: '#f8fafc' }}>{col.title}</Text>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '1px 8px',
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.08)',
                      color: '#cbd5e1',
                    }}
                  >
                    {colTasks.length}
                  </span>
                </div>
                <Tooltip title={`Add task to ${col.title}`}>
                  <Button
                    type="text"
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => onAddTaskInColumn(col.key)}
                    style={{ color: '#94a3b8' }}
                  />
                </Tooltip>
              </div>

              {/* Cards */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {colTasks.length === 0 ? (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px dashed rgba(255,255,255,0.12)',
                      borderRadius: 10,
                      padding: 24,
                      color: '#64748b',
                      fontSize: 12,
                      textAlign: 'center',
                    }}
                  >
                    {isOver ? 'Drop task here' : `No tasks in ${col.title}`}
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
                          background: '#1e293b',
                          borderRadius: 10,
                          padding: '12px 14px',
                          border: '1px solid rgba(255,255,255,0.07)',
                          borderLeft: `4px solid ${prio.color}`,
                          boxShadow: isDragging ? '0 10px 24px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.2)',
                          opacity: isDragging ? 0.5 : task.status === 'completed' ? 0.72 : 1,
                          cursor: 'grab',
                          transition: 'transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease',
                        }}
                      >
                        {/* Top row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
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
                          <HolderOutlined style={{ color: '#475569', fontSize: 14 }} />
                        </div>

                        {/* Title */}
                        <Text
                          strong
                          delete={task.status === 'completed'}
                          style={{ fontSize: 14, color: '#f1f5f9', display: 'block', marginBottom: 4 }}
                        >
                          {task.title}
                        </Text>

                        {/* Description */}
                        {task.description && (
                          <Text type="secondary" style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 8, lineHeight: 1.45 }}>
                            {task.description.length > 90 ? `${task.description.substring(0, 90)}...` : task.description}
                          </Text>
                        )}

                        {/* Category Tags */}
                        {Array.isArray(task.tags) && task.tags.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                            {task.tags.map((tag) => {
                              const cfg = TAG_CONFIG[tag];
                              if (!cfg) return null;
                              const isActiveTag = tagFilter === tag;
                              return (
                                <span
                                  key={tag}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onTagClick(isActiveTag ? 'all' : tag);
                                  }}
                                  title={`Filter by ${cfg.label}`}
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    padding: '1px 7px',
                                    borderRadius: 10,
                                    cursor: 'pointer',
                                    color: cfg.color,
                                    background: cfg.bg,
                                    border: `1px solid ${isActiveTag ? cfg.color : cfg.border}`,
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
                            <span
                              style={{
                                fontSize: 11,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                color: task.status !== 'completed' && isOverdue(task.due_date) ? '#f87171' : '#94a3b8',
                                background: task.status !== 'completed' && isOverdue(task.due_date) ? 'rgba(248,113,113,0.14)' : 'rgba(255,255,255,0.05)',
                                padding: '2px 8px',
                                borderRadius: 6,
                                fontWeight: 500,
                              }}
                            >
                              <CalendarOutlined /> {formatDueDate(task.due_date)}
                              {task.status !== 'completed' && isOverdue(task.due_date) && ' • Overdue'}
                            </span>
                          </div>
                        )}

                        {/* Footer */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: 8,
                            marginTop: 4,
                            borderTop: '1px solid rgba(255,255,255,0.06)',
                          }}
                        >
                          <Space size={2}>
                            {prevCol && (
                              <Tooltip title={`Move to ${prevCol.title}`}>
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<ArrowLeftOutlined style={{ fontSize: 12 }} />}
                                  onClick={() => onMoveTask(task.id, prevCol.key)}
                                  style={{ color: '#94a3b8' }}
                                />
                              </Tooltip>
                            )}
                            {nextCol && (
                              <Tooltip title={`Move to ${nextCol.title}`}>
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<ArrowRightOutlined style={{ fontSize: 12 }} />}
                                  onClick={() => onMoveTask(task.id, nextCol.key)}
                                  style={{ color: '#94a3b8' }}
                                />
                              </Tooltip>
                            )}
                          </Space>
                          <Space size={2}>
                            <Tooltip title="Edit">
                              <Button type="text" size="small" icon={<EditOutlined style={{ color: '#94a3b8', fontSize: 13 }} />} onClick={() => onEditTask(task)} />
                            </Tooltip>
                            <Popconfirm
                              title="Delete this task?"
                              description={`"${task.title}" will be permanently deleted.`}
                              onConfirm={() => onDeleteTask(task.id)}
                              okText="Delete"
                              okType="danger"
                            >
                              <Tooltip title="Delete">
                                <Button type="text" size="small" icon={<DeleteOutlined style={{ color: '#f87171', fontSize: 13 }} />} />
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
  );
});

export default KanbanBoard;
