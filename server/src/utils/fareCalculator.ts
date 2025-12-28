// Fare Calculation System
// Base fare: Rs 10
// Additional: Rs 2 per 3 km after base distance

const BASE_FARE = 10;           // Rs 10 base fare
const BASE_DISTANCE = 3;        // First 3 km included in base fare
const RATE_PER_3KM = 2;         // Rs 2 for every additional 3 km

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
    lat1: number, 
    lon1: number, 
    lat2: number, 
    lon2: number
): number => {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

const toRad = (value: number): number => {
    return value * Math.PI / 180;
};

/**
 * Calculate fare based on distance
 * Base fare: Rs 10 for first 3 km
 * Additional: Rs 2 per 3 km
 */
export const calculateFare = (distanceInKm: number): number => {
    if (distanceInKm <= 0) {
        return 0;
    }
    
    // If distance is within base distance, return base fare
    if (distanceInKm <= BASE_DISTANCE) {
        return BASE_FARE;
    }
    
    // Calculate additional distance beyond base distance
    const additionalDistance = distanceInKm - BASE_DISTANCE;
    
    // Calculate number of 3 km segments (round up)
    const additionalSegments = Math.ceil(additionalDistance / 3);
    
    // Calculate total fare
    const totalFare = BASE_FARE + (additionalSegments * RATE_PER_3KM);
    
    return totalFare;
};

/**
 * Get fare breakdown for display
 */
export const getFareBreakdown = (distanceInKm: number) => {
    const fare = calculateFare(distanceInKm);
    
    if (distanceInKm <= BASE_DISTANCE) {
        return {
            distance: distanceInKm,
            baseFare: BASE_FARE,
            additionalFare: 0,
            totalFare: fare,
            breakdown: `Base fare for ${distanceInKm.toFixed(2)} km`
        };
    }
    
    const additionalDistance = distanceInKm - BASE_DISTANCE;
    const additionalSegments = Math.ceil(additionalDistance / 3);
    const additionalFare = additionalSegments * RATE_PER_3KM;
    
    return {
        distance: distanceInKm,
        baseFare: BASE_FARE,
        additionalFare: additionalFare,
        totalFare: fare,
        breakdown: `Base Rs ${BASE_FARE} (${BASE_DISTANCE} km) + Rs ${additionalFare} (${additionalDistance.toFixed(2)} km additional)`
    };
};

// Example usage and test cases
export const testFareCalculation = () => {
    console.log("\n=== Fare Calculation Test Cases ===");
    
    const testCases = [
        { distance: 1, expected: 10 },
        { distance: 3, expected: 10 },
        { distance: 4, expected: 12 },
        { distance: 6, expected: 12 },
        { distance: 7, expected: 14 },
        { distance: 9, expected: 14 },
        { distance: 10, expected: 16 },
        { distance: 15, expected: 18 }
    ];
    
    testCases.forEach(({ distance, expected }) => {
        const fare = calculateFare(distance);
        const breakdown = getFareBreakdown(distance);
        console.log(`\n${distance} km: Rs ${fare} (Expected: Rs ${expected})`);
        console.log(`  ${breakdown.breakdown}`);
    });
    
    console.log("\n=== End Test Cases ===\n");
};
