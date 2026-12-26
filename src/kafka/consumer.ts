import { EachMessagePayload } from 'kafkajs';
import { consumer } from './index';
import { notificationsService } from '../api/notifications/notifications.service';

export const runNotificationConsumer = async (): Promise<void> => {
  console.log('...I got here...');
  await consumer.run({
    eachMessage: async ({
      message,
      topic,
      partition,
    }: EachMessagePayload): Promise<void> => {
      try {
        // if (!message.value) {
        //   console.warn('Received empty Kafka message');
        //   return;
        // };

        const event = JSON.parse(message?.value as unknown as string);
        console.log('Kafka notification event:', {
          topic,
          partition,
          offset: message.offset,
        });
        await notificationsService.createNotification(event);
        console.log('Notification created!');
      } catch (err: any) {
        console.error(err);
        throw new Error('Could not create notification');
      };
    },
  });
};
