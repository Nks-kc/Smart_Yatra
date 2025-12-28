import { IBusstopResponse } from "./busstop.type"
import { ILocation } from "./location.type"
import { z } from "zod"
import { zodLocationSchema } from "./location.type"
import mongoose from "mongoose"

export interface IRoute {
    routeId: string
    name: string
    startPoint: string
    endPoint: string
    distance?: number
    stops?: mongoose.Types.ObjectId[]
    isActive?: boolean
    // Legacy fields for backwards compatibility
    start?: ILocation
    end?: ILocation
    fair?: number
}

export const routeZodSchema = z.object({
    name: z.string().trim(),
    startPoint: z.string().optional(),
    endPoint: z.string().optional(),
    distance: z.number().optional(),
    stops: z.array(z.string()).optional(),
    // Legacy support
    start: zodLocationSchema.optional(),
    end: zodLocationSchema.optional(),
    fair: z.number().optional(),
})

export type ZodRoute = z.infer<typeof routeZodSchema>

export interface IRouteResponse {
    routeId: string
    _id?: string
    name: string
    startPoint: string
    endPoint: string
    distance?: number
    stops?: IBusstopResponse[] | string[]
    isActive?: boolean
    // Legacy fields
    start?: ILocation
    end?: ILocation
    fair?: number
}
