import { Server } from 'socket.io'
import { BrowserWindow } from 'electron'
import QRCode from 'qrcode'
import { randomUUID } from 'crypto'

interface PairingSession {
  code: string
  deviceId: string
  expiresAt: number
}

const PAIRING_CODE_LENGTH = 6
const PAIRING_EXPIRY_MS = 5 * 60 * 1000 // 5 minutes

let pendingPairings: Map<string, PairingSession> = new Map()

export function setupQRPairing(io: Server, mainWindow: BrowserWindow | null) {
  io.on('connection', (socket) => {
    // Desktop requests pairing QR
    socket.on('request-qr', async () => {
      const code = generatePairingCode()
      const pairingId = randomUUID()
      
      pendingPairings.set(pairingId, {
        code,
        deviceId: '',
        expiresAt: Date.now() + PAIRING_EXPIRY_MS
      })

      // Generate QR code data URL
      const qrData = JSON.stringify({
        pairingId,
        code,
        serverUrl: `http://${getLocalIP()}:8080`
      })

      const qrCodeUrl = await QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' }
      })

      socket.emit('qr-generated', {
        pairingId,
        code,
        qrCodeUrl
      })

      // Cleanup expired pairings
      setInterval(() => cleanupExpiredPairings(), 60000)
    })

    // Mobile device initiates pairing
    socket.on('start-pairing', async (data: { pairingId: string; deviceName: string }) => {
      const session = pendingPairings.get(data.pairingId)
      
      if (!session) {
        socket.emit('pairing-error', { message: 'Invalid or expired pairing code' })
        return
      }

      socket.emit('pairing-challenge', { code: session.code })

      // Wait for device to enter code (simplified - normally device shows code)
      // For MVP, we auto-approve after QR scan
      socket.emit('pairing-success', {
        deviceId: randomUUID(),
        deviceName: data.deviceName
      })

      // Notify desktop
      mainWindow?.webContents.send('pairing-success', {
        deviceId: socket.id,
        deviceName: data.deviceName
      })
    })

    // Simplified: Mobile sends code directly
    socket.on('submit-code', async (data: { pairingId: string; code: string; deviceInfo: any }) => {
      const session = pendingPairings.get(data.pairingId)
      
      if (!session || session.code !== data.code) {
        socket.emit('pairing-failed', { message: 'Invalid pairing code' })
        return
      }

      if (Date.now() > session.expiresAt) {
        socket.emit('pairing-failed', { message: 'Pairing code expired' })
        pendingPairings.delete(data.pairingId)
        return
      }

      // Pairing successful
      session.deviceId = socket.id
      socket.emit('paired', { success: true })

      // Notify desktop
      mainWindow?.webContents.send('device-paired', {
        socketId: socket.id,
        deviceInfo: data.deviceInfo
      })

      pendingPairings.delete(data.pairingId)
    })
  })
}

function generatePairingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Removed confusing chars
  let code = ''
  for (let i = 0; i < PAIRING_CODE_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

function cleanupExpiredPairings() {
  const now = Date.now()
  for (const [id, session] of pendingPairings.entries()) {
    if (now > session.expiresAt) {
      pendingPairings.delete(id)
    }
  }
}

function getLocalIP(): string {
  // Simplified - in production use a proper network library
  return 'localhost'
}
