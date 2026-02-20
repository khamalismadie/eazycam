// Enhanced Stream Handler with MJPEG Support
import { Server } from 'socket.io'
import { BrowserWindow } from 'electron'
import * as http from 'http'

interface StreamSession {
  deviceId: string
  ip: string
  port: number
  server: http.Server | null
  clients: Set<any>
  isActive: boolean
}

const streams: Map<string, StreamSession> = new Map()
const PORT_RANGE = { min: 9000, max: 9999 }

export function startVideoStream(io: Server, mainWindow: BrowserWindow | null) {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id)

    // Mobile device connects
    socket.on('device-info', async (data: { deviceId: string; model: string; cameras: any[] }) => {
      console.log('Device connected:', data.deviceId, data.model)
      
      // Create MJPEG stream server for this device
      const streamSession = await createStreamServer(data.deviceId)
      streams.set(data.deviceId, streamSession)
      
      // Notify renderer
      mainWindow?.webContents.send('device-connected', {
        ...data,
        streamUrl: `http://${streamSession.ip}:${streamSession.port}/stream`
      })
    })

    // Mobile starts streaming
    socket.on('start-streaming', async (data: { deviceId: string }) => {
      const session = streams.get(data.deviceId)
      if (session) {
        session.isActive = true
        console.log('Streaming started for:', data.deviceId)
        
        // Notify clients
        socket.broadcast.emit('stream-started', {
          deviceId: data.deviceId,
          streamUrl: `http://${session.ip}:${session.port}/stream`
        })
        
        mainWindow?.webContents.send('stream-started', { deviceId: data.deviceId })
      }
    })

    // Mobile sends video frame (MJPEG format)
    socket.on('video-frame', (data: { deviceId: string; frame: Buffer; format: string }) => {
      const session = streams.get(data.deviceId)
      if (session && session.isActive) {
        // Broadcast frame to all connected clients via MJPEG
        broadcastFrame(session, data.frame)
        
        // Also send to renderer for preview
        mainWindow?.webContents.send('video-frame-preview', {
          deviceId: data.deviceId,
          frame: data.frame.toString('base64').substring(0, 100) + '...'
        })
      }
    })

    // Mobile stops streaming
    socket.on('stop-streaming', (data: { deviceId: string }) => {
      const session = streams.get(data.deviceId)
      if (session) {
        session.isActive = false
        console.log('Streaming stopped for:', data.deviceId)
        
        socket.broadcast.emit('stream-stopped', { deviceId: data.deviceId })
        mainWindow?.webContents.send('stream-stopped', { deviceId: data.deviceId })
      }
    })

    // Mobile changes camera
    socket.on('camera-change', (data: { deviceId: string; cameraIndex: number }) => {
      socket.broadcast.emit('camera-changed', data)
    })

    // Device disconnects
    socket.on('disconnect', () => {
      console.log('Device disconnected:', socket.id)
      
      // Find and cleanup the device
      for (const [deviceId, session] of streams.entries()) {
        if (session.clients.has(socket)) {
          session.clients.delete(socket)
          streams.delete(deviceId)
          
          mainWindow?.webContents.send('device-disconnected', { deviceId })
          break
        }
      }
    })
  })
}

// Create MJPEG stream server for a device
async function createStreamServer(deviceId: string): Promise<StreamSession> {
  return new Promise((resolve) => {
    const findPort = (port: number): void => {
      const server = http.createServer((req, res) => {
        // Handle MJPEG stream request
        if (req.url === '/stream' || req.url === '/') {
          res.writeHead(200, {
            'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
            'Cache-Control': 'no-cache',
            'Connection': 'close',
            'Access-Control-Allow-Origin': '*'
          })
          
          // Add this client to the session
          const session = streams.get(deviceId)
          if (session) {
            session.clients.add(res)
            console.log(`MJPEG client connected. Total clients: ${session.clients.size}`)
          }
          
          req.on('close', () => {
            const s = streams.get(deviceId)
            if (s) {
              s.clients.delete(res)
            }
          })
        } else {
          res.writeHead(404)
          res.end('Not Found')
        }
      })

      server.listen(port, '0.0.0.0', () => {
        const address = server.address() as { address: string; port: number }
        console.log(`MJPEG server running on port ${port}`)
        
        resolve({
          deviceId,
          ip: 'localhost',
          port,
          server,
          clients: new Set(),
          isActive: false
        })
      })

      server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE' && port < PORT_RANGE.max) {
          findPort(port + 1)
        } else {
          console.error('Server error:', err)
        }
      })
    }

    findPort(Math.floor(Math.random() * (PORT_RANGE.max - PORT_RANGE.min) + PORT_RANGE.min))
  })
}

// Broadcast frame to all MJPEG clients
function broadcastFrame(session: StreamSession, frame: Buffer) {
  const header = Buffer.from(
    `--frame\r\nContent-Type: image/jpeg\r\nContent-Length: ${frame.length}\r\n\r\n`
  )
  const footer = Buffer.from('\r\n')
  
  const data = Buffer.concat([header, frame, footer])
  
  for (const client of session.clients) {
    try {
      client.write(data)
    } catch (err) {
      console.error('Error broadcasting frame:', err)
      session.clients.delete(client)
    }
  }
}

export function stopStream(deviceId: string) {
  const session = streams.get(deviceId)
  if (session) {
    session.isActive = false
    session.clients.forEach(client => {
      try {
        client.end()
      } catch (e) {}
    })
    session.clients.clear()
    session.server?.close()
    streams.delete(deviceId)
  }
}

export function getActiveStreams(): StreamSession[] {
  return Array.from(streams.values())
}

// Get stream URL for a device
export function getStreamUrl(deviceId: string): string | null {
  const session = streams.get(deviceId)
  return session ? `http://localhost:${session.port}/stream` : null
}
