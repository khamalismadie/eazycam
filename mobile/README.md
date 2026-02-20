# 📱 EazyCam Mobile Apps

iOS dan Android apps untuk EazyCam webcam solution.

## 📁 Project Structure

```
mobile/
├── ios/
│   └── EazyCam/
│       ├── EazyCam.xcodeproj/
│       ├── Sources/
│       │   ├── App/
│       │   │   └── EazyCamApp.swift
│       │   ├── Views/
│       │   │   ├── ContentView.swift
│       │   │   ├── CameraPreviewView.swift
│       │   │   ├── QRScannerView.swift
│       │   │   └── SettingsView.swift
│       │   ├── ViewModels/
│       │   │   └── AppState.swift
│       │   └── Services/
│       │       └── StreamingServer.swift
│       └── Resources/
│           └── Assets.xcassets/
│
└── android/
    ├── settings.gradle.kts
    ├── build.gradle.kts
    ├── gradle/
    │   └── wrapper/
    │       └── gradle-wrapper.properties
    └── EazyCam/
        ├── app/
        │   ├── build.gradle.kts
        │   ├── proguard-rules.pro
        │   └── src/
        │       ├── main/
        │       │   ├── AndroidManifest.xml
        │       │   ├── java/com/eazycam/
        │       │   │   ├── MainActivity.kt
        │       │   │   ├── EazyCamApplication.kt
        │       │   │   └── ui/
        │       │   │       ├── EazyCamApp.kt
        │       │   │       ├── theme/
        │       │   │       │   └── EazyCamTheme.kt
        │       │   │       ├── viewmodel/
        │       │   │       │   └── AppState.kt
        │       │   │       └── components/
        │       │   │           ├── CameraPreview.kt
        │       │   │           ├── ConnectionHeader.kt
        │       │   │           ├── DisconnectedView.kt
        │       │   │           └── StreamingActiveView.kt
        │       │   └── res/
        │       │       ├── values/
        │       │       │   ├── strings.xml
        │       │       │   ├── colors.xml
        │       │       │   └── themes.xml
        │       │       └── drawable/
        │       └── test/
        │           └── java/com/eazycam/
```

## 🍎 iOS App

### Requirements
- iOS 15.0+
- Xcode 15+
- Swift 5.9+

### Setup
```bash
cd ios/EazyCam
open EazyCam.xcodeproj
```

### Features
- QR Code scanning for pairing
- Front/Back camera selection
- Video streaming (MJPEG/H264)
- Quality settings (720p/1080p/1440p/4K)
- Background streaming support

### Key Files
| File | Description |
|------|-------------|
| `ContentView.swift` | Main UI with navigation |
| `CameraPreviewView.swift` | AVFoundation camera preview |
| `QRScannerView.swift` | QR code scanner |
| `StreamingServer.swift` | HTTP server for streaming |

---

## 🤖 Android App

### Requirements
- Android 8.0+ (API 26+)
- Kotlin 1.9.20+
- Gradle 8.2+

### Setup
```bash
cd android
./gradlew assembleDebug
```

### Features
- Jetpack Compose UI
- CameraX for camera preview
- QR scanning
- Quality presets
- Material 3 design

### Key Files
| File | Description |
|------|-------------|
| `EazyCamApp.kt` | Main Compose UI |
| `AppState.kt` | ViewModel for state |
| `CameraPreview.kt` | CameraX preview |
| `theme/EazyCamTheme.kt` | Material 3 theme |

---

## 🔧 Dependencies

### iOS
- AVFoundation (built-in)
- SwiftUI (built-in)

### Android
```kotlin
// CameraX
implementation("androidx.camera:camera-core:1.3.0")
implementation("androidx.camera:camera-camera2:1.3.0")
implementation("androidx.camera:camera-lifecycle:1.3.0")
implementation("androidx.camera:camera-view:1.3.0")

// Compose
implementation(platform("androidx.compose:compose-bom:2023.10.01"))
implementation("androidx.compose.ui:ui")
implementation("androidx.compose.material3:material3")
```

---

## 🚀 Build Commands

### iOS
```bash
# Debug build
xcodebuild -scheme EazyCam -configuration Debug build

# Release build
xcodebuild -scheme EazyCam -configuration Release build
```

### Android
```bash
# Debug APK
./gradlew assembleDebug

# Release APK
./gradlew assembleRelease

# Run tests
./gradlew test
```

---

## 📝 Notes

- Both apps connect to desktop via WebSocket on port 8080
- Video streaming uses MJPEG format for simplicity
- QR code contains: `{"ip": "...", "code": "..."}`
- Desktop app must be running first before pairing

---

**Version:** 1.0.0  
**Last Updated:** 2026-02-20
