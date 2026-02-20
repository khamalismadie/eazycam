import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, globalShortcut } from 'electron'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { startVideoStream } from './streamHandler.js'
import { setupQRPairing } from './qrHandler.js'
import { getVirtualCameraInfo } from './virtualCamera.js'
import { autoUpdater } from 'electron-updater'

const __dirname = dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let io: Server | null = null
let isQuitting = false

// Disable hardware acceleration to prevent crashes
app.disableHardwareAcceleration()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: join(__dirname, 'preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    titleBarStyle: 'hiddenInset',
    show: false,
    backgroundColor: '#0a0a0a',
    skipTaskbar: false
  })

  const startUrl = process.env.ELECTRON_START_URL || `file://${join(__dirname, '../out/renderer/index.html')}`
  mainWindow.loadURL(startUrl)

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url)
    return { action: 'deny' }
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  // Handle minimize for background streaming
  mainWindow.on('minimize', (event) => {
    // Keep streaming when minimized if setting is enabled
    // This would check a setting from IPC
  })
}

function createTray() {
  // Create a simple icon
  const iconSize = process.platform === 'darwin' ? 16 : 16
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)
  tray.setToolTip('EazyCam - Click to show')
  
  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Show App', 
      click: () => mainWindow?.show() 
    },
    { 
      label: 'Start Streaming', 
      click: () => mainWindow?.webContents.send('toggle-camera', true) 
    },
    { 
      label: 'Stop Streaming', 
      click: () => mainWindow?.webContents.send('toggle-camera', false) 
    },
    { type: 'separator' },
    { 
      label: 'Virtual Camera Status', 
      enabled: false 
    },
    { type: 'separator' },
    { 
      label: 'Quit', 
      click: () => { 
        isQuitting = true 
        app.quit() 
      } 
    }
  ])
  
  tray.setContextMenu(contextMenu)
  
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow?.hide()
    } else {
      mainWindow?.show()
    }
  })
}

function registerHotkeys() {
  // Register common hotkeys
  globalShortcut.register('CommandOrControl+Shift+C', () => {
    mainWindow?.webContents.send('toggle-camera')
  })
  
  globalShortcut.register('CommandOrControl+Shift+M', () => {
    mainWindow?.webContents.send('toggle-mic')
  })
}

function startServer() {
  const server = createServer()
  io = new Server(server, {
    cors: { origin: '*' },
    transports: ['websocket', 'polling']
  })

  // Setup QR pairing
  setupQRPairing(io, mainWindow)

  // Setup video streaming
  startVideoStream(io)

  const PORT = 8080
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`EazyCam server running on port ${PORT}`)
  })
}

app.whenReady().then(async () => {
  createWindow()
  createTray()
  registerHotkeys()
  startServer()
  
  // Check virtual camera
  const vcInfo = await getVirtualCameraInfo()
  console.log('Virtual camera:', vcInfo)

  // Auto updater
  autoUpdater.checkForUpdatesAndNotify()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll()
})

// IPC Handlers
ipcMain.handle('get-app-version', () => app.getVersion())
ipcMain.handle('get-server-url', () => `http://localhost:8080`)
ipcMain.handle('minimize-window', () => mainWindow?.minimize())
ipcMain.handle('maximize-window', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})
ipcMain.handle('close-window', () => mainWindow?.hide())

// Camera control handlers
ipcMain.handle('start-streaming', async (_, deviceId: string) => {
  mainWindow?.webContents.send('stream-started', { deviceId })
})

ipcMain.handle('stop-streaming', () => {
  mainWindow?.webContents.send('stream-stopped')
})

ipcMain.handle('switch-camera', (_, cameraId: string) => {
  mainWindow?.webContents.send('camera-switched', { cameraId })
})

// Settings handlers
ipcMain.handle('save-settings', async (_, settings: Record<string, unknown>) => {
  // Save to user preferences
  console.log('Saving settings:', settings)
  return true
})

ipcMain.handle('load-settings', async () => {
  // Load from user preferences
  return {}
})

// Virtual camera info
ipcMain.handle('get-virtual-camera-info', async () => {
  return await getVirtualCameraInfo()
})
