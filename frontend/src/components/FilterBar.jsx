// ============================================
// src/components/FilterBar.jsx — Search & Filters Toolbar
// ============================================
import { memo } from 'react';
import { Card, Row, Col, Input, Segmented, Select, Popconfirm, Button } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';

const FilterBar = memo(function FilterBar({
  viewMode,
  searchText,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  tagFilter,
  onTagFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  stats,
  onClearCompleted,
}) {
  return (
    <Card
      size="small"
      style={{ marginBottom: 20, borderRadius: 12, background: '#111827', border: '1px solid rgba(255,255,255,0.08)' }}
      styles={{ body: { padding: '12px 16px' } }}
    >
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} sm={viewMode === 'table' ? 7 : 12}>
          <Input
            placeholder="Search tasks..."
            prefix={<SearchOutlined style={{ color: '#64748b' }} />}
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            allowClear
            style={{ borderRadius: 8 }}
          />
        </Col>

        {viewMode === 'table' && (
          <Col xs={24} sm={10}>
            <Segmented
              block
              value={statusFilter}
              onChange={onStatusFilterChange}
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
            <Select
              value={tagFilter}
              onChange={onTagFilterChange}
              style={{ width: 135 }}
              options={[
                { value: 'all',      label: 'All Tags' },
                { value: 'work',     label: '🔵 Work' },
                { value: 'personal', label: '🟢 Personal' },
                { value: 'bug',      label: '🔴 Bug' },
                { value: 'feature',  label: '🟣 Feature' },
                { value: 'epic',     label: '🩷 Epic' },
              ]}
            />
            <Select
              value={priorityFilter}
              onChange={onPriorityFilterChange}
              style={{ width: 140 }}
              options={[
                { value: 'all',    label: 'All Priorities' },
                { value: 'high',   label: '🔴 High' },
                { value: 'medium', label: '🟡 Medium' },
                { value: 'low',    label: '🔵 Low' },
              ]}
            />
            {stats.completed > 0 && (
              <Popconfirm
                title="Clear completed tasks?"
                description={`Delete ${stats.completed} completed task(s)?`}
                onConfirm={onClearCompleted}
                okText="Clear All"
                okType="danger"
              >
                <Button icon={<ClearOutlined />} danger size="middle" style={{ borderRadius: 8 }}>
                  Clear Done
                </Button>
              </Popconfirm>
            )}
          </div>
        </Col>
      </Row>
    </Card>
  );
});

export default FilterBar;
