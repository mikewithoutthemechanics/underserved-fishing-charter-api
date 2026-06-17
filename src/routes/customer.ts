import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const createCustomerSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional()
});

interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  bookings: string[];
  createdAt: string;
}

const customerRoutes: FastifyPluginAsync = async (fastify) => {
  // Create customer
  fastify.post('/', {
    schema: { body: createCustomerSchema.shape }
  }, async (request, reply) => {
    const data = createCustomerSchema.parse(request.body);
    
    const customer: Customer = {
      id: crypto.randomUUID(),
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      bookings: [],
      createdAt: new Date().toISOString()
    };
    
    return { customer };
  });

  // Get customer by ID
  fastify.get('/:id', async (request) => {
    const { id } = request.params as { id: string };
    // In production: fetch from database
    return { customer: null };
  });

  // Get customer bookings
  fastify.get('/:id/bookings', async (request) => {
    const { id } = request.params as { id: string };
    // In production: fetch customer bookings
    return { bookings: [] };
  });

  // Request automated review after trip
  fastify.post('/:id/review-request', async (request) => {
    const { id } = request.params as { id: string };
    // In production: send SMS/email review request
    return { message: 'Review request sent' };
  });
};

export { customerRoutes, Customer };