import { InvalidPayloadError, NotFoundError } from "../../../types/error.type"
import RouteRepository from "./route.repository"
import Route from "../../../models/route.model"

const RouteService = {
    async create(payload: any) {
        console.log('RouteService.create called with:', payload)
        
        // Validate required fields
        if (!payload.name || !payload.startPoint || !payload.endPoint) {
            throw new InvalidPayloadError("Name, start point, and end point are required")
        }

        // Generate routeId if not provided
        if (!payload.routeId) {
            const count = await Route.countDocuments()
            payload.routeId = `ROUTE-${String(count + 1).padStart(3, '0')}`
        }

        // Ensure stops is an array
        if (!payload.stops) {
            payload.stops = []
        }

        const route = await RouteRepository.create(payload)
        console.log('Route created:', route)
        
        return {
            _id: route._id.toString(),
            routeId: route.routeId,
            name: route.name,
            startPoint: route.startPoint,
            endPoint: route.endPoint,
            distance: route.distance || 0,
            stops: route.stops || [],
            isActive: route.isActive
        }
    },
    
    async getAll() {
        const routes = await RouteRepository.getAll()
        return routes.map(route => ({
            _id: route._id.toString(),
            routeId: route.routeId,
            name: route.name,
            startPoint: route.startPoint,
            endPoint: route.endPoint,
            distance: route.distance || 0,
            stops: route.stops || [],
            isActive: route.isActive
        }))
    },
    
    async getById(id: string) {
        if (!id) throw new InvalidPayloadError("Id is required")
        
        const route = await RouteRepository.getById(id)
        if (!route) throw new NotFoundError("Route not found")
        
        return {
            _id: route._id.toString(),
            routeId: route.routeId,
            name: route.name,
            startPoint: route.startPoint,
            endPoint: route.endPoint,
            distance: route.distance || 0,
            stops: route.stops || [],
            isActive: route.isActive
        }
    },
    
    async update(id: string, payload: any) {
        if (!id) throw new InvalidPayloadError("Id is required")
        
        const route = await Route.findByIdAndUpdate(id, payload, { new: true })
        if (!route) throw new NotFoundError("Route not found")
        
        return {
            _id: route._id.toString(),
            routeId: route.routeId,
            name: route.name,
            startPoint: route.startPoint,
            endPoint: route.endPoint,
            distance: route.distance || 0,
            stops: route.stops || [],
            isActive: route.isActive
        }
    },
    
    async delete(id: string) {
        if (!id) throw new InvalidPayloadError("Id is required")
        
        const route = await Route.findByIdAndDelete(id)
        if (!route) throw new NotFoundError("Route not found")
        
        return true
    }
}

export default RouteService
