# 📷 EazyCam

**Turn your phone into a professional webcam**

EazyCam is a cross-platform desktop application that allows you to use your smartphone as a high-quality webcam for video calls, streaming, and content creation.

![EazyCam](https://via.placeholder.com/800x400/0a0a0a/6366f1?text=EazyCam)

---

## ✨ Features

### Core Features
- 📱 **QR Code Pairing** - Quick and easy device connection
- 🎥 **High-Quality Streaming** - Up to 4K resolution at 60 FPS
- 🔄 **MJPEG Streaming** - Low latency video streaming
- 🌙 **Dark Mode UI** - Beautiful dark theme interface

### Advanced Features
- 🎨 **Background Blur** - Privacy filter for video calls
- ⌨️ **Hotkey Support** - Global keyboard shortcuts
- 📊 **Live Stats** - Resolution, FPS, and latency monitoring
- 🔌 **Virtual Camera Support** - Use with OBS, Zoom, Teams, etc.

### Platform Support
- ✅ **macOS** (10.15+)
- ⏳ **Windows** (10+)
- ⏳ **Linux** (Ubuntu 20.04+)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn
- Smartphone (iOS or Android)

### Installation

#### macOS
```bash
# Download and open the DMG file
open dist/build/EazyCam-1.0.0.dmg

# Drag EazyCam to Applications folder
# Open EazyCam from Applications
```

#### From Source
```bash
# Clone the repository
git clone https://github.com/khamalismadie/eazycam.git
cd eazycam

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 📁 Project Structure

```
eazycam/
├── 📄 README.md
├── 📄 .gitignore
├── 📄 package.json
├── 📄 vite.config.ts
├── 📁 desktop/                 # Electron desktop app
│   ├── 📄 package.json
│   ├── 📁 src/
│   │   ├── 📁 main/          # Electron main process
│   │   │   ├── index.ts       # App entry point
│   │   │   ├── streamHandler.ts  # Video streaming logic
│   │   │   ├── qrHandler.ts     # QR pairing logic
│   │   │   └── virtualCamera.ts # Virtual camera integration
│   │   ├── 📁 preload/         # IPC bridge
│   │   │   └── index.ts
│   │   └── 📁 renderer/        # React UI
│   │       ├── App.tsx
│   │       ├── components/
│   │       │   ├── Header.tsx
│   │       │   ├── Sidebar.tsx
│   │       │   ├── DevicePanel.tsx
│   │       │   ├── PreviewPanel.tsx
│   │       │   ├── SettingsPanel.tsx
│   │       │   └── PairingModal.tsx
│   │       ├── hooks/
│   │       │   └── useIPC.ts
│   │       └── styles/
│   │           └── index.css
│   └── 📁 public/
├── 📁 mobile/                  # Mobile companion apps
│   ├── 📁 ios/
│   └── 📁 android/
└── 📁 docs/
    └── 📄 PRD.md              # Product Requirements Document
```

---

## 🔧 Development

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript |
| Backend | Express + Socket.IO |
| Desktop | Electron 28 |
| Build Tool | Vite 5 |
| UI Framework | Custom CSS (Dark Theme) |
| Streaming | MJPEG over WebSocket |

### Building

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Production build (macOS)
npm run build:mac

# Production build (Windows)
npm run build:win

# Production build (Linux)
npm run build:linux
```

### Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `request-qr` | → Server | Request pairing QR code |
| `qr-generated` | → Client | QR code data URL |
| `submit-code` | → Server | Submit pairing code |
| `device-paired` | → Client | Pairing successful |
| `device-connected` | → Client | New device connected |
| `device-disconnected` | → Client | Device disconnected |
| `start-streaming` | → Server | Start video stream |
| `video-frame` | → Server | Video frame data |
| `stop-streaming` | → Server | Stop video stream |

---

## 📱 Mobile Apps

### iOS App (Swift/SwiftUI)
```bash
cd mobile/ios/EazyCam
open EazyCam.xcodeproj
```

### Android App (Kotlin/Jetpack Compose)
```bash
cd mobile/android
./gradlew assembleDebug
```

---

## 🎨 Virtual Camera Setup

EazyCam can output video to virtual camera drivers:

### macOS
1. Install [OBS Studio](https://obsproject.com)
2. Start OBS Virtual Camera
3. Select "OBS Virtual Camera" in EazyCam settings

### Windows
1. Install [OBS Studio](https://obsproject.com)
2. Start OBS Virtual Camera
3. Or use [ManyCam](https://manycam.com)

### Linux
1. Install `v4l2loopback` kernel module
2. Configure OBS to use virtual output

---

## ⌨️ Hotkeys

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Shift + C` | Toggle camera |
| `Cmd/Ctrl + Shift + M` | Toggle microphone |
| `Cmd/Ctrl + Shift + S` | Take screenshot |

---

## 📦 Build Outputs

| Platform | Format | Size |
|----------|--------|------|
| macOS | DMG | ~98 MB |
| macOS | ZIP | ~53 MB |
| Windows | NSIS | Coming soon |
| Linux | AppImage | Coming soon |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Electron](https://electronjs.org) - Desktop app framework
- [Socket.IO](https://socket.io) - Real-time communication
- [OBS Studio](https://obsproject.com) - Virtual camera support
- [Ionic](https://ionicframework.com) - Mobile app framework

---

**Made with ❤️ by @khamalismadie**
