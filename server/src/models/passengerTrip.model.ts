import mongoose from "mongoose"
import { locationSchema } from "./location.model"

export interface IPassengerTrip {
    passengerId: mongoose.Types.ObjectId;
    driverId: mongoose.Types.ObjectId;
    tripId: string;
    routeId: mongoose.Types.ObjectId;
    boardingStop: {
        name: string;
        location: {
            latitude: number;
            longitude: number;
        };
        timestamp: Date;
    };
    exitStop?: {
        name: string;
        location: {
            latitude: number;
            longitude: number;
        };
        timestamp: Date;
    };
    distance?: number;
    fare?: number;
    status: 'boarded' | 'completed' | 'cancelled';
    paymentStatus: 'pending' | 'paid' | 'failed';
    createdAt?: Date;
    updatedAt?: Date;
}

const passengerTripSchema = new mongoose.Schema<IPassengerTrip>({
    passengerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    driverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    tripId: {
        type: String,
        required: true
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "route"
    },
    boardingStop: {
        name: String,
        location: locationSchema,
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    exitStop: {
        name: String,
        location: locationSchema,
        timestamp: Date
    },
    distance: {
        type: Number,
        default: 0
    },
    fare: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['boarded', 'completed', 'cancelled'],
        default: 'boarded'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    }
}, {
    timestamps: true
})

const PassengerTrip = mongoose.model<IPassengerTrip>("passengerTrip", passengerTripSchema)

export default PassengerTrip
