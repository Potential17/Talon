// ============================================
// src/components/EditTaskModal.jsx — Task Edit Modal
// ============================================
import { useState, useEffect } from 'react';
import { Modal, Space, Typography, Input, Select, DatePicker, Row, Col, message } from 'antd';
import dayjs from 'dayjs';
import { TAG_OPTIONS } from '../constants/taskConfig';

const { Text } = Typography;
const { TextArea } = Input;

export default function EditTaskModal({ task, onCancel, onSave }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    tags: [],
    due_date: null,
  });

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        status: task.status,
        tags: Array.isArray(task.tags) ? task.tags : [],
        due_date: task.due_date ? dayjs(task.due_date) : null,
      });
    }
  }, [task]);

  const handleOk = () => {
    if (!form.title.trim()) {
      message.warning('Task title cannot be empty');
      return;
    }
    onSave(task.id, {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      tags: form.tags || [],
      due_date: form.due_date ? form.due_date.format('YYYY-MM-DD') : null,
    });
  };

  return (
    <Modal
      title={<span style={{ fontWeight: 700 }}>✏️ Edit Task</span>}
      open={task !== null}
      onOk={handleOk}
      onCancel={onCancel}
      okText="Save Changes"
      width={540}
      styles={{ body: { paddingTop: 16 } }}
    >
      {task && (
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Title *</Text>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={200}
              showCount
              size="large"
              style={{ borderRadius: 8 }}
            />
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Description</Text>
            <TextArea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              maxLength={1000}
              showCount
              style={{ borderRadius: 8 }}
            />
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Tags</Text>
            <Select
              mode="multiple"
              allowClear
              placeholder="Select tags"
              value={form.tags}
              onChange={(v) => setForm({ ...form, tags: v })}
              style={{ width: '100%' }}
              options={TAG_OPTIONS}
            />
          </div>
          <Row gutter={12}>
            <Col span={8}>
              <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Status</Text>
              <Select
                value={form.status}
                onChange={(v) => setForm({ ...form, status: v })}
                style={{ width: '100%' }}
                options={[
                  { value: 'pending',     label: '◷ To Do' },
                  { value: 'in_progress', label: '⚡ In Progress' },
                  { value: 'completed',   label: '✓ Done' },
                ]}
              />
            </Col>
            <Col span={8}>
              <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Priority</Text>
              <Select
                value={form.priority}
                onChange={(v) => setForm({ ...form, priority: v })}
                style={{ width: '100%' }}
                options={[
                  { value: 'high',   label: '🔴 High' },
                  { value: 'medium', label: '🟡 Medium' },
                  { value: 'low',    label: '🔵 Low' },
                ]}
              />
            </Col>
            <Col span={8}>
              <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>Due Date</Text>
              <DatePicker
                value={form.due_date}
                onChange={(v) => setForm({ ...form, due_date: v })}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>
        </Space>
      )}
    </Modal>
  );
}
