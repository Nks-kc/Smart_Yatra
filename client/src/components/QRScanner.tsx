import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
}

const QRScanner = ({ onScan, onError }: QRScannerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState(true);
  const [error, setError] = useState<string>('');
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    const startCamera = async () => {
      try {
        console.log('🎥 Starting camera...');
        
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });

        if (!mounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().then(() => {
              console.log('✅ Camera started successfully');
              startScanning();
            }).catch(err => {
              console.error('Play error:', err);
              setError('Failed to start camera playback');
            });
          };
        }
      } catch (err: any) {
        console.error('❌ Camera error:', err);
        const errorMessage = err.name === 'NotAllowedError' 
          ? 'Camera permission denied. Please allow camera access in browser settings.'
          : err.name === 'NotFoundError'
          ? 'No camera found. Please connect a camera device.'
          : 'Failed to access camera: ' + err.message;
        setError(errorMessage);
        if (onError) onError(errorMessage);
      }
    };

    const startScanning = () => {
      const scan = () => {
        if (!mounted || !scanning) return;

        if (videoRef.current && canvasRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          const canvas = canvasRef.current;
          const video = videoRef.current;
          
          // Set canvas size to match video
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const context = canvas.getContext('2d');
          if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            
            // Scan for QR code
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert',
            });
            
            if (code && code.data) {
              console.log('✅ QR Code detected:', code.data);
              setScanning(false);
              cleanup();
              onScan(code.data);
              return; // Stop scanning
            }
          }
        }
        
        // Continue scanning
        animationRef.current = requestAnimationFrame(scan);
      };

      // Start the scanning loop
      animationRef.current = requestAnimationFrame(scan);
    };

    startCamera();

    return () => {
      mounted = false;
      cleanup();
    };
  }, []);

  const cleanup = () => {
    console.log('🧹 Cleaning up camera...');
    
    // Stop animation frame
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    // Stop video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('🛑 Camera track stopped');
      });
      streamRef.current = null;
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleManualInput = () => {
    const input = prompt('Enter trip QR code data (JSON format):\n\nExample:\n{"type":"trip","driverId":"123","tripId":"456","routeId":"789"}');
    if (input) {
      try {
        JSON.parse(input); // Validate JSON
        cleanup();
        onScan(input);
      } catch {
        alert('❌ Invalid format. Please enter valid JSON.');
      }
    }
  };

  if (error) {
    return (
      <div style={{ width: '100%', textAlign: 'center', padding: '20px' }}>
        <div style={{ 
          padding: '20px', 
          background: '#FEE2E2', 
          borderRadius: '12px', 
          color: '#991B1B',
          marginBottom: '15px'
        }}>
          <p style={{ fontWeight: '600', marginBottom: '5px', fontSize: '16px' }}>⚠️ Camera Error</p>
          <p style={{ fontSize: '14px', marginBottom: '15px' }}>{error}</p>
          <p style={{ fontSize: '12px', color: '#DC2626' }}>
            Make sure to allow camera permissions in your browser
          </p>
        </div>
        <button 
          onClick={handleManualInput}
          style={{
            background: '#3B82F6',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          📝 Enter QR Code Manually
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div style={{ 
        position: 'relative', 
        width: '100%',
        maxWidth: '500px',
        margin: '0 auto',
        background: '#000',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <video
          ref={videoRef}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            maxHeight: '400px',
            objectFit: 'cover'
          }}
          playsInline
          muted
        />
        
        {/* QR Code frame overlay */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '250px',
          height: '250px',
          border: '3px solid #10B981',
          borderRadius: '12px',
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)',
          pointerEvents: 'none'
        }}>
          {/* Scanning line animation */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: '#10B981',
            animation: 'scan 2s ease-in-out infinite'
          }} />
          
          {/* Corner indicators */}
          <div style={{ position: 'absolute', top: -3, left: -3, width: '30px', height: '30px', borderTop: '5px solid #10B981', borderLeft: '5px solid #10B981' }} />
          <div style={{ position: 'absolute', top: -3, right: -3, width: '30px', height: '30px', borderTop: '5px solid #10B981', borderRight: '5px solid #10B981' }} />
          <div style={{ position: 'absolute', bottom: -3, left: -3, width: '30px', height: '30px', borderBottom: '5px solid #10B981', borderLeft: '5px solid #10B981' }} />
          <div style={{ position: 'absolute', bottom: -3, right: -3, width: '30px', height: '30px', borderBottom: '5px solid #10B981', borderRight: '5px solid #10B981' }} />
        </div>
        
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
      
      {scanning && (
        <div style={{ marginTop: '15px' }}>
          <p style={{ color: '#10B981', fontSize: '14px', marginBottom: '10px', fontWeight: '600' }}>
            📷 Scanning... Position QR code in the green frame
          </p>
          <button
            onClick={handleManualInput}
            style={{
              background: '#6B7280',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            📝 Manual Input
          </button>
        </div>
      )}
      
      <style>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default QRScanner;
