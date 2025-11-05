// controllers/deliveryService.js
const { Client } = require('@googlemaps/google-maps-services-js');
const dotenv = require('dotenv');
dotenv.config({ path: '../config/.env' });

const client = new Client({});
const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

/**
 * Calculates the shortest driving route between two points.
 * @param {Array<Number>} originCoords - [longitude, latitude] of pickup/inspection center.
 * @param {Array<Number>} destinationCoords - [longitude, latitude] of high-need area.
 * @returns {Object} Route data (distance, duration, polyline).
 */
exports.getShortestRoute = async (originCoords, destinationCoords) => {
    // Convert GeoJSON [lon, lat] to API required {lat, lng}
    const origin = { lat: originCoords[1], lng: originCoords[0] };
    const destination = { lat: destinationCoords[1], lng: destinationCoords[0] };

    const params = {
        origin: origin,
        destination: destination,
        mode: 'driving',
        drivingOptions: { trafficModel: 'best_guess' },
        key: GOOGLE_API_KEY,
    };

    try {
        const response = await client.directions({ params: params });

        if (response.data.routes && response.data.routes.length > 0) {
            const route = response.data.routes[0];
            const leg = route.legs[0];

            return {
                distance: leg.distance.text,
                duration: leg.duration.text,
                routePath: route.overview_polyline.points,
                summary: route.summary,
            };
        } else {
            return { distance: 'N/A', duration: 'N/A', routePath: null, summary: 'No route found' };
        }
    } catch (error) {
        console.error('Error calling Google Maps Directions API:', error.message);
        return { distance: 'Error', duration: 'Error', routePath: null, summary: 'API failure' };
    }
};