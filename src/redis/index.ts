import { createClient } from 'redis';
import { GetNotifications } from './repositories';

export const redisClient = createClient({
  url: process.env.REDIS_URL ?? 'redis://:your_password_here@redis:6379',
});

redisClient.on('error', err => {
  console.error('Failed redis client', err);
});

redisClient.on('ready', () => {
  console.log('Client ready!');
});

export const startClient = async () => {
  if (redisClient.isOpen) return;

  await redisClient.connect();
  console.log('Redis connected');
};

export const fetchNotifications = new GetNotifications(redisClient);
