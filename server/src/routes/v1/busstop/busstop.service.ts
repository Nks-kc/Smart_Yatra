import { InvalidPayloadError, NotFoundError } from "../../../types/error.type"
import BusStop from "../../../models/busstop.model"
import BusstopRepository from "./busstop.repository"

const BusstopService = {
    async create(payload: any) {
        console.log('BusstopService.create called with:', payload)
        
        // Validate required fields
        if (!payload.name) {
            throw new InvalidPayloadError("Bus stop name is required")
        }
        
        if (!payload.location || !payload.location.latitude || !payload.location.longitude) {
            throw new InvalidPayloadError("Location with latitude and longitude is required")
        }

        const busstop = await BusstopRepository.create(payload)
        console.log('Bus stop created:', busstop)
        
        return {
            _id: busstop._id.toString(),
            name: busstop.name,
            location: busstop.location
        }
    },
    
    async getAll() {
        const busstops = await BusStop.find()
        return busstops.map(stop => ({
            _id: stop._id.toString(),
            name: stop.name,
            location: stop.location
        }))
    },
    
    async getByRoute(routeId: string) {
        if (!routeId) throw new InvalidPayloadError("Route ID is required")
        
        const busstops = await BusstopRepository.getByRoute(routeId)
        return busstops.map(stop => ({
            _id: stop._id.toString(),
            name: stop.name,
            location: stop.location
        }))
    },
    
    async update(id: string, payload: any) {
        if (!id) throw new InvalidPayloadError("Bus stop ID is required")
        
        const busstop = await BusStop.findByIdAndUpdate(id, payload, { new: true })
        if (!busstop) throw new NotFoundError("Bus stop not found")
        
        return {
            _id: busstop._id.toString(),
            name: busstop.name,
            location: busstop.location
        }
    },
    
    async delete(id: string) {
        if (!id) throw new InvalidPayloadError("Bus stop ID is required")
        
        const busstop = await BusStop.findByIdAndDelete(id)
        if (!busstop) throw new NotFoundError("Bus stop not found")
        
        return true
    }
}

export default BusstopService
