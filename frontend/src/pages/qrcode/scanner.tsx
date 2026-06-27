import { useRef, useState, type ChangeEvent } from 'react'
import { Scanner, type IDetectedBarcode } from '@yudiel/react-qr-scanner'
import uploadIcon from '../../assets/svg/uploadButton.asset.svg'

type QRScannerProps = {
  onClose?: () => void
}

export default function QRScanner({ onClose }: QRScannerProps) {
  const [scanResult, setScanResult] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleScan = (detectedCodes: IDetectedBarcode[]) => {
    const result = detectedCodes[0]?.rawValue
    if (!result || result === scanResult) return
    setScanResult(result)
    // TODO: Scan result handling logic for when trash is thrown in the bin and the QR Code is scanned
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !('BarcodeDetector' in window)) return

    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('Failed to load image'))
        image.src = url
      })

      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(image, 0, 0)

      const detector = new BarcodeDetector({ formats: ['qr_code'] })
      const codes = await detector.detect(canvas)
      const value = codes[0]?.rawValue
      if (value) {
        setScanResult(value)
      }
    } catch {
      // Upload decode is best-effort when BarcodeDetector is available.
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black font-agrandir">
      <Scanner
        onScan={handleScan}
        constraints={{ facingMode: 'environment' }}
        classNames={{
          container: 'absolute inset-0 h-full w-full',
          video: 'h-full w-full object-cover',
        }}
      />

      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/2 top-[170px] h-[276px] w-[275px] max-w-[67vw] max-h-[30vh] -translate-x-1/2 border-2 border-[#60d57c] shadow-[0_0_0_9999px_rgba(18,17,17,0.79)]"
          aria-hidden
        />
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close scanner"
        className="absolute left-[29px] top-10 z-10 flex h-[21px] w-[22px] items-center justify-center"
      >
        <svg width="22" height="21" viewBox="0 0 22 21" fill="none" aria-hidden>
          <path
            d="M1 1L21 20M21 1L1 20"
            stroke="#60d57c"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleUploadClick}
        className="absolute left-1/2 top-[564px] z-10 flex h-[57px] w-[193px] max-w-[47vw] -translate-x-1/2 items-center justify-center gap-2 rounded-[20px] bg-[#60d57c] px-4"
      >
        <img src={uploadIcon} alt="" className="h-[23px] w-[25px]" />
        <span className="text-[16px] text-[#0d3b2e]">Upload QR</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
