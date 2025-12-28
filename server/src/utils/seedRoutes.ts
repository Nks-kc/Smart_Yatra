import Route from "../models/route.model";
import BusStop from "../models/busstop.model";

// Araniko Highway Bus Stops
const aranikoHighwayStops = [
    { name: "Maitighar", location: { latitude: 27.7000, longitude: 85.3200 } },
    { name: "Baneswor", location: { latitude: 27.6950, longitude: 85.3450 } },
    { name: "Tinkune", location: { latitude: 27.6900, longitude: 85.3500 } },
    { name: "Koteshwor", location: { latitude: 27.6800, longitude: 85.3550 } },
    { name: "Jadibuti", location: { latitude: 27.6750, longitude: 85.3600 } },
    { name: "Suryabinayak", location: { latitude: 27.6700, longitude: 85.3700 } },
    { name: "Bhaktapur Chowk", location: { latitude: 27.6720, longitude: 85.4280 } },
    { name: "Dhulikhel", location: { latitude: 27.6200, longitude: 85.5450 } }
];

// Ring Road Bus Stops
const ringRoadStops = [
    { name: "Kalanki", location: { latitude: 27.6940, longitude: 85.2800 } },
    { name: "Kalimati", location: { latitude: 27.6970, longitude: 85.2900 } },
    { name: "Sorakhutte", location: { latitude: 27.7020, longitude: 85.2950 } },
    { name: "Maharajgunj", location: { latitude: 27.7350, longitude: 85.3250 } },
    { name: "Chakrapath", location: { latitude: 27.7400, longitude: 85.3350 } },
    { name: "Chabahil", location: { latitude: 27.7200, longitude: 85.3500 } },
    { name: "Banasthali", location: { latitude: 27.7100, longitude: 85.3400 } },
    { name: "Koteshwor Junction", location: { latitude: 27.6800, longitude: 85.3500 } },
    { name: "Balkhu", location: { latitude: 27.6800, longitude: 85.2950 } },
    { name: "Satdobato", location: { latitude: 27.6600, longitude: 85.3300 } }
];

export const seedRoutesAndStops = async () => {
    try {
        // Check if routes already exist
        const existingRoutes = await Route.countDocuments();
        if (existingRoutes > 0) {
            console.log("ℹ️  Routes and stops already seeded");
            return;
        }

        console.log("🌱 Seeding routes and bus stops...");

        // Create Araniko Highway stops
        const aranikoStops = await BusStop.insertMany(aranikoHighwayStops);
        console.log(`✅ Created ${aranikoStops.length} Araniko Highway stops`);

        // Create Ring Road stops
        const ringStops = await BusStop.insertMany(ringRoadStops);
        console.log(`✅ Created ${ringStops.length} Ring Road stops`);

        // Create Araniko Highway Route
        const aranikoRoute = new Route({
            routeId: "ARANIKO-001",
            name: "Araniko Highway - Maitighar to Dhulikhel",
            startPoint: "Maitighar",
            endPoint: "Dhulikhel",
            distance: 30.5,
            stops: aranikoStops.map(stop => stop._id),
            isActive: true
        });
        await aranikoRoute.save();
        console.log("✅ Created Araniko Highway route");

        // Create Ring Road Route (Full Circle)
        const ringRoute = new Route({
            routeId: "RINGROAD-001",
            name: "Ring Road - Full Circle",
            startPoint: "Kalanki",
            endPoint: "Kalanki",
            distance: 27.0,
            stops: ringStops.map(stop => stop._id),
            isActive: true
        });
        await ringRoute.save();
        console.log("✅ Created Ring Road route");

        // Create Ring Road - North Section
        const ringNorthStops = ringStops.filter(stop => 
            ["Maharajgunj", "Chakrapath", "Chabahil", "Banasthali"].includes(stop.name)
        );
        const ringNorthRoute = new Route({
            routeId: "RINGROAD-NORTH-001",
            name: "Ring Road - North Section",
            startPoint: "Maharajgunj",
            endPoint: "Banasthali",
            distance: 8.5,
            stops: ringNorthStops.map(stop => stop._id),
            isActive: true
        });
        await ringNorthRoute.save();
        console.log("✅ Created Ring Road North Section route");

        // Create Araniko Highway - Short Route (Maitighar to Bhaktapur)
        const aranikoShortStops = aranikoStops.filter(stop => 
            stop.name !== "Dhulikhel"
        );
        const aranikoShortRoute = new Route({
            routeId: "ARANIKO-SHORT-001",
            name: "Araniko Highway - Maitighar to Bhaktapur",
            startPoint: "Maitighar",
            endPoint: "Bhaktapur Chowk",
            distance: 13.5,
            stops: aranikoShortStops.map(stop => stop._id),
            isActive: true
        });
        await aranikoShortRoute.save();
        console.log("✅ Created Araniko Highway Short route");

        console.log("🎉 Successfully seeded all routes and bus stops!");
        console.log(`📊 Total: 4 routes, ${aranikoStops.length + ringStops.length} bus stops`);

    } catch (error) {
        console.error("❌ Error seeding routes and stops:", error);
    }
};
