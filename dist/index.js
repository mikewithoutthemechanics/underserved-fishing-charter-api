import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import jwt from '@fastify/jwt';
import { bookingRoutes } from './routes/booking.js';
import { waiverRoutes } from './routes/waiver.js';
import { customerRoutes } from './routes/customer.js';
const app = Fastify({ logger: true });
await app.register(cors, { origin: true });
await app.register(swagger);
await app.register(jwt, { secret: process.env.JWT_SECRET || 'dev-secret' });
await app.register(bookingRoutes, { prefix: '/api/bookings' });
await app.register(waiverRoutes, { prefix: '/api/waivers' });
await app.register(customerRoutes, { prefix: '/api/customers' });
const start = async () => {
    try {
        const port = parseInt(process.env.PORT || '3001');
        await app.listen({ port });
        app.swagger();
        console.log(`Fishing Charter Booking API running on port ${port}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
start();
