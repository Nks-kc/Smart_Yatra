import { IPaymentRequest, IPaymentResponse } from "../../../types/payment.type";
import { IQrScanResponse, ITripRequest, ZodTrip, zodTripSchema } from "../../../types/trip.type";
import TripRepository from "./trip.repository";
import Trip from "../../../models/trip.model";
import axios from "axios";
import { payment_key } from "../../../config/constants";
import mongoose from "mongoose";
import { BadRequestError, UnauthorizedError, InvalidPayloadError } from "../../../types/error.type";

const TripService = {

    async startTrip(driverId: string, routeId: string, startLocation: any) {
        console.log('Starting trip:', { driverId, routeId, startLocation });

        if (!routeId || !startLocation) {
            throw new InvalidPayloadError("Route ID and start location are required");
        }

        // Check if driver already has an active trip
        const existingTrip = await Trip.findOne({
            driverId,
            status: 'active'
        });

        if (existingTrip) {
            throw new BadRequestError("You already have an active trip. Please end it first.");
        }

        // Create new trip
        const trip = new Trip({
            driverId,
            routeId,
            startLocation,
            status: 'active',
            startTime: new Date()
        });

        await trip.save();
        console.log('Trip started:', trip._id);

        return {
            trip: {
                _id: trip._id.toString(),
                driverId: trip.driverId,
                routeId: trip.routeId,
                startTime: trip.startTime,
                status: trip.status,
                currentLocation: trip.startLocation
            }
        };
    },

    async endTrip(tripId: string, driverId: string) {
        console.log('Ending trip:', { tripId, driverId });

        const trip = await Trip.findOne({
            _id: tripId,
            driverId,
            status: 'active'
        });

        if (!trip) {
            throw new BadRequestError("No active trip found");
        }

        trip.status = 'completed';
        trip.endTime = new Date();
        await trip.save();

        console.log('Trip ended:', trip._id);

        return {
            message: "Trip ended successfully",
            trip: {
                _id: trip._id.toString(),
                startTime: trip.startTime,
                endTime: trip.endTime,
                status: trip.status
            }
        };
    },

    async getCurrentTrip(driverId: string) {
        const trip = await Trip.findOne({
            driverId,
            status: 'active'
        }).populate('routeId');

        if (!trip) {
            return null;
        }

        return {
            trip: {
                _id: trip._id.toString(),
                driverId: trip.driverId,
                routeId: trip.routeId,
                startTime: trip.startTime,
                status: trip.status,
                currentLocation: trip.currentLocation
            }
        };
    },

    async updateLocation(tripId: string, driverId: string, location: any) {
        const trip = await Trip.findOne({
            _id: tripId,
            driverId,
            status: 'active'
        });

        if (!trip) {
            throw new BadRequestError("No active trip found");
        }

        trip.currentLocation = location;
        await trip.save();

        return {
            message: "Location updated"
        };
    },

    async handleQrScan(payload: ZodTrip, userId: string): Promise<IQrScanResponse> {

        const result = zodTripSchema.safeParse(payload);
        if (!result.success) throw result.error;
        if (!userId) throw new UnauthorizedError("userId not found")

        const session = await mongoose.startSession();

        try {
            const trip = await TripRepository.tripExists(userId, payload.vehicle, session);
            let response: IQrScanResponse;

            if (!trip) {
                session.startTransaction();

                const tripPayload: ITripRequest = {
                    boardingStop: payload.boardingStop,
                    vehicle: payload.vehicle,
                    user: userId
                };
                const data = await TripRepository.create(tripPayload, session);

                await session.commitTransaction();

                response = {
                    type: "newRide",
                    trip: {
                        tripId: data._id.toString(),
                        boardingStop: data.boardingStop,
                    }
                };
                return response;
            } else {
                session.startTransaction();

                trip.exitStop = payload.exitStop;
                trip.paymentStatus = "pending";
                trip.fare = 25;
                await trip.save({ session });

                const paymentRequestPayload: IPaymentRequest = {
                    return_url: "http://localhost:5173/payment/success",
                    website_url: "http://localhost:5173",
                    amount: trip.fare * 100,
                    purchase_order_id: `payment-id-${trip._id.toString()}`,
                    purchase_order_name: "Fare Payment",
                    product_details: [{
                        identity: trip._id.toString(),
                        name: `${trip.vehicle.vehicleNumber}`,
                        total_price: trip.fare * 100,
                        quantity: 1,
                        unit_price: trip.fare * 100
                    }]
                };

                console.log(paymentRequestPayload)
                console.log(payment_key)

                console.log(`Key ${payment_key}`)
                const paymentResponse = await axios.post<IPaymentResponse>(
                    "https://dev.khalti.com/api/v2/epayment/initiate/",
                    paymentRequestPayload,
                    {
                        headers: {
                            Authorization: `Key ${payment_key}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                await session.commitTransaction();

                response = {
                    type: "payment",
                    payment: paymentResponse.data
                };

                return response;
            }

        } catch (error: any) {
            await session.abortTransaction();
            if (axios.isAxiosError(error)) {
                console.log(error.message)
                console.log("Here is the issue")
                throw new BadRequestError(`Payment initiation failed: ${error.message}`);
            }
            console.log(error.message)
            throw error;

        } finally {
            session.endSession();
        }
    }
};

export default TripService;
