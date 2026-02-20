import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'

// IPC channel types
interface EazyCamIPC {
  // App info
  getAppVersion: () => Promise<string>
  getServerUrl: () => Promise<string>
  
  // Window controls
  minimizeWindow: () => Promise<void>
  maximizeWindow: () => Promise<void>
  closeWindow: () => Promise<void>
  
  // Camera controls
  startStreaming: (deviceId: string) => Promise<void>
  stopStreaming: () => Promise<void>
  switchCamera: (cameraId: string) => Promise<void>
  
  // Settings
  saveSettings: (settings: Record<string, unknown>) => Promise<boolean>
  loadSettings: () => Promise<Record<string, unknown>>
}

declare global {
  interface Window {
    eazycam: EazyCamIPC
  }
}

// Expose protected API
contextBridge.exposeInMainWorld('eazycam', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getServerUrl: () => ipcRenderer.invoke('get-server-url'),
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),
  startStreaming: (deviceId: string) => ipcRenderer.invoke('start-streaming', deviceId),
  stopStreaming: () => ipcRenderer.invoke('stop-streaming'),
  switchCamera: (cameraId: string) => ipcRenderer.invoke('switch-camera', cameraId),
  saveSettings: (settings: Record<string, unknown>) => ipcRenderer.invoke('save-settings', settings),
  loadSettings: () => ipcRenderer.invoke('load-settings')
})

// Event listeners
export function onDeviceConnected(callback: (data: any) => void) {
  ipcRenderer.on('device-connected', (_, data) => callback(data))
}

export function onDeviceDisconnected(callback: (data: any) => void) {
  ipcRenderer.on('device-disconnected', (_, data) => callback(data))
}

export function onPairingSuccess(callback: (data: any) => void) {
  ipcRenderer.on('pairing-success', (_, data) => callback(data))
}

export function onStreamStarted(callback: (data: any) => void) {
  ipcRenderer.on('stream-started', (_, data) => callback(data))
}

export function onStreamStopped(callback: () => void) {
  ipcRenderer.on('stream-stopped', () => callback())
}

export function onVideoFramePreview(callback: (data: { frame: Buffer }) => void) {
  ipcRenderer.on('video-frame-preview', (_, data) => callback(data))
}

export function removeAllListeners() {
  ipcRenderer.removeAllListeners('device-connected')
  ipcRenderer.removeAllListeners('device-disconnected')
  ipcRenderer.removeAllListeners('pairing-success')
  ipcRenderer.removeAllListeners('stream-started')
  ipcRenderer.removeAllListeners('stream-stopped')
  ipcRenderer.removeAllListeners('video-frame-preview')
}
