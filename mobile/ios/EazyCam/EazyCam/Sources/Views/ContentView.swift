// ContentView.swift
// Main view controller

import SwiftUI

struct ContentView: View {
    @EnvironmentObject var appState: AppState
    @State private var showSettings = false
    
    var body: some View {
        NavigationStack {
            ZStack {
                // Background gradient
                LinearGradient(
                    colors: [Color(hex: "#0a0a0a"), Color(hex: "#1a1a2e")],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .ignoresSafeArea()
                
                VStack(spacing: 0) {
                    // Connection Header
                    ConnectionHeaderView()
                        .padding()
                    
                    Spacer()
                    
                    // Main Content
                    mainContentView
                        .padding(.horizontal)
                    
                    Spacer()
                    
                    // Bottom Controls
                    BottomControlsView()
                        .padding()
                }
            }
            .navigationTitle("EazyCam")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button(action: { showSettings = true }) {
                        Image(systemName: "gearshape.fill")
                            .foregroundColor(.white)
                    }
                }
            }
            .sheet(isPresented: $showSettings) {
                SettingsView()
                    .environmentObject(appState)
            }
        }
    }
    
    @ViewBuilder
    private var mainContentView: some View {
        switch appState.connectionStatus {
        case .disconnected:
            DisconnectedView()
        case .connecting, .pairing:
            ConnectingView()
        case .connected:
            if appState.isStreaming {
                StreamingActiveView()
            } else {
                ReadyToStreamView()
            }
        }
    }
}

// MARK: - Connection Header

struct ConnectionHeaderView: View {
    @EnvironmentObject var appState: AppState
    
    var body: some View {
        HStack {
            Circle()
                .fill(statusColor)
                .frame(width: 10, height: 10)
            
            Text(statusText)
                .font(.subheadline)
                .foregroundColor(.secondary)
            
            Spacer()
            
            if let ip = appState.connectedDesktopIP {
                Text(ip)
                    .font(.caption)
                    .foregroundColor(.secondary)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(Color.gray.opacity(0.2))
                    .cornerRadius(8)
            }
        }
    }
    
    private var statusColor: Color {
        switch appState.connectionStatus {
        case .connected: return .green
        case .connecting, .pairing: return .yellow
        case .disconnected: return .gray
        }
    }
    
    private var statusText: String {
        switch appState.connectionStatus {
        case .connected: return "Connected"
        case .connecting: return "Connecting..."
        case .pairing: return "Pairing..."
        case .disconnected: return "Disconnected"
        }
    }
}

// MARK: - Disconnected View

struct DisconnectedView: View {
    @EnvironmentObject var appState: AppState
    @State private var showQRScanner = false
    
