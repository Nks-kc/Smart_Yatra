import express from "express";
import AuthController from "./auth.controller";

const router = express.Router();

// Changed from /register to /signup to match frontend
router.post("/signup", AuthController.register);
router.post("/login", AuthController.login);
router.post("/refresh", AuthController.refresh);

export default router;
