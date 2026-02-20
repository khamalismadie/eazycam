// QRScannerView.swift
// QR Code scanner for pairing

import SwiftUI
import AVFoundation

struct QRScannerView: View {
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) var dismiss
    @State private var isScanning = true
    
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            
            VStack(spacing: 24) {
                // Header
                HStack {
                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark")
                            .font(.title2)
                            .foregroundColor(.white)
                    }
                    
                    Spacer()
                    
                    Text("Scan QR Code")
                        .font(.headline)
                        .foregroundColor(.white)
                    
                    Spacer()
                    
                    Button(action: {}) {
                        Image(systemName: "keyboard")
                            .font(.title2)
                            .foregroundColor(.white)
                    }
                }
                .padding()
                
                Spacer()
                
                // Scanner Frame
                ScannerFrameView()
                    .frame(width: 250, height: 250)
                    .overlay(
                        ScannerOverlay()
                    )
                
                Text("Position the QR code within the frame")
                    .font(.subheadline)
                    .foregroundColor(.gray)
                
                Spacer()
                
                // Manual Input
                VStack(spacing: 16) {
                    Text("Or enter code manually")
                        .font(.caption)
                        .foregroundColor(.gray)
                    
                    HStack {
                        TextField("Enter 6-digit code", text: .constant(""))
                            .textFieldStyle(.roundedBorder)
                            .multilineTextAlignment(.center)
                            .keyboardType(.numberPad)
                        
                        Button("Connect") {
                            // Handle connection
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
                .padding()
                .background(Color.gray.opacity(0.2))
                .cornerRadius(12)
                .padding(.horizontal)
                
                Spacer()
            }
        }
    }
}

struct ScannerFrameView: UIViewRepresentable {
    func makeUIView(context: Context) -> QRScannerUIView {
        let view = QRScannerUIView()
        return view
    }
    
    func updateUIView(_ uiView: QRScannerUIView, context: Context) {}
}

class QRScannerUIView: UIView {
    private var captureSession: AVCaptureSession?
    private var previewLayer: AVCaptureVideoPreviewLayer?
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = .black
        setupCamera()
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    private func setupCamera() {
        let session = AVCaptureSession()
        
        guard let device = AVCaptureDevice.default(for: .video) else { return }
        
        do {
            let input = try AVCaptureDeviceInput(device: device)
            if session.canAddInput(input) {
                session.addInput(input)
            }
            
            let output = AVCaptureMetadataOutput()
            if session.canAddOutput(output) {
                session.addOutput(output)
                output.setMetadataObjectsDelegate(context.coordinator, queue: DispatchQueue.main)
                output.metadataObjectTypes = [.qr]
            }
            
            let previewLayer = AVCaptureVideoPreviewLayer(session: session)
            previewLayer.videoGravity = .resizeAspectFill
            previewLayer.frame = bounds
            layer.addSublayer(previewLayer)
            
            self.previewLayer = previewLayer
            self.captureSession = session
            
            DispatchQueue.global(qos: .userInitiated).async {
                session.startRunning()
            }
        } catch {
            print("Camera setup error: \(error)")
        }
    }
    
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }
    
    override func layoutSubviews() {
        super.layoutSubviews()
        previewLayer?.frame = bounds
    }
    
    class Coordinator: NSObject, AVCaptureMetadataOutputObjectsDelegate {
        func metadataOutput(
            _ output: AVCaptureMetadataOutput,
            didOutput metadataObjects: [AVMetadataObject],
            from connection: AVCaptureConnection
        ) {
            guard let metadataObject = metadataObjects.first as? AVMetadataMachineReadableCodeObject,
                  metadataObject.type == .qr,
                  let code = metadataObject.stringValue else {
                return
            }
            
            // Handle QR code found
            print("QR Code found: \(code)")
        }
    }
    
    deinit {
        captureSession?.stopRunning()
    }
}

struct ScannerOverlay: View {
    var body: some View {
        GeometryReader { geometry in
            ZStack {
                // Transparent center
                let size: CGFloat = 220
                let x = (geometry.size.width - size) / 2
                let y = (geometry.size.height - size) / 2
                
                Rectangle()
                    .fill(.clear)
                    .frame(width: size, height: size)
                    .overlay(
                        RoundedRectangle(cornerRadius: 16)
                            .stroke(Color.white, lineWidth: 3)
                    )
                    .position(x: geometry.size.width / 2, y: geometry.size.height / 2)
                
                // Corner indicators
                CornerShape()
                    .fill(Color.white)
                    .frame(width: 40, height: 40)
                    .position(x: x + 10, y: y + 10)
                
                CornerShape()
                    .fill(Color.white)
                    .frame(width: 40, height: 40)
                    .rotationEffect(.degrees(90))
                    .position(x: x + size - 10, y: y + 10)
                
                CornerShape()
                    .fill(Color.white)
                    .frame(width: 40, height: 40)
                    .rotationEffect(.degrees(180))
                    .position(x: x + 10, y: y + size - 10)
                
                CornerShape()
                    .fill(Color.white)
                    .frame(width: 40, height: 40)
                    .rotationEffect(.degrees(270))
                    .position(x: x + size - 10, y: y + size - 10)
            }
        }
    }
}

struct CornerShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: 0, y: rect.height))
        path.addLine(to: CGPoint(x: 0, y: rect.height - 20))
        path.addLine(to: CGPoint(x: 20, y: rect.height))
        path.closeSubpath()
        return path
    }
}
