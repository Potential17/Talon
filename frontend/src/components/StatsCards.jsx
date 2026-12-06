// ============================================
// src/components/StatsCards.jsx — KPI Cards + Progress Bar
// ============================================
import { memo } from 'react';
import { Row, Col, Card, Progress, Typography } from 'antd';
import {
  DashboardOutlined, ClockCircleOutlined, SyncOutlined,
  TrophyOutlined, RocketOutlined,
} from '@ant-design/icons';
import { hexToRgba } from '../utils/dateUtils';

const { Text } = Typography;

const StatsCards = memo(function StatsCards({ stats, accentColor }) {
  const cards = [
    { title: 'Total Tasks', value: stats.total,           icon: <DashboardOutlined />,   color: accentColor, bg: hexToRgba(accentColor, 0.15) },
    { title: 'To Do',       value: stats.pending,         icon: <ClockCircleOutlined />, color: '#818cf8',   bg: 'rgba(129, 140, 248, 0.15)' },
    { title: 'In Progress', value: stats.inProgress || 0, icon: <SyncOutlined />,        color: '#fbbf24',   bg: 'rgba(251, 191, 36, 0.15)' },
    { title: 'Completed',   value: stats.completed,       icon: <TrophyOutlined />,      color: '#34d399',   bg: 'rgba(52, 211, 153, 0.15)' },
  ];

  return (
    <>
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {cards.map((item) => (
          <Col xs={12} sm={6} key={item.title}>
            <Card
              size="small"
              hoverable
              style={{ borderRadius: 12, background: '#111827', border: '1px solid rgba(255,255,255,0.08)' }}
              styles={{ body: { padding: '16px 20px' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#f8fafc', lineHeight: 1 }}>{item.value}</div>
                </div>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: item.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    color: item.color,
                  }}
                >
                  {item.icon}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {stats.total > 0 && (
        <Card
          size="small"
          style={{ borderRadius: 12, background: '#111827', border: '1px solid rgba(255,255,255,0.08)', marginBottom: 20 }}
          styles={{ body: { padding: '12px 20px' } }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>
              <RocketOutlined style={{ marginRight: 6, color: accentColor }} />Overall Progress
            </Text>
            <Text style={{ fontSize: 13, fontWeight: 700, color: stats.completionRate === 100 ? '#34d399' : accentColor }}>
              {stats.completionRate}%
            </Text>
          </div>
          <Progress
            percent={stats.completionRate}
            showInfo={false}
            strokeColor={stats.completionRate === 100 ? '#10b981' : accentColor}
            trailColor="rgba(255,255,255,0.08)"
            size={['100%', 8]}
            style={{ marginBottom: 0 }}
          />
        </Card>
      )}
    </>
  );
});

export default StatsCards;
