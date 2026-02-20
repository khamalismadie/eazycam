// Virtual Camera Integration
// This module provides integration with OBS Virtual Camera for macOS/Windows

import { spawn } from 'child_process'
import { platform } from 'os'

export interface VirtualCameraInfo {
  name: string
  isAvailable: boolean
  type: 'obs' | 'custom' | 'none'
}

let cachedInfo: VirtualCameraInfo | null = null

export async function getVirtualCameraInfo(): Promise<VirtualCameraInfo> {
  if (cachedInfo) {
    return cachedInfo
  }

  const os = platform()
  
  switch (os) {
    case 'darwin': // macOS
      return await checkMacOSVirtualCamera()
    case 'win32': // Windows
      return await checkWindowsVirtualCamera()
    case 'linux':
      return await checkLinuxVirtualCamera()
    default:
      return {
        name: 'Not Available',
        isAvailable: false,
        type: 'none'
      }
  }
}

async function checkMacOSVirtualCamera(): Promise<VirtualCameraInfo> {
  // Check if OBS is installed
  try {
    const { execSync } = require('child_process')
    execSync('which obs', { encoding: 'utf-8' })
    
    return {
      name: 'OBS Virtual Camera',
      isAvailable: true,
      type: 'obs'
    }
  } catch {
    // OBS not found
    return {
      name: 'Virtual Camera',
      isAvailable: false,
      type: 'none'
    }
  }
}

async function checkWindowsVirtualCamera(): Promise<VirtualCameraInfo> {
  // Check for OBS Virtual Camera
  try {
    const { execSync } = require('child_process')
    execSync('ffmpeg -list_devices true -f dshow -i dummy 2>&1', { 
      encoding: 'utf-8',
      timeout: 5000 
    })
    
    // If we get here, check for OBS VC
    return {
      name: 'OBS Virtual Camera',
      isAvailable: true,
      type: 'obs'
    }
  } catch {
    return {
      name: 'Virtual Camera',
      isAvailable: false,
      type: 'none'
    }
  }
}

async function checkLinuxVirtualCamera(): Promise<VirtualCameraInfo> {
  // Check for v4l2loopback
  try {
    const { execSync } = require('child_process')
    execSync('lsmod | grep v4l2loopback', { encoding: 'utf-8' })
    
    return {
      name: '/dev/video0',
      isAvailable: true,
      type: 'custom'
    }
  } catch {
    return {
      name: 'v4l2loopback',
      isAvailable: false,
      type: 'none'
    }
  }
}

// Instructions for setting up virtual camera
export function getVirtualCameraInstructions(): string {
  const os = platform()
  
  switch (os) {
    case 'darwin':
      return `
## Setting up Virtual Camera on macOS

### Option 1: OBS Studio (Recommended)

1. Download OBS Studio from https://obsproject.com
2. Install and open OBS Studio
3. Go to **OBS** → **Preferences** → **Virtual Camera**
4. Click **Start Virtual Camera**
5. Now EazyCam can use OBS as your camera!

### Option 2: Camo (Alternative)

1. Download Camo from https://reincubate.com/camo
2. Connect your iPhone
3. Start Camo and enable the virtual camera

### Note:
macOS requires special kernel extensions for virtual cameras.
OBS is the most reliable free option.
      `
    
    case 'win32':
      return `
## Setting up Virtual Camera on Windows

### Option 1: OBS Studio (Recommended)

1. Download OBS Studio from https://obsproject.com
2. Install and open OBS Studio
3. Click **Start Virtual Camera** in the bottom-right controls
4. Select "OBS Virtual Camera" in your video apps

### Option 2: ManyCam

1. Download ManyCam from https://manycam.com
2. Install and configure your camera source
3. Enable the virtual camera output

### Option 3: SplitCam

1. Download SplitCam from https://splitcam.com
2. Configure your video source
3. Enable virtual camera output
      `
    
    case 'linux':
      return `
## Setting up Virtual Camera on Linux

### Prerequisites

1. Install v4l2loopback kernel module:
\`\`\`bash
sudo apt install v4l2loopback-dkms
sudo modprobe v4l2loopback
\`\`\`

2. Check if device is available:
\`\`\`bash
ls -la /dev/video*
\`\`\`

### Using with OBS

1. Install OBS Studio
2. Enable virtual camera in OBS
3. Select /dev/video0 as the output

### Note:
Linux requires v4l2loopback module for virtual cameras.
      `
    
    default:
      return `
## Virtual Camera Setup

Your platform is not directly supported for virtual cameras.

### Options:

1. Use OBS Studio if available for your platform
2. Use screen sharing in your video app instead
3. Consider using Camo (macOS) or ManyCam (Windows)
      `
  }
}

// Start a test pattern generator (for testing purposes)
export function startTestPattern(width: number = 1280, height: number = 720): void {
  console.log(`Test pattern would start at ${width}x${height}`)
  // This would create a test pattern and stream it
  // Useful for testing without a physical camera
}

// Stop test pattern
export function stopTestPattern(): void {
  console.log('Test pattern stopped')
}
