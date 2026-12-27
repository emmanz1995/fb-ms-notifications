import { v4 as uuid } from 'uuid';
import { redisClient } from '../../redis';

const createNotification = async (messageRes: any) => {
  const notification = {
    id: uuid(),
    ...messageRes,
    createdAt: new Date().toISOString(),
  };
  try {
    await redisClient.lPush('notifications', JSON.stringify(notification));
  } catch (err: any) {
    if (
      ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN'].includes(
        err?.code
      )
    ) {
      console.error('Failed to connect to redis server', err);
    }
    throw new Error('Failed to save notification');
  }

  return notification;
};

const getNotifications = async () => {
  try {
    return await redisClient.lRange('notifications', 0, -1);
  } catch (err: any) {
    console.error('Failed to get notifications', err);
    throw new Error('Failed to get notifications');
  }
};

export const notificationsService = {
  createNotification,
  getNotifications,
};
