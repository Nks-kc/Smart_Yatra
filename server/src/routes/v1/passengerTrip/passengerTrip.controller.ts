import { Request, Response } from "express";
import { asyncHandler } from "../../../utils/asyncHandler";
import { sendSuccess } from "../../../utils/responseHelper";
import PassengerTripService from "./passengerTrip.service";

const PassengerTripController = {
    // Scan QR code when boarding (first scan)
    scanBoarding: asyncHandler(async (req: Request, res: Response) => {
        const { qrData, location } = req.body;
        const userId = (req as any).user.userId;
        
        console.log('Boarding scan:', { qrData, location, userId });
        
        const trip = await PassengerTripService.handleBoarding(userId, qrData, location);
        sendSuccess(res, trip, "Boarded successfully! Scan again when you exit.", 201);
    }),
    
    // Scan QR code when exiting (second scan)
    scanExit: asyncHandler(async (req: Request, res: Response) => {
        const { qrData, location } = req.body;
        const userId = (req as any).user.userId;
        
        console.log('Exit scan:', { qrData, location, userId });
        
        const trip = await PassengerTripService.handleExit(userId, qrData, location);
        sendSuccess(res, trip, "Trip completed! Please pay the fare.", 200);
    }),
    
    // Get current active trip for passenger
    getCurrentTrip: asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user.userId;
        
        const trip = await PassengerTripService.getCurrentTrip(userId);
        sendSuccess(res, trip, "Current trip fetched", 200);
    }),
    
    // Get trip history
    getTripHistory: asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user.userId;
        
        const trips = await PassengerTripService.getTripHistory(userId);
        sendSuccess(res, trips, "Trip history fetched", 200);
    }),
    
    // Pay for trip
    payForTrip: asyncHandler(async (req: Request, res: Response) => {
        const { tripId } = req.params;
        const userId = (req as any).user.userId;
        
        const trip = await PassengerTripService.payForTrip(userId, tripId);
        sendSuccess(res, trip, "Payment successful!", 200);
    })
};

export default PassengerTripController;
