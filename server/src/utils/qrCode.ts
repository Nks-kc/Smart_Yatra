export const parseQRCode = (qrData: string) => {
    try {
        // QR data can be base64 or JSON string
        let data = qrData;
        
        // If it's base64, decode it
        if (qrData.startsWith('data:text/plain;base64,')) {
            const base64Data = qrData.replace('data:text/plain;base64,', '');
            data = Buffer.from(base64Data, 'base64').toString('utf-8');
        }
        
        // Parse JSON
        const parsed = JSON.parse(data);
        
        return parsed;
    } catch (error) {
        console.error('Failed to parse QR code:', error);
        return null;
    }
};

export const generateTripQRCode = (driverId: string, tripId: string, routeId: string) => {
    const qrData = JSON.stringify({
        type: 'trip',
        driverId,
        tripId,
        routeId,
        timestamp: Date.now()
    });
    
    return `data:text/plain;base64,${Buffer.from(qrData).toString('base64')}`;
};

export const generateDriverQRCode = (driverId: string) => {
    const qrData = JSON.stringify({
        type: 'driver',
        driverId,
        timestamp: Date.now()
    });
    
    return `data:text/plain;base64,${Buffer.from(qrData).toString('base64')}`;
};