    var body: some View {
        VStack(spacing: 24) {
            Image(systemName: "iphone")
                .font(.system(size: 80))
                .foregroundColor(.white.opacity(0.8))
            
            VStack(spacing: 8) {
                Text("Connect Your Phone")
                    .font(.title2)
                    .fontWeight(.bold)
                
                Text("Scan the QR code on your desktop app to get started")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                    .multilineTextAlignment(.center)
            }
            
            Button(action: { showQRScanner = true }) {
                Label("Scan QR Code", systemImage: "qrcode.viewfinder")
                    .font(.headline)
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(
                        LinearGradient(
                            colors: [Color(hex: "#6366f1"), Color(hex: "#8b5cf6")],
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .cornerRadius(12)
            )
            
            VStack(spacing: 16) {
                Text("Or enter connection code manually")
                    .font(.caption)
                    .foregroundColor(.secondary)
                
                HStack {
                    TextField("Enter code", text: .constant(""))
                        .textFieldStyle(.roundedBorder)
                        .multilineTextAlignment(.center)
                    
                    Button("Connect") {
                        // Handle manual connection
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
        .sheet(isPresented: $showQRScanner) {
            QRScannerView()
        }
    }
}

// MARK: - Connecting View

struct ConnectingView: View {
    var body: some View {
        VStack(spacing: 24) {
            ProgressView()
                .scaleEffect(1.5)
                .tint(.white)
            
            Text("Connecting to desktop...")
                .font(.headline)
            
            Text("Make sure EazyCam is running on your computer")
                .font(.caption)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
        }
    }
}

// MARK: - Ready to Stream View

struct ReadyToStreamView: View {
    @EnvironmentObject var appState: AppState
    
    var body: some View {
        VStack(spacing: 24) {
            // Camera Preview
            CameraPreviewView()
                .frame(height: 300)
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(Color.white.opacity(0.2), lineWidth: 1)
                )
            
            // Camera Selection
            HStack(spacing: 20) {
                ForEach(appState.cameras) { camera in
                    CameraButton(
                        camera: camera,
                        isSelected: appState.selectedCamera == camera.type,
                        action: {
                            appState.selectedCamera = camera.type
                        }
                    )
                }
            }
            
            // Quality Selector
            HStack {
                Text("Quality:")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                
                Picker("Quality", selection: .constant(QualityPreset.high)) {
                    ForEach(QualityPreset.allCases, id: \.self) { quality in
                        Text(quality.rawValue.capitalized).tag(quality)
                    }
                }
                .pickerStyle(.segmented)
            }
        }
    }
}

// MARK: - Streaming Active View

struct StreamingActiveView: View {
    @EnvironmentObject var appState: AppState
    
    var body: some View {
        VStack(spacing: 20) {
            ZStack {
                CameraPreviewView()
                    .frame(height: 350)
                    .cornerRadius(16)
                
                VStack {
                    HStack {
                        Spacer()
                        LiveBadge()
                            .padding(12)
                    }
                    Spacer()
                }
            }
            
            // Controls
            HStack(spacing: 30) {
                Button(action: { appState.switchCamera() }) {
                    Image(systemName: "camera.rotate")
                        .font(.title2)
                        .foregroundColor(.white)
                        .frame(width: 60, height: 60)
                        .background(Color.gray.opacity(0.3))
                        .clipShape(Circle())
                }
                
                Button(action: { appState.stopStreaming() }) {
                    Image(systemName: "stop.fill")
                        .font(.title)
                        .foregroundColor(.white)
                        .frame(width: 80, height: 80)
                        .background(Color.red)
                        .clipShape(Circle())
                }
                
                Button(action: {}) {
                    Image(systemName: "gearshape")
                        .font(.title2)
                        .foregroundColor(.white)
                        .frame(width: 60, height: 60)
                        .background(Color.gray.opacity(0.3))
                        .clipShape(Circle())
                }
            }
            
            // Stats
            HStack(spacing: 20) {
                StatView(icon: "wifi", label: "1080p", value: "30fps")
                StatView(icon: "clock", label: "Latency", value: "~50ms")
            }
        }
    }
}

// MARK: - Supporting Views

struct CameraButton: View {
    let camera: CameraInfo
    let isSelected: Bool
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 8) {
                Image(systemName: camera.type == .back ? "camera" : "camera.fill")
                    .font(.title2)
                Text(camera.name)
                    .font(.caption)
            }
            .foregroundColor(isSelected ? .white : .gray)
            .frame(maxWidth: .infinity)
            .padding()
            .background(isSelected ? Color.accentColor : Color.gray.opacity(0.2))
            .cornerRadius(12)
        }
    }
}

struct LiveBadge: View {
    var body: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(Color.red)
                .frame(width: 8, height: 8)
            Text("LIVE")
                .font(.caption)
                .fontWeight(.bold)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 6)
        .background(Color.black.opacity(0.6))
        .cornerRadius(4)
    }
}

struct StatView: View {
    let icon: String
    let label: String
    let value: String
    
    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: icon)
                .foregroundColor(.secondary)
            VStack(alignment: .leading) {
                Text(label)
                    .font(.caption)
                    .foregroundColor(.secondary)
                Text(value)
                    .font(.subheadline)
                    .fontWeight(.medium)
            }
        }
        .padding()
        .background(Color.gray.opacity(0.2))
        .cornerRadius(10)
    }
}

struct BottomControlsView: View {
    @EnvironmentObject var appState: AppState
    
    var body: some View {
        if appState.connectionStatus == .connected && !appState.isStreaming {
            Button(action: {
                Task {
                    await appState.startStreaming()
                }
            }) {
                HStack {
                    Image(systemName: "video.fill")
                    Text("Start Streaming")
                }
                .font(.headline)
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .padding()
                .background(
                    LinearGradient(
                        colors: [Color(hex: "#22c55e"), Color(hex: "#16a34a")],
                        startPoint: .leading,
                        endPoint: .trailing
                    )
                )
                .cornerRadius(12)
            }
        }
    }
}

// MARK: - Color Extension

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }
        
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}
