import React, { useEffect, useState } from 'react'

interface PairingModalProps {
  qrCode: string | null
  serverUrl: string
  onClose: () => void
}

export default function PairingModal({ qrCode, serverUrl, onClose }: PairingModalProps) {
  const [countdown, setCountdown] = useState(300) // 5 minutes

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          onClose()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [onClose])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal pairing-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Connect Your Phone</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="instructions">
            <div className="step">
              <span className="step-num">1</span>
              <p>Download <strong>EazyCam</strong> on your phone</p>
            </div>
            <div className="step">
              <span className="step-num">2</span>
              <p>Open the app and scan this QR code</p>
            </div>
          </div>

          <div className="qr-container">
            {qrCode ? (
              <img src={qrCode} alt="Pairing QR Code" className="qr-code" />
            ) : (
              <div className="qr-loading">Loading QR...</div>
            )}
          </div>

          <div className="server-info">
            <p>Or enter code manually:</p>
            <div className="server-url">{serverUrl}</div>
          </div>

          <div className="pairing-timer">
            <span className="timer-icon">⏱</span>
            <span>Expires in {formatTime(countdown)}</span>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
