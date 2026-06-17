import { FastifyPluginAsync } from 'fastify';
interface Waiver {
    id: string;
    customerId: string;
    bookingId: string;
    content: string;
    signature?: string;
    signedAt?: string;
    ipAddress?: string;
    version: number;
    createdAt: string;
}
declare const waiverRoutes: FastifyPluginAsync;
export { waiverRoutes, Waiver };
//# sourceMappingURL=waiver.d.ts.map