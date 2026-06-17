import { FastifyPluginAsync } from 'fastify';
interface Booking {
    id: string;
    guideId: string;
    customerId: string;
    tripType: 'half-day' | 'full-day' | 'overnight';
    groupSize: number;
    date: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    price: number;
    depositPaid: boolean;
    specialRequests?: string;
    createdAt: string;
    updatedAt: string;
}
interface WeatherData {
    condition: 'clear' | 'rain' | 'storm' | 'wind';
    windSpeed: number;
    waveHeight: number;
    suitable: boolean;
}
declare const bookingRoutes: FastifyPluginAsync;
export { bookingRoutes, Booking, WeatherData };
//# sourceMappingURL=booking.d.ts.map