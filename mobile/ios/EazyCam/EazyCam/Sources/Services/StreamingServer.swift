// StreamingServer.swift
// Handles video streaming to desktop

import Foundation
import AVFoundation
import VideoToolbox

class StreamingServer: NSObject {
    private var quality: QualityPreset
    private var isRunning = false
    private var server: HTTPServer?
    private var connectedClients: [String] = []
    
    // Capture session
    private var captureSession: AVCaptureSession?
    private var videoOutput: AVCaptureVideoDataOutput?
    
    init(quality: QualityPreset = .high) {
        self.quality = quality
        super.init()
    }
    
    func start() {
        setupCaptureSession()
        startServer()
        isRunning = true
    }
    
    func stop() {
        isRunning = false
        captureSession?.stopRunning()
        server?.stop()
    }
    
    // MARK: - Capture Session
    
    private func setupCaptureSession() {
        let session = AVCaptureSession()
        session.sessionPreset = qualityPresetToAVCaptureSessionPreset(quality)
        
        guard let device = AVCaptureDevice.default(
            .builtInWideAngleCamera,
            for: .video,
            position: .back
        ) else {
            print("No camera available")
            return
        }
        
        do {
            let input = try AVCaptureDeviceInput(device: device)
            if session.canAddInput(input) {
                session.addInput(input)
            }
            
            let output = AVCaptureVideoDataOutput()
            output.setSampleBufferDelegate(self, queue: DispatchQueue(label: "videoQueue"))
            if session.canAddOutput(output) {
                session.addOutput(output)
            }
            
            self.captureSession = session
            self.videoOutput = output
            
            DispatchQueue.global(qos: .userInitiated).async {
                session.startRunning()
            }
        } catch {
            print("Capture session error: \(error)")
        }
    }
    
    private func qualityPresetToAVCaptureSessionPreset(_ quality: QualityPreset) -> AVCaptureSession.Preset {
        switch quality {
        case .low: return .hd1280x720
        case .medium: return .hd1920x1080
        case .high: return .hdiPad2_2048x1536
        case .ultra: return .hd4K3840x2160
        }
    }
    
    // MARK: - HTTP Server
    
    private func startServer() {
        server = HTTPServer()
        server?.setPort(8080)
        server?.setConnectionHandler { [weak self] request in
            self?.handleRequest(request)
        }
        server?.start()
        
        print("Streaming server started on port 8080")
    }
    
    private func handleRequest(_ request: String) -> String {
        // Simple HTTP response for MJPEG stream
        if request.contains("GET /stream") {
            return """
            HTTP/1.1 200 OK\r
            Content-Type: multipart/x-mixed-replace; boundary=frame\r
            \r
            """
        }
        
        if request.contains("GET /") {
            return """
            HTTP/1.1 200 OK\r
            Content-Type: text/html\r
            \r
            <html><body><h1>EazyCam Stream</h1></body></html>
            """
        }
        
        return """
        HTTP/1.1 404 Not Found\r
        \r
        """
    }
}

// MARK: - AVCaptureVideoDataOutputSampleBufferDelegate

extension StreamingServer: AVCaptureVideoDataOutputSampleBufferDelegate {
    func captureOutput(
        _ output: AVCaptureOutput,
        didOutput sampleBuffer: CMSampleBuffer,
        from connection: AVCaptureConnection
    ) {
        guard isRunning else { return }
        
        // Convert sample buffer to JPEG
        guard let imageBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
        
        let ciImage = CIImage(cvImageBuffer: imageBuffer)
        let context = CIContext()
        
        guard let cgImage = context.createCGImage(ciImage, from: ciImage.extent) else { return }
        
        let uiImage = UIImage(cgImage: cgImage)
        guard let jpegData = uiImage.jpegData(compressionQuality: 0.7) else { return }
        
        // Broadcast to all connected clients
        // For now, just log
        if connectedClients.isEmpty {
            // No clients connected
        }
    }
}

// MARK: - Simple HTTP Server

class HTTPServer {
    private var port: Int = 0
    private var connectionHandler: ((String) -> String)?
    private var listener: NSThread?
    
    func setPort(_ port: Int) {
        self.port = port
    }
    
    func setConnectionHandler(_ handler: @escaping (String) -> String) {
        self.connectionHandler = handler
    }
    
    func start() {
        listener = Thread { [weak self] in
            self?.runServer()
        }
        listener?.start()
    }
    
    func stop() {
        listener?.cancel()
    }
    
    private func runServer() {
        // Simple socket server implementation
        // In production, use a proper networking library
        print("Server listening on port \(port)")
    }
}
