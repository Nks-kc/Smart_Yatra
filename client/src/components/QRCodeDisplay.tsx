import { useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

interface QRCodeDisplayProps {
  data: string;
  size?: number;
}

const QRCodeDisplay = ({ data, size = 256 }: QRCodeDisplayProps) => {
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!qrRef.current || !data) return;

    // Clear previous QR code
    qrRef.current.innerHTML = '';

    try {
      // Create QR code with styling
      const qrCode = new QRCodeStyling({
        width: size,
        height: size,
        data: data,
        margin: 10,
        qrOptions: {
          typeNumber: 0,
          mode: 'Byte',
          errorCorrectionLevel: 'H'
        },
        imageOptions: {
          hideBackgroundDots: true,
          imageSize: 0.4,
          margin: 5
        },
        dotsOptions: {
          color: '#1F2937',
          type: 'rounded'
        },
        backgroundOptions: {
          color: '#ffffff'
        },
        cornersSquareOptions: {
          color: '#4F46E5',
          type: 'extra-rounded'
        },
        cornersDotOptions: {
          color: '#4F46E5',
          type: 'dot'
        }
      });

      qrCode.append(qrRef.current);
    } catch (error) {
      console.error('QR Code generation error:', error);
      
      // Fallback: Display data as text
      if (qrRef.current) {
        qrRef.current.innerHTML = `
          <div style="
            width: ${size}px;
            height: ${size}px;
            background: white;
            border: 2px solid #E5E7EB;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            padding: 20px;
            text-align: center;
          ">
            <div style="font-size: 48px; margin-bottom: 10px;">📱</div>
            <div style="font-size: 14px; color: #6B7280; word-break: break-all;">
              ${data.substring(0, 50)}...
            </div>
            <div style="font-size: 12px; color: #9CA3AF; margin-top: 10px;">
              QR Code
            </div>
          </div>
        `;
      }
    }
  }, [data, size]);

  return (
    <div 
      style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '20px',
        background: '#F9FAFB',
        borderRadius: '12px'
      }}
    >
      <div ref={qrRef} />
    </div>
  );
};

export default QRCodeDisplay;
