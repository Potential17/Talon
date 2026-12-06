// ============================================
// src/components/Navbar.jsx — Dark Navbar + Color Palette Picker
// ============================================
import { memo } from 'react';
import {
  Button, Tooltip, Badge, Divider, Dropdown, Avatar, Popover, ColorPicker, Space, Typography,
} from 'antd';
import {
  ThunderboltFilled, AppstoreOutlined, UnorderedListOutlined,
  BellOutlined, ReloadOutlined, UserOutlined, SettingOutlined,
  LogoutOutlined, BgColorsOutlined, CheckOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { ACCENT_PRESETS } from '../constants/taskConfig';
import { hexToRgba } from '../utils/dateUtils';

const { Text } = Typography;

const Navbar = memo(function Navbar({
  viewMode,
  onViewModeChange,
  highPriorityCount,
  loading,
  onRefresh,
  accentColor,
  onAccentChange,
}) {
  const paletteContent = (
    <div style={{ width: 240 }}>
      <Text strong style={{ display: 'block', marginBottom: 10, fontSize: 13 }}>
        🎨 Theme Accent Color
      </Text>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, marginBottom: 14 }}>
        {ACCENT_PRESETS.map((preset) => {
          const isSelected = accentColor.toLowerCase() === preset.color.toLowerCase();
          return (
            <Tooltip title={preset.name} key={preset.name}>
              <button
                type="button"
                onClick={() => onAccentChange(preset.color)}
                aria-label={`Select ${preset.name} accent`}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: preset.color,
                  border: isSelected ? '2px solid #ffffff' : '2px solid transparent',
                  boxShadow: isSelected ? `0 0 0 2px ${preset.color}` : 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.15s ease',
                }}
              >
                {isSelected && <CheckOutlined style={{ color: '#fff', fontSize: 12 }} />}
              </button>
            </Tooltip>
          );
        })}
      </div>

      <Divider style={{ margin: '10px 0' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text type="secondary" style={{ fontSize: 12 }}>Custom Color</Text>
        <Space size={8}>
          <ColorPicker
            value={accentColor}
            onChange={(color) => onAccentChange(color.toHexString())}
            size="small"
            showText
          />
        </Space>
      </div>
    </div>
  );

  return (
    <header
      style={{
        background: 'rgba(15, 23, 42, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '0 28px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Left: Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: `linear-gradient(135deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.72)} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 14px ${hexToRgba(accentColor, 0.45)}`,
          }}
        >
          <ThunderboltFilled style={{ color: '#fff', fontSize: 18 }} />
        </div>
        <div>
          <div style={{ color: '#f8fafc', fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
            TaskFlow
          </div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            Dark Workspace
          </div>
        </div>
      </div>

      {/* Center: Board / Table switcher */}
      <nav
        style={{
          display: 'flex',
          gap: 4,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 10,
          padding: 4,
        }}
      >
        {[
          { icon: <AppstoreOutlined />, label: 'Board', mode: 'board' },
          { icon: <UnorderedListOutlined />, label: 'Table', mode: 'table' },
        ].map((item) => {
          const active = viewMode === item.mode;
          return (
            <div
              key={item.label}
              onClick={() => onViewModeChange(item.mode)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 16px',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 500,
                transition: 'all 0.2s',
                color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                background: active ? hexToRgba(accentColor, 0.28) : 'transparent',
                boxShadow: active ? `inset 0 0 0 1px ${hexToRgba(accentColor, 0.5)}` : 'none',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      {/* Right: Color Palette + Actions + Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Popover content={paletteContent} trigger="click" placement="bottomRight">
          <Tooltip title="Customize theme color">
            <Button
              type="text"
              icon={<BgColorsOutlined style={{ color: accentColor }} />}
              style={{
                background: hexToRgba(accentColor, 0.14),
                border: `1px solid ${hexToRgba(accentColor, 0.35)}`,
                color: '#f8fafc',
                height: 36,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                paddingInline: 10,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Theme
            </Button>
          </Tooltip>
        </Popover>

        <Tooltip title="High priority tasks">
          <Badge count={highPriorityCount} size="small" offset={[-4, 4]}>
            <Button type="text" icon={<BellOutlined />} style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }} />
          </Badge>
        </Tooltip>

        <Tooltip title="Refresh data">
          <Button type="text" icon={<ReloadOutlined spin={loading} />} onClick={onRefresh} style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, width: 36, height: 36, borderRadius: 8 }} />
        </Tooltip>

        <Divider type="vertical" style={{ height: 24, borderColor: 'rgba(255,255,255,0.12)', margin: '0 4px' }} />

        <Dropdown
          menu={{
            items: [
              { key: '1', icon: <UserOutlined />, label: 'Profile' },
              { key: '2', icon: <SettingOutlined />, label: 'Settings' },
              { type: 'divider' },
              { key: '3', icon: <LogoutOutlined />, label: 'Sign Out', danger: true },
            ],
          }}
          trigger={['click']}
          placement="bottomRight"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '4px 8px 4px 4px', borderRadius: 10 }}>
            <Avatar size={32} style={{ background: accentColor, fontWeight: 700, fontSize: 13 }}>
              SP
            </Avatar>
            <div style={{ lineHeight: 1.3 }}>
              <div style={{ color: '#f8fafc', fontSize: 13, fontWeight: 600 }}>Shashwat</div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>{dayjs().format('ddd, MMM D')}</div>
            </div>
          </div>
        </Dropdown>
      </div>
    </header>
  );
});

export default Navbar;
