import express from "express";
import PassengerTripController from "./passengerTrip.controller";
import { protect } from "../../../middlewares/auth.middleware";

const router = express.Router();

// All routes require passenger authentication
router.post("/board", protect("passenger"), PassengerTripController.scanBoarding);
router.post("/exit", protect("passenger"), PassengerTripController.scanExit);
router.get("/current", protect("passenger"), PassengerTripController.getCurrentTrip);
router.get("/history", protect("passenger"), PassengerTripController.getTripHistory);
router.post("/:tripId/pay", protect("passenger"), PassengerTripController.payForTrip);

export default router;
