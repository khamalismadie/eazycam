// SettingsView.swift
// App settings configuration

import SwiftUI

struct SettingsView: View {
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        NavigationStack {
            Form {
                // Connection Settings
                Section("Connection") {
                    Toggle("Auto-reconnect", isOn: .constant(appState.settings.autoReconnect))
                    Toggle("Show notifications", isOn: .constant(appState.settings.showNotifications))
                }
                
                // Video Settings
                Section("Video") {
                    Picker("Quality", selection: .constant(appState.settings.quality)) {
                        ForEach(QualityPreset.allCases, id: \.self) { quality in
                            Text(quality.rawValue.capitalized).tag(quality)
                        }
                    }
                    
                    Toggle("Background streaming", isOn: .constant(appState.settings.backgroundStreaming))
                }
                
                // Device Info
                Section("Device") {
                    HStack {
                        Text("Model")
                        Spacer()
                        Text(appState.deviceModel)
                            .foregroundColor(.secondary)
                    }
                    
                    HStack {
                        Text("App Version")
                        Spacer()
                        Text("1.0.0")
                            .foregroundColor(.secondary)
                    }
                }
                
                // About
                Section("About") {
                    Link("Privacy Policy", destination: URL(string: "https://eazycam.app/privacy")!)
                    Link("Terms of Service", destination: URL(string: "https://eazycam.app/terms")!)
                    Link("Support", destination: URL(string: "https://eazycam.app/support")!)
                }
                
                // Danger Zone
                Section {
                    Button("Disconnect All Devices", role: .destructive) {
                        appState.disconnect()
                        dismiss()
                    }
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") {
                        dismiss()
                    }
                }
            }
        }
    }
}
