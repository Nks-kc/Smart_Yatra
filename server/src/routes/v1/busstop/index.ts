import express from "express"
import BusstopController from "./busstop.controller"
import { protect } from "../../../middlewares/auth.middleware"

const router = express.Router()

// Public routes
router.get("/", BusstopController.getAll)

// Admin protected routes
router.post("/", protect("admin"), BusstopController.create)
router.put("/:id", protect("admin"), BusstopController.update)
router.delete("/:id", protect("admin"), BusstopController.delete)

export default router
