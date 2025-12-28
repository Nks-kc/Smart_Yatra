import { asyncHandler } from "../../../utils/asyncHandler";
import { Request, Response } from "express";
import { sendSuccess } from "../../../utils/responseHelper";
import TripService from "./trip.service";

const TripController = {
    startTrip: asyncHandler(async (req: Request, res: Response) => {
        const driverId = (req as any).user.userId;
        const { routeId, startLocation } = req.body;
        
        console.log('Start trip request:', { driverId, routeId, startLocation });
        
        const result = await TripService.startTrip(driverId, routeId, startLocation);
        sendSuccess(res, result, "Trip started successfully", 201);
    }),
    
    endTrip: asyncHandler(async (req: Request, res: Response) => {
        const driverId = (req as any).user.userId;
        const { tripId } = req.params;
        
        const result = await TripService.endTrip(tripId, driverId);
        sendSuccess(res, result, "Trip ended successfully", 200);
    }),
    
    getCurrentTrip: asyncHandler(async (req: Request, res: Response) => {
        const driverId = (req as any).user.userId;
        
        const result = await TripService.getCurrentTrip(driverId);
        sendSuccess(res, result, "Current trip fetched", 200);
    }),
    
    updateLocation: asyncHandler(async (req: Request, res: Response) => {
        const driverId = (req as any).user.userId;
        const { tripId } = req.params;
        const { location } = req.body;
        
        const result = await TripService.updateLocation(tripId, driverId, location);
        sendSuccess(res, result, "Location updated", 200);
    }),
    
    handleQrScan: asyncHandler(async (req: Request, res: Response) => {
        const payload = req.body;
        const userId = (req as any).user.userId;
        
        const result = await TripService.handleQrScan(payload, userId);
        sendSuccess(res, result, "QR scan processed", 200);
    })
};

export default TripController;
