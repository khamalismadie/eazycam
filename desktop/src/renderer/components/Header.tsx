import React from 'react'

interface HeaderProps {
  connected: boolean
  onMinimize: () => void
  onMaximize: () => void
  onClose: () => void
}

export default function Header({ connected, onMinimize, onMaximize, onClose }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect width="24" height="24" rx="6" fill="url(#gradient)" />
            <path d="M7 8h10M7 12h6M7 16h8" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="24" y2="24">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="logo-text">EazyCam</span>
        </div>
      </div>
      
      <div className="header-center">
        <div className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot" />
          <span className="status-text">{connected ? 'Connected' : 'Connecting...'}</span>
        </div>
      </div>
      
      <div className="header-right">
        <button className="window-btn minimize" onClick={onMinimize}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect y="5" width="12" height="2" fill="currentColor" />
          </svg>
        </button>
        <button className="window-btn maximize" onClick={onMaximize}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="1" y="1" width="10" height="10" stroke="currentColor" fill="none" strokeWidth="1.5" />
          </svg>
        </button>
        <button className="window-btn close" onClick={onClose}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M1 1l10 10M1 11L11 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  )
}
