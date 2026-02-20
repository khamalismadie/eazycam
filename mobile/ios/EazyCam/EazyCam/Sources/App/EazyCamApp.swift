// EazyCam iOS App
// Main entry point

import SwiftUI

@main
struct EazyCamApp: App {
    @StateObject private var appState = AppState()
    
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(appState)
        }
    }
}
