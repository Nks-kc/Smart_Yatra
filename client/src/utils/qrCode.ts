// QR Code generation utility
export const generateDriverQRCode = (driverId: string): string => {
  // This creates a data URL that can be used as QR code data
  const qrData = JSON.stringify({
    type: 'driver',
    driverId: driverId,
    timestamp: Date.now()
  });
  
  // Return base64 encoded data
  return `data:text/plain;base64,${btoa(qrData)}`;
};

export const generateTripQRCode = (tripId: string, driverId: string): string => {
  const qrData = JSON.stringify({
    type: 'trip',
    tripId: tripId,
    driverId: driverId,
    timestamp: Date.now()
  });
  
  return `data:text/plain;base64,${btoa(qrData)}`;
};

export const parseQRCode = (qrDataString: string): any => {
  try {
    // If it's a base64 data URL, extract the data
    if (qrDataString.startsWith('data:')) {
      const base64Data = qrDataString.split(',')[1];
      const decodedData = atob(base64Data);
      return JSON.parse(decodedData);
    }
    // Otherwise try to parse directly
    return JSON.parse(qrDataString);
  } catch (error) {
    console.error('Failed to parse QR code:', error);
    return null;
  }
};
