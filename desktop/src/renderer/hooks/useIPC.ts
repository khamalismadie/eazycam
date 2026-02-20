import { useEffect, useRef, useState, useCallback } from 'react'

interface IPCEventMap {
  'device-connected': (data: any) => void
  'device-disconnected': (data: any) => void
  'pairing-success': (data: any) => void
  'stream-started': (data: any) => void
  'stream-stopped': () => void
  'video-frame-preview': (data: { frame: Buffer }) => void
}

export function useIPC() {
  const [isInitialized, setIsInitialized] = useState(false)
  const listenersRef = useRef<Map<keyof IPCEventMap, (() => void)[]>>(new Map())

  const onDeviceConnected = useCallback((callback: IPCEventMap['device-connected']) => {
    window.addEventListener('device-connected', callback as EventListener)
    return () => window.removeEventListener('device-connected', callback as EventListener)
  }, [])

  const onDeviceDisconnected = useCallback((callback: IPCEventMap['device-disconnected']) => {
    window.addEventListener('device-disconnected', callback as EventListener)
    return () => window.removeEventListener('device-disconnected', callback as EventListener)
  }, [])

  const onPairingSuccess = useCallback((callback: IPCEventMap['pairing-success']) => {
    window.addEventListener('pairing-success', callback as EventListener)
    return () => window.removeEventListener('pairing-success', callback as EventListener)
  }, [])

  const onStreamStarted = useCallback((callback: IPCEventMap['stream-started']) => {
    window.addEventListener('stream-started', callback as EventListener)
    return () => window.removeEventListener('stream-started', callback as EventListener)
  }, [])

  const onStreamStopped = useCallback((callback: IPCEventMap['stream-stopped']) => {
    window.addEventListener('stream-stopped', callback as EventListener)
    return () => window.removeEventListener('stream-stopped', callback as EventListener)
  }, [])

  const onVideoFramePreview = useCallback((callback: IPCEventMap['video-frame-preview']) => {
    window.addEventListener('video-frame-preview', callback as EventListener)
    return () => window.removeEventListener('video-frame-preview', callback as EventListener)
  }, [])

  useEffect(() => {
    setIsInitialized(true)
  }, [])

  return {
    isInitialized,
    onDeviceConnected,
    onDeviceDisconnected,
    onPairingSuccess,
    onStreamStarted,
    onStreamStopped,
    onVideoFramePreview
  }
}
