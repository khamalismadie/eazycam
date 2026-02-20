import React from 'react'

interface SidebarProps {
  activeTab: 'devices' | 'preview' | 'settings'
  onTabChange: (tab: 'devices' | 'preview' | 'settings') => void
  deviceCount: number
}

export default function Sidebar({ activeTab, onTabChange, deviceCount }: SidebarProps) {
  const tabs = [
    { id: 'devices', icon: '📱', label: 'Devices', badge: deviceCount },
    { id: 'preview', icon: '📷', label: 'Preview' },
    { id: 'settings', icon: '⚙️', label: 'Settings' }
  ] as const

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="nav-badge">{tab.badge}</span>
            )}
          </button>
        ))}
      </nav>
      
      <div className="sidebar-footer">
        <div className="version">v1.0.0</div>
      </div>
    </aside>
  )
}
