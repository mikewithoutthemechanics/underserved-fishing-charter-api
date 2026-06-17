import { FastifyPluginAsync } from 'fastify';
interface Customer {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    bookings: string[];
    createdAt: string;
}
declare const customerRoutes: FastifyPluginAsync;
export { customerRoutes, Customer };
//# sourceMappingURL=customer.d.ts.map