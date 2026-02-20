import React, { useState, useEffect } from 'react'

interface Settings {
  autoConnect: boolean
  startOnBoot: boolean
  showNotifications: boolean
  videoQuality: '720p' | '1080p' | '1440p' | '4k'
  frameRate: 24 | 30 | 60
  backgroundBlur: boolean
  keepStreaming: boolean
  virtualCamera: 'disabled' | 'obs' | 'custom'
  hotkeys: Record<string, string>
}

interface VirtualCameraInfo {
  name: string
  isAvailable: boolean
  type: 'obs' | 'custom' | 'none'
}

export default function SettingsPanel() {
  const [settings, setSettings] = useState<Settings>({
    autoConnect: false,
    startOnBoot: false,
    showNotifications: true,
    videoQuality: '1080p',
    frameRate: 30,
    backgroundBlur: false,
    keepStreaming: true,
    virtualCamera: 'disabled',
    hotkeys: {
      toggleCamera: 'Cmd+Shift+C',
      toggleMic: 'Cmd+Shift+M',
      screenshot: 'Cmd+Shift+S'
    }
  })

  const [virtualCamera, setVirtualCamera] = useState<VirtualCameraInfo>({
    name: 'Checking...',
    isAvailable: false,
    type: 'none'
  })

  const [saving, setSaving] = useState(false)

  // Load settings on mount
  useEffect(() => {
    loadSettings()
    checkVirtualCamera()
  }, [])

  const loadSettings = async () => {
    const saved = await window.eazycam.loadSettings()
    if (saved && Object.keys(saved).length > 0) {
      setSettings(prev => ({ ...prev, ...saved }))
    }
  }

  const checkVirtualCamera = async () => {
    // This would be an IPC call in production
    const info: VirtualCameraInfo = {
      name: 'OBS Virtual Camera',
      isAvailable: false,
      type: 'none'
    }
    setVirtualCamera(info)
  }

  const handleSave = async () => {
    setSaving(true)
    await window.eazycam.saveSettings(settings)
    setTimeout(() => setSaving(false), 500)
  }

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const updateHotkey = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      hotkeys: { ...prev.hotkeys, [key]: value }
    }))
  }

  return (
    <div className="settings-panel">
      <div className="panel-header">
        <h2>Settings</h2>
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="settings-content">
        {/* General Settings */}
        <section className="settings-section">
          <h3>General</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label>Auto-connect</label>
              <p>Automatically connect when device is available</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.autoConnect}
                onChange={(e) => updateSetting('autoConnect', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Start on boot</label>
              <p>Launch EazyCam when you log in</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.startOnBoot}
                onChange={(e) => updateSetting('startOnBoot', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Notifications</label>
              <p>Show notifications for device events</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.showNotifications}
                onChange={(e) => updateSetting('showNotifications', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        {/* Video Settings */}
        <section className="settings-section">
          <h3>Video</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label>Quality</label>
              <p>Higher quality uses more bandwidth</p>
            </div>
            <select
              value={settings.videoQuality}
              onChange={(e) => updateSetting('videoQuality', e.target.value as Settings['videoQuality'])}
            >
              <option value="720p">720p (HD)</option>
              <option value="1080p">1080p (Full HD)</option>
              <option value="1440p">1440p (2K)</option>
              <option value="4k">4K (Ultra HD)</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Frame Rate</label>
              <p>Smoothness of video</p>
            </div>
            <select
              value={settings.frameRate}
              onChange={(e) => updateSetting('frameRate', Number(e.target.value) as Settings['frameRate'])}
            >
              <option value={24}>24 FPS (Cinematic)</option>
              <option value={30}>30 FPS (Standard)</option>
              <option value={60}>60 FPS (Smooth)</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Background Blur</label>
              <p>Blur your background in video calls</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.backgroundBlur}
                onChange={(e) => updateSetting('backgroundBlur', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Keep Streaming</label>
              <p>Continue streaming when app is in background</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.keepStreaming}
                onChange={(e) => updateSetting('keepStreaming', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        {/* Virtual Camera */}
        <section className="settings-section">
          <h3>Virtual Camera</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label>Virtual Camera Output</label>
              <p>
                {virtualCamera.isAvailable 
                  ? `Available: ${virtualCamera.name}`
                  : 'Install OBS Studio to enable'
                }
              </p>
            </div>
            <select
              value={settings.virtualCamera}
              onChange={(e) => updateSetting('virtualCamera', e.target.value as Settings['virtualCamera'])}
              disabled={!virtualCamera.isAvailable}
            >
              <option value="disabled">Disabled</option>
              <option value="obs" disabled={virtualCamera.type !== 'obs'}>OBS Virtual Camera</option>
              <option value="custom" disabled={virtualCamera.type !== 'custom'}>Custom Device</option>
            </select>
          </div>

          {!virtualCamera.isAvailable && (
            <div className="info-box">
              <p className="info-title">💡 How to enable virtual camera:</p>
              <ol className="info-list">
                <li>Download <a href="https://obsproject.com" target="_blank" rel="noopener">OBS Studio</a></li>
                <li>Install and open OBS</li>
                <li>Click "Start Virtual Camera"</li>
                <li>Select OBS Virtual Camera in your video apps</li>
              </ol>
            </div>
          )}
        </section>

        {/* Hotkeys */}
        <section className="settings-section">
          <h3>Hotkeys</h3>
          
          {Object.entries(settings.hotkeys).map(([key, value]) => (
            <div key={key} className="setting-item">
              <div className="setting-info">
                <label>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
                <p>Customize this hotkey</p>
              </div>
              <input
                type="text"
                value={value}
                className="hotkey-input"
                onChange={(e) => updateHotkey(key, e.target.value)}
              />
            </div>
          ))}
        </section>

        {/* About */}
        <section className="settings-section">
          <h3>About</h3>
          <div className="about-info">
            <p><strong>EazyCam</strong> v1.0.0</p>
            <p>Turn your phone into a professional webcam</p>
            <a href="#" onClick={(e) => {
              e.preventDefault()
              // Would open virtual camera instructions
            }}>
              Virtual Camera Setup Guide
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
