// ============================================
// src/components/CreateTaskCard.jsx — New Task Form
// ============================================
import { useState, useEffect } from 'react';
import { Card, Typography, Button, Space, Input, Select, DatePicker, Row, Col, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { TAG_OPTIONS } from '../constants/taskConfig';
import { hexToRgba } from '../utils/dateUtils';

const { Title } = Typography;
const { TextArea } = Input;

export default function CreateTaskCard({ open, initialStatus, accentColor, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState(initialStatus || 'pending');
  const [tags, setTags] = useState([]);
  const [dueDate, setDueDate] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setStatus(initialStatus || 'pending');
  }, [initialStatus]);

  if (!open) return null;

  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('pending');
    setTags([]);
    setDueDate(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      message.warning('Please enter a task title');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        tags,
      };
      if (dueDate) payload.due_date = dueDate.format('YYYY-MM-DD');
      await onCreate(payload);
      resetAndClose();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      style={{
        marginBottom: 20,
        borderRadius: 12,
        background: '#111827',
        border: `1px solid ${hexToRgba(accentColor, 0.4)}`,
        boxShadow: `0 6px 20px ${hexToRgba(accentColor, 0.14)}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <Title level={5} style={{ margin: 0, fontWeight: 700, color: '#f8fafc' }}>
          <PlusOutlined style={{ marginRight: 8, color: accentColor }} />Create New Task
        </Title>
        <Button type="text" size="small" onClick={resetAndClose}>✕ Close</Button>
      </div>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Input
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onPressEnter={handleSubmit}
          size="large"
          maxLength={200}
          showCount
          autoFocus
          style={{ borderRadius: 8 }}
        />
        <TextArea
          placeholder="Add a description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          maxLength={1000}
          showCount
          style={{ borderRadius: 8 }}
        />
        <Select
          mode="multiple"
          allowClear
          placeholder="Select tags (Work, Personal, Bug, Feature, Epic)"
          value={tags}
          onChange={setTags}
          style={{ width: '100%' }}
          options={TAG_OPTIONS}
        />
        <Row gutter={12} align="middle">
          <Col xs={24} sm={6}>
            <Select
              value={status}
              onChange={setStatus}
              style={{ width: '100%' }}
              options={[
                { value: 'pending',     label: '◷ To Do' },
                { value: 'in_progress', label: '⚡ In Progress' },
                { value: 'completed',   label: '✓ Done' },
              ]}
            />
          </Col>
          <Col xs={24} sm={6}>
            <Select
              value={priority}
              onChange={setPriority}
              style={{ width: '100%' }}
              options={[
                { value: 'high',   label: '🔴 High Priority' },
                { value: 'medium', label: '🟡 Medium Priority' },
                { value: 'low',    label: '🔵 Low Priority' },
              ]}
            />
          </Col>
          <Col xs={24} sm={6}>
            <DatePicker
              value={dueDate}
              onChange={setDueDate}
              placeholder="Due date"
              style={{ width: '100%' }}
              disabledDate={(c) => c && c < dayjs().startOf('day')}
            />
          </Col>
          <Col xs={24} sm={6}>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleSubmit}
                loading={submitting}
                style={{ borderRadius: 8, fontWeight: 600 }}
              >
                Create
              </Button>
              <Button onClick={resetAndClose} style={{ borderRadius: 8 }}>Cancel</Button>
            </Space>
          </Col>
        </Row>
      </Space>
    </Card>
  );
}
