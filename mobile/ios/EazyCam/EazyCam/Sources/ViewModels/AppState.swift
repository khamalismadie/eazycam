// AppState.swift
// Manages app-wide state

import Foundation
import Combine
import AVFoundation

@MainActor
class AppState: ObservableObject {
    // Connection State
    @Published var connectionStatus: ConnectionStatus = .disconnected
    @Published var connectedDesktopIP: String?
    @Published var pairedDeviceId: String?
    
    // Camera State
    @Published var selectedCamera: CameraType = .back
    @Published var isStreaming: Bool = false
    @Published var streamingQuality: QualityPreset = .high
    
    // Device Info
    @Published var deviceModel: String = UIDevice.current.model
    @Published var cameras: [CameraInfo] = []
    
    // Settings
    @Published var settings: AppSettings = AppSettings()
    
    // Error State
    @Published var error: AppError?
    
    // Private
    private var streamingServer: StreamingServer?
    private var cancellables = Set<AnyCancellable>()
    
    init() {
        loadAvailableCameras()
    }
    
    // MARK: - Camera Methods
    
    func loadAvailableCameras() {
        var availableCameras: [CameraInfo] = []
        
        if let backCamera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) {
            availableCameras.append(CameraInfo(
                id: "back",
                name: "Back Camera",
                type: .back,
                position: .back,
                isAvailable: true
            ))
        }
        
        if let frontCamera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .front) {
            availableCameras.append(CameraInfo(
                id: "front",
                name: "Front Camera",
                type: .front,
                position: .front,
                isAvailable: true
            ))
        }
        
        cameras = availableCameras
    }
    
    func switchCamera() {
        switch selectedCamera {
        case .back:
            selectedCamera = cameras.first(where: { $0.type == .front }) != nil ? .front : .back
        case .front:
            selectedCamera = cameras.first(where: { $0.type == .back }) != nil ? .back : .front
        }
    }
    
    // MARK: - Connection Methods
    
    func connectToDesktop(ip: String, code: String) async {
        connectionStatus = .connecting
        connectedDesktopIP = ip
        
        // TODO: Implement WebSocket connection to desktop
        // For now, simulate connection
        try? await Task.sleep(nanoseconds: 2_000_000_000) // 2 seconds
        
        connectionStatus = .connected
        pairedDeviceId = UUID().uuidString
    }
    
    func disconnect() {
        streamingServer?.stop()
        streamingServer = nil
        connectionStatus = .disconnected
        connectedDesktopIP = nil
        pairedDeviceId = nil
        isStreaming = false
    }
    
    // MARK: - Streaming Methods
    
    func startStreaming() async {
        guard connectionStatus == .connected else {
            error = AppError.notConnected
            return
        }
        
        streamingServer = StreamingServer(quality: streamingQuality)
        streamingServer?.start()
        isStreaming = true
    }
    
    func stopStreaming() {
        streamingServer?.stop()
        streamingServer = nil
        isStreaming = false
    }
    
    // MARK: - Settings
    
    func updateSettings(_ newSettings: AppSettings) {
        settings = newSettings
    }
}

// MARK: - Supporting Types

enum ConnectionStatus: String {
    case disconnected
    case connecting
    case connected
    case pairing
}

enum CameraType: String {
    case front
    case back
}

struct CameraInfo: Identifiable {
    let id: String
    let name: String
    let type: CameraType
    let position: AVCaptureDevice.Position
    let isAvailable: Bool
}

struct AppSettings {
    var autoReconnect: Bool = true
    var startOnBoot: Bool = false
    var showNotifications: Bool = true
    var quality: QualityPreset = .high
    var backgroundStreaming: Bool = false
}

enum QualityPreset: String, CaseIterable {
    case low
    case medium
    case high
    case ultra
    
    var resolution: (width: Int, height: Int) {
        switch self {
        case .low: return (720, 1280)
        case .medium: return (1080, 1920)
        case .high: return (1440, 2560)
        case .ultra: return (2160, 3840)
        }
    }
    
    var fps: Int {
        switch self {
        case .low: return 24
        case .medium: return 30
        case .high: return 60
        case .ultra: return 30
        }
    }
}

enum AppError: Error, LocalizedError {
    case notConnected
    case cameraUnavailable
    case streamingFailed
    case pairingFailed(String)
    
    var errorDescription: String? {
        switch self {
        case .notConnected:
            return "Not connected to desktop"
        case .cameraUnavailable:
            return "Camera is not available"
        case .streamingFailed:
            return "Failed to start streaming"
        case .pairingFailed(let reason):
            return "Pairing failed: \(reason)"
        }
    }
}
