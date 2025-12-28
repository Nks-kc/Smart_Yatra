import mongoose from "mongoose"
import { IRoute } from "../types/route.type"

const routeSchema = new mongoose.Schema<IRoute>({
    routeId: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    startPoint: {
        type: String,
        required: true
    },
    endPoint: {
        type: String,
        required: true
    },
    distance: {
        type: Number,
        default: 0
    },
    stops: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "busstop"
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
})

routeSchema.set("toJSON", { virtuals: true })
routeSchema.set("toObject", { virtuals: true })

const Route = mongoose.model<IRoute>("route", routeSchema)
export default Route
