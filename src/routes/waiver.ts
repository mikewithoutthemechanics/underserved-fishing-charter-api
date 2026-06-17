import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const createWaiverSchema = z.object({
  customerId: z.string().uuid(),
  bookingId: z.string().uuid(),
  content: z.string(),
  requiredClauses: z.array(z.string())
});

const signWaiverSchema = z.object({
  customerId: z.string().uuid(),
  signature: z.string(),
  ipAddress: z.string().optional()
});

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

const DEFAULT_WAIVER_CONTENT = `
Liability Release and Waiver Form

I, the undersigned, acknowledge that fishing and outdoor activities involve inherent risks including but not limited to:
- Weather-related hazards (storms, high winds, rough seas)
- Equipment malfunctions
- Personal injury or illness
- Property damage

I voluntarily assume all risks and release the guide from liability for any injury, loss, or damage.
`;

const waiverRoutes: FastifyPluginAsync = async (fastify) => {
  // Create waiver for booking
  fastify.post('/', {
    schema: { body: createWaiverSchema.shape }
  }, async (request, reply) => {
    const data = createWaiverSchema.parse(request.body);
    
    const waiver: Waiver = {
      id: crypto.randomUUID(),
      customerId: data.customerId,
      bookingId: data.bookingId,
      content: data.content || DEFAULT_WAIVER_CONTENT,
      version: 1,
      createdAt: new Date().toISOString()
    };
    
    return { waiver, requiresSignature: true };
  });

  // Get waiver for booking
  fastify.get('/booking/:bookingId', async (request) => {
    const { bookingId } = request.params as { bookingId: string };
    // In production: fetch from database
    return { waiver: null };
  });

  // Sign waiver digitally
  fastify.post('/:id/sign', {
    schema: { body: signWaiverSchema.shape }
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { customerId, signature, ipAddress } = signWaiverSchema.parse(request.body);
    
    // In production: store signature data
    return {
      waiver: {
        id,
        customerId,
        signature,
        signedAt: new Date().toISOString(),
        ipAddress: ipAddress || request.ip
      },
      signed: true
    };
  });

  // Verify waiver signature
  fastify.get('/:id/verify', async (request) => {
    const { id } = request.params as { id: string };
    // In production: verify signature exists and is valid
    return { valid: true, signedAt: null };
  });

  // Get waiver templates for different activities
  fastify.get('/templates', async () => {
    return {
      templates: [
        { id: 'fishing', name: 'Fishing Charter Waiver', category: 'outdoor' },
        { id: 'hunting', name: 'Hunting Guide Waiver', category: 'outdoor' },
        { id: 'kayak', name: 'Kayak Tour Waiver', category: 'water' },
        { id: 'hiking', name: 'Hiking Guide Waiver', category: 'land' }
      ]
    };
  });
};

export { waiverRoutes, Waiver };