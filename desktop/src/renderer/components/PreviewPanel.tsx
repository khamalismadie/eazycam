import React, { useRef, useEffect, useState } from 'react'

interface Device {
  id: string
  name: string
  model: string
  cameras: { id: string; name: string }[]
  streamUrl?: string
}

interface PreviewPanelProps {
  device: Device | null
  isStreaming: boolean
  onStartStreaming: () => void
  onStopStreaming: () => void
}

export default function PreviewPanel({ device, isStreaming, onStartStreaming, onStopStreaming }: PreviewPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoSource, setVideoSource] = useState<string | null>(null)
  const [showStats, setShowStats] = useState(true)
  const [stats, setStats] = useState({
    resolution: '1920x1080',
    fps: 30,
    latency: '~50ms'
  })

  // Update video source when stream URL changes
  useEffect(() => {
    if (device?.streamUrl && videoRef.current) {
      // For MJPEG stream
      videoRef.current.src = device.streamUrl
      videoRef.current.play().catch(err => {
        console.log('Video play error:', err)
      })
    }
  }, [device?.streamUrl])

  // Update stats periodically
  useEffect(() => {
    if (isStreaming) {
      const interval = setInterval(() => {
        setStats(prev => ({
          ...prev,
          fps: Math.floor(Math.random() * 5) + 28, // Simulated
          latency: `${Math.floor(Math.random() * 30) + 40}ms`
        }))
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isStreaming])

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <h2>Preview</h2>
        <div className="preview-controls">
          {device && (
            <span className="device-name">
              📱 {device.name}
            </span>
          )}
          {isStreaming && (
            <button 
              className="btn-icon"
              onClick={() => setShowStats(!showStats)}
              title="Toggle stats"
            >
              📊
            </button>
          )}
        </div>
      </div>

      <div className="preview-container">
        {device ? (
          isStreaming ? (
            <div className="video-wrapper">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="video-preview"
              />
              <div className="video-overlay">
                <div className="live-badge">
                  <span className="live-dot"></span>
                  LIVE
                </div>
              </div>
            </div>
          ) : (
            <div className="preview-placeholder">
              <div className="placeholder-content">
                <div className="placeholder-icon">📷</div>
                <h3>Camera not active</h3>
                <p>Start streaming to preview</p>
                <button className="btn-start-large" onClick={onStartStreaming}>
                  📷 Start Camera
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="preview-placeholder">
            <div className="placeholder-content">
              <div className="placeholder-icon">📱</div>
              <h3>No device selected</h3>
              <p>Connect a device to start streaming</p>
            </div>
          </div>
        )}
      </div>

      {/* Video Stats */}
      {isStreaming && showStats && (
        <div className="preview-stats">
          <div className="stat-row">
            <div className="stat-item">
              <span className="stat-label">Resolution</span>
              <span className="stat-value">{stats.resolution}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">FPS</span>
              <span className="stat-value">{stats.fps}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Latency</span>
              <span className="stat-value">{stats.latency}</span>
            </div>
          </div>
        </div>
      )}

      {/* Control Bar */}
      {isStreaming && (
        <div className="preview-control-bar">
          <button 
            className="control-btn danger"
            onClick={onStopStreaming}
          >
            <span className="btn-icon">⏹</span>
            Stop
          </button>
          
          <button className="control-btn secondary">
            <span className="btn-icon">🔄</span>
            Switch
          </button>
          
          <button className="control-btn secondary">
            <span className="btn-icon">📸</span>
            Screenshot
          </button>
          
          <button className="control-btn secondary">
            <span className="btn-icon">⚙️</span>
            Effects
          </button>
        </div>
      )}
    </div>
  )
}
