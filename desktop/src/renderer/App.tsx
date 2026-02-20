import { useState, useEffect, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import PreviewPanel from './components/PreviewPanel'
import DevicePanel from './components/DevicePanel'
import SettingsPanel from './components/SettingsPanel'
import PairingModal from './components/PairingModal'
import { useIPC } from './hooks/useIPC'

interface Device {
  id: string
  name: string
  model: string
  cameras: { id: string; name: string }[]
}

type Tab = 'devices' | 'preview' | 'settings'

function App() {
  const [connected, setConnected] = useState(false)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [devices, setDevices] = useState<Device[]>([])
  const [activeDevice, setActiveDevice] = useState<Device | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('devices')
  const [isPairing, setIsPairing] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [serverUrl, setServerUrl] = useState<string>('')

  const {
    onDeviceConnected,
    onDeviceDisconnected,
    onPairingSuccess,
    onStreamStarted,
    onStreamStopped
  } = useIPC()

  // Initialize socket connection
  useEffect(() => {
    const initSocket = async () => {
      const url = await window.eazycam.getServerUrl()
      setServerUrl(url)
      
      const newSocket = io(url, {
        transports: ['websocket', 'polling']
      })

      newSocket.on('connect', () => {
        console.log('Connected to EazyCam server')
        setConnected(true)
      })

      newSocket.on('disconnect', () => {
        console.log('Disconnected from EazyCam server')
        setConnected(false)
      })

      // QR Code generated
      newSocket.on('qr-generated', (data) => {
        setQrCode(data.qrCodeUrl)
      })

      // Device paired
      newSocket.on('device-paired', (data) => {
        console.log('Device paired:', data)
        setIsPairing(false)
      })

      // Device connected
      newSocket.on('device-connected', (data: Device) => {
        setDevices(prev => [...prev, data])
        if (!activeDevice) {
          setActiveDevice(data)
        }
      })

      // Device disconnected
      newSocket.on('device-disconnected', (data: { deviceId: string }) => {
        setDevices(prev => prev.filter(d => d.id !== data.deviceId))
        if (activeDevice?.id === data.deviceId) {
          setActiveDevice(null)
          setIsStreaming(false)
        }
      })

      // Stream events
      newSocket.on('stream-started', () => setIsStreaming(true))
      newSocket.on('stream-stopped', () => setIsStreaming(false))

      setSocket(newSocket)
    }

    initSocket()

    return () => {
      socket?.disconnect()
    }
  }, [])

  const handlePairDevice = useCallback(() => {
    setIsPairing(true)
    socket?.emit('request-qr')
  }, [socket])

  const handleDisconnectDevice = useCallback((deviceId: string) => {
    socket?.emit('disconnect-device', { deviceId })
    setDevices(prev => prev.filter(d => d.id !== deviceId))
    if (activeDevice?.id === deviceId) {
      setActiveDevice(null)
    }
  }, [socket, activeDevice])

  const handleStartStreaming = useCallback((deviceId: string) => {
    socket?.emit('start-streaming', { deviceId })
    setIsStreaming(true)
  }, [socket])

  const handleStopStreaming = useCallback(() => {
    socket?.emit('stop-streaming')
    setIsStreaming(false)
  }, [socket])

  const handleClose = useCallback(() => {
    window.eazycam.closeWindow()
  }, [])

  const handleMinimize = useCallback(() => {
    window.eazycam.minimizeWindow()
  }, [])

  const handleMaximize = useCallback(() => {
    window.eazycam.maximizeWindow()
  }, [])

  return (
    <div className="app">
      <Header 
        connected={connected}
        onMinimize={handleMinimize}
        onMaximize={handleMaximize}
        onClose={handleClose}
      />
      
      <div className="app-body">
        <Sidebar 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          deviceCount={devices.length}
        />
        
        <main className="main-content">
          {activeTab === 'devices' && (
            <DevicePanel
              devices={devices}
              activeDevice={activeDevice}
              onPairDevice={handlePairDevice}
              onDisconnectDevice={handleDisconnectDevice}
              onSelectDevice={setActiveDevice}
              onStartStreaming={handleStartStreaming}
              onStopStreaming={handleStopStreaming}
              isStreaming={isStreaming}
            />
          )}
          
          {activeTab === 'preview' && (
            <PreviewPanel
              device={activeDevice}
              isStreaming={isStreaming}
              onStartStreaming={() => activeDevice && handleStartStreaming(activeDevice.id)}
              onStopStreaming={handleStopStreaming}
            />
          )}
          
          {activeTab === 'settings' && (
            <SettingsPanel />
          )}
        </main>
      </div>

      {isPairing && (
        <PairingModal
          qrCode={qrCode}
          serverUrl={serverUrl}
          onClose={() => setIsPairing(false)}
        />
      )}
    </div>
  )
}

export default App
