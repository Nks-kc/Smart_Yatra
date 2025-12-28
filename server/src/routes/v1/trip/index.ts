import express from "express";
import TripController from "./trip.controller";
import { protect } from "../../../middlewares/auth.middleware";

const router = express.Router();

// Driver routes
router.post("/start", protect("driver"), TripController.startTrip);
router.post("/:tripId/end", protect("driver"), TripController.endTrip);
router.get("/current", protect("driver"), TripController.getCurrentTrip);
router.put("/:tripId/location", protect("driver"), TripController.updateLocation);

// Passenger route
router.post("/scan", protect("passenger"), TripController.handleQrScan);

export default router;
