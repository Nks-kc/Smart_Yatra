import { asyncHandler } from "../../../utils/asyncHandler";
import { Request, Response } from "express";
import BusstopService from "./busstop.service";
import { sendSuccess } from "../../../utils/responseHelper";

const BusstopController = {
    create: asyncHandler(async (req: Request, res: Response) => {
        const payload = req.body
        console.log('Creating bus stop with payload:', payload)

        const busstop = await BusstopService.create(payload)
        sendSuccess(res, busstop, "Bus stop created successfully", 201)
    }),
    
    getAll: asyncHandler(async (_req: Request, res: Response) => {
        const busstops = await BusstopService.getAll()
        sendSuccess(res, busstops, "Bus stops fetched successfully", 200)
    }),
    
    getByRoute: asyncHandler(async (req: Request, res: Response) => {
        const { routeId } = req.params
        const busstops = await BusstopService.getByRoute(routeId)
        sendSuccess(res, busstops, "Bus stop data fetched successfully", 200)
    }),
    
    update: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params
        const payload = req.body
        const busstop = await BusstopService.update(id, payload)
        sendSuccess(res, busstop, "Bus stop updated successfully", 200)
    }),
    
    delete: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params
        await BusstopService.delete(id)
        sendSuccess(res, null, "Bus stop deleted successfully", 200)
    }),
}

export default BusstopController
