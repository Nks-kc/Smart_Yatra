import mongoose from "mongoose"
import { locationSchema } from "./location.model"

export interface IDriverTrip {
    driverId: mongoose.Types.ObjectId;
    routeId: mongoose.Types.ObjectId;
    startLocation?: any;
    currentLocation?: any;
    startTime: Date;
    endTime?: Date;
    status: 'active' | 'completed' | 'cancelled';
    // Legacy fields for backward compatibility
    boardingStop?: any;
    exitStop?: any;
    fare?: number;
    paymentStatus?: string;
    vehicle?: mongoose.Types.ObjectId;
    user?: mongoose.Types.ObjectId;
}

const tripSchema = new mongoose.Schema<IDriverTrip>({
    driverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "route"
    },
    startLocation: locationSchema,
    currentLocation: locationSchema,
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: Date,
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled'],
        default: 'active'
    },
    // Legacy fields
    boardingStop: locationSchema,
    exitStop: locationSchema,
    fare: {
        type: Number,
        default: 0
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending"
    },
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "vehicle"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }
}, {
    timestamps: true
})

const Trip = mongoose.model<IDriverTrip>("trip", tripSchema)

export default Trip
