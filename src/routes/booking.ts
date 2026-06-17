import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const createBookingSchema = z.object({
  customerId: z.string().uuid(),
  tripType: z.enum(['half-day', 'full-day', 'overnight']),
  groupSize: z.number().min(1).max(20),
  date: z.string().datetime(),
  specialRequests: z.string().optional()
});

const updateBookingSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  notes: z.string().optional()
});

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

const getTripPrice = (tripType: string, groupSize: number): number => {
  const basePrices = { 'half-day': 150, 'full-day': 250, 'overnight': 400 };
  const base = basePrices[tripType as keyof typeof basePrices];
  const perPerson = tripType === 'half-day' ? 25 : tripType === 'full-day' ? 40 : 60;
  return base + (perPerson * Math.max(0, groupSize - 2));
};

const getWeatherCondition = async (date: string, location: string): Promise<WeatherData> => {
  // Simulated weather API - in production, integrate with NOAA/MetWeather API
  const conditions = ['clear', 'rain', 'storm', 'wind'] as const;
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  
  return {
    condition,
    windSpeed: Math.random() * 30,
    waveHeight: Math.random() * 10,
    suitable: condition !== 'storm' && condition !== 'wind' || Math.random() > 0.3
  };
};

const isWeatherSuitable = (weather: WeatherData, tripType: string): boolean => {
  if (!weather.suitable) return false;
  if (weather.windSpeed > 25) return false;
  if (tripType !== 'half-day' && weather.waveHeight > 6) return false;
  return true;
};

const bookingRoutes: FastifyPluginAsync = async (fastify) => {
  // Create booking
  fastify.post('/', {
    schema: { body: createBookingSchema.shape }
  }, async (request, reply) => {
    const data = createBookingSchema.parse(request.body);
    
    const price = getTripPrice(data.tripType, data.groupSize);
    const deposit = price * 0.3;
    
    // Check weather suitability (would be real API in production)
    const weather = await getWeatherCondition(data.date, 'default');
    
    if (!isWeatherSuitable(weather, data.tripType)) {
      return reply.code(400).send({
        error: 'Weather unsuitable',
        weather: weather.condition
      });
    }
    
    const booking: Booking = {
      id: crypto.randomUUID(),
      guideId: 'guide-id',
      customerId: data.customerId,
      tripType: data.tripType,
      groupSize: data.groupSize,
      date: data.date,
      status: 'pending',
      price,
      depositPaid: false,
      specialRequests: data.specialRequests,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return { booking, depositDue: deposit };
  });

  // Get booking by ID
  fastify.get('/:id', async (request) => {
    const { id } = request.params as { id: string };
    // In production: fetch from database
    return { booking: null };
  });

  // List bookings for guide
  fastify.get('/guide/:guideId', async (request) => {
    const { guideId } = request.params as { guideId: string };
    // In production: fetch from database
    return { bookings: [] };
  });

  // Update booking
  fastify.patch('/:id', {
    schema: { body: updateBookingSchema.shape }
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateBookingSchema.parse(request.body);
    
    // In production: update in database
    return { booking: { id, ...data, updatedAt: new Date().toISOString() } };
  });

  // Cancel booking with weather check
  fastify.post('/:id/cancel', async (request, reply) => {
    const { id } = request.params as { id: string };
    
    // In production: check weather at time of cancellation
    // If weather was suitable at booking time, enforce cancellation policy
    // If weather became unsuitable, allow free cancellation
    
    return { message: 'Booking cancelled', refundEligible: true };
  });

  // Get available dates (weather-aware)
  fastify.get('/availability/:guideId', async (request) => {
    const { guideId } = request.params as { guideId: string };
    const { start, end } = request.query as { start?: string; end?: string };
    
    // In production: check weather forecast and existing bookings
    const availableDates = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const weather = await getWeatherCondition(date.toISOString(), guideId);
      if (weather.suitable) {
        availableDates.push(date.toISOString().split('T')[0]);
      }
    }
    
    return { availableDates };
  });
};

export { bookingRoutes, Booking, WeatherData };