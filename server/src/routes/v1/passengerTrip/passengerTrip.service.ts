import PassengerTrip from "../../../models/passengerTrip.model";
import { InvalidPayloadError, NotFoundError } from "../../../types/error.type";
import { calculateDistance, calculateFare, getFareBreakdown } from "../../../utils/fareCalculator";
import { parseQRCode } from "../../../utils/qrCode";

const PassengerTripService = {
    async handleBoarding(passengerId: string, qrData: string, location: any) {
        // Parse QR code
        const qrInfo = parseQRCode(qrData);
        
        if (!qrInfo || qrInfo.type !== 'trip') {
            throw new InvalidPayloadError("Invalid QR code. Please scan the trip QR code.");
        }
        
        // Check if passenger already has an active trip
        const existingTrip = await PassengerTrip.findOne({
            passengerId,
            status: 'boarded'
        });
        
        if (existingTrip) {
            throw new InvalidPayloadError("You already have an active trip. Please exit first.");
        }
        
        // Validate location
        if (!location || !location.latitude || !location.longitude) {
            throw new InvalidPayloadError("Location is required for boarding");
        }
        
        // Create new passenger trip
        const passengerTrip = new PassengerTrip({
            passengerId,
            driverId: qrInfo.driverId,
            tripId: qrInfo.tripId,
            routeId: qrInfo.routeId,
            boardingStop: {
                name: location.name || "Boarding Location",
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude
                },
                timestamp: new Date()
            },
            status: 'boarded',
            paymentStatus: 'pending'
        });
        
        await passengerTrip.save();
        
        console.log('Passenger boarded:', passengerTrip._id);
        
        return {
            tripId: passengerTrip._id.toString(),
            message: "Boarded successfully! Scan again when you exit.",
            boardingTime: passengerTrip.boardingStop.timestamp,
            boardingLocation: passengerTrip.boardingStop.name
        };
    },
    
    async handleExit(passengerId: string, qrData: string, location: any) {
        // Parse QR code
        const qrInfo = parseQRCode(qrData);
        
        if (!qrInfo || qrInfo.type !== 'trip') {
            throw new InvalidPayloadError("Invalid QR code. Please scan the trip QR code.");
        }
        
        // Find active trip for this passenger
        const trip = await PassengerTrip.findOne({
            passengerId,
            tripId: qrInfo.tripId,
            status: 'boarded'
        });
        
        if (!trip) {
            throw new NotFoundError("No active trip found. Please board first by scanning the QR code.");
        }
        
        // Validate location
        if (!location || !location.latitude || !location.longitude) {
            throw new InvalidPayloadError("Location is required for exit");
        }
        
        // Calculate distance
        const distance = calculateDistance(
            trip.boardingStop.location.latitude,
            trip.boardingStop.location.longitude,
            location.latitude,
            location.longitude
        );
        
        // Calculate fare
        const fare = calculateFare(distance);
        const fareBreakdown = getFareBreakdown(distance);
        
        // Update trip
        trip.exitStop = {
            name: location.name || "Exit Location",
            location: {
                latitude: location.latitude,
                longitude: location.longitude
            },
            timestamp: new Date()
        };
        trip.distance = distance;
        trip.fare = fare;
        trip.status = 'completed';
        
        await trip.save();
        
        console.log('Passenger exited:', {
            tripId: trip._id,
            distance,
            fare
        });
        
        return {
            tripId: trip._id.toString(),
            boardingLocation: trip.boardingStop.name,
            exitLocation: trip.exitStop.name,
            boardingTime: trip.boardingStop.timestamp,
            exitTime: trip.exitStop.timestamp,
            distance: distance,
            fare: fare,
            fareBreakdown: fareBreakdown,
            paymentStatus: trip.paymentStatus,
            message: `Trip completed! Distance: ${distance.toFixed(2)} km. Total fare: Rs ${fare}`
        };
    },
    
    async getCurrentTrip(passengerId: string) {
        const trip = await PassengerTrip.findOne({
            passengerId,
            status: 'boarded'
        }).populate('driverId', 'username email');
        
        if (!trip) {
            return null;
        }
        
        return {
            tripId: trip._id.toString(),
            boardingLocation: trip.boardingStop.name,
            boardingTime: trip.boardingStop.timestamp,
            driver: trip.driverId,
            status: trip.status
        };
    },
    
    async getTripHistory(passengerId: string) {
        const trips = await PassengerTrip.find({
            passengerId,
            status: { $in: ['completed', 'cancelled'] }
        })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('driverId', 'username');
        
        return trips.map(trip => ({
            tripId: trip._id.toString(),
            boardingLocation: trip.boardingStop.name,
            exitLocation: trip.exitStop?.name,
            boardingTime: trip.boardingStop.timestamp,
            exitTime: trip.exitStop?.timestamp,
            distance: trip.distance,
            fare: trip.fare,
            paymentStatus: trip.paymentStatus,
            status: trip.status,
            driver: trip.driverId
        }));
    },
    
    async payForTrip(passengerId: string, tripId: string) {
        const trip = await PassengerTrip.findOne({
            _id: tripId,
            passengerId,
            status: 'completed',
            paymentStatus: 'pending'
        });
        
        if (!trip) {
            throw new NotFoundError("Trip not found or already paid");
        }
        
        // In a real app, you would integrate with a payment gateway here
        // For now, we'll just mark it as paid
        
        trip.paymentStatus = 'paid';
        await trip.save();
        
        return {
            tripId: trip._id.toString(),
            fare: trip.fare,
            paymentStatus: trip.paymentStatus,
            message: "Payment successful! Thank you for using Smart Yatra."
        };
    }
};

export default PassengerTripService;
