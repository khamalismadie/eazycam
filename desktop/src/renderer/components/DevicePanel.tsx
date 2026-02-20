import React from 'react'

interface Device {
  id: string
  name: string
  model: string
  cameras: { id: string; name: string }[]
}

interface DevicePanelProps {
  devices: Device[]
  activeDevice: Device | null
  onPairDevice: () => void
  onDisconnectDevice: (deviceId: string) => void
  onSelectDevice: (device: Device) => void
  onStartStreaming: (deviceId: string) => void
  onStopStreaming: () => void
  isStreaming: boolean
}

export default function DevicePanel({
  devices,
  activeDevice,
  onPairDevice,
  onDisconnectDevice,
  onSelectDevice,
  onStartStreaming,
  onStopStreaming,
  isStreaming
}: DevicePanelProps) {
  return (
    <div className="device-panel">
      <div className="panel-header">
        <h2>Devices</h2>
        <button className="btn-primary" onClick={onPairDevice}>
          <span>+</span> Add Device
        </button>
      </div>

      <div className="device-list">
        {devices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📱</div>
            <h3>No devices connected</h3>
            <p>Connect your phone to get started</p>
            <button className="btn-primary" onClick={onPairDevice}>
              Scan QR Code
            </button>
          </div>
        ) : (
          devices.map((device) => (
            <div
              key={device.id}
              className={`device-card ${activeDevice?.id === device.id ? 'active' : ''}`}
              onClick={() => onSelectDevice(device)}
            >
              <div className="device-header">
                <div className="device-icon">
                  {device.model.includes('iPhone') ? '🍎' : '🤖'}
                </div>
                <div className="device-info">
                  <h4>{device.name}</h4>
                  <span className="device-model">{device.model}</span>
                </div>
                <div className={`device-status ${device.cameras.length > 0 ? 'ready' : 'offline'}`}>
                  {device.cameras.length > 0 ? 'Ready' : 'Offline'}
                </div>
              </div>
              
              {device.cameras.length > 0 && (
                <div className="camera-list">
                  {device.cameras.map((camera) => (
                    <div key={camera.id} className="camera-item">
                      <span>📷</span>
                      <span>{camera.name}</span>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="device-actions">
                {activeDevice?.id === device.id && (
                  <>
                    {isStreaming ? (
                      <button className="btn-stop" onClick={(e) => { e.stopPropagation(); onStopStreaming() }}>
                        ⏹ Stop
                      </button>
                    ) : (
                      <button className="btn-start" onClick={(e) => { e.stopPropagation(); onStartStreaming(device.id) }}>
                        📷 Start Camera
                      </button>
                    )}
                    <button 
                      className="btn-disconnect" 
                      onClick={(e) => { e.stopPropagation(); onDisconnectDevice(device.id) }}
                    >
                      Disconnect
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
