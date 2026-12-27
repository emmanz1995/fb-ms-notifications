import { EachMessagePayload, Kafka } from 'kafkajs';
import { notificationsService } from '../api/notifications/notifications.service';

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID ?? 'notifications-service',
  brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
});

export const admin = kafka.admin();

export const consumer = kafka.consumer({
  groupId: process.env.KAFKA_GROUP_ID ?? 'notification-service-group',
});

export const ensureTopicsExist = async (): Promise<void> => {
  await admin.connect();

  try {
    await admin.createTopics({
      waitForLeaders: true,
      topics: [
        {
          topic: 'order',
          numPartitions: 3,
          replicationFactor: 1,
        },
      ],
    });

    console.log('Kafka topics are ready');
  } finally {
    await admin.disconnect();
  }
};

export const setupConsumer = async (): Promise<void> => {
  await consumer.connect();

  await consumer.subscribe({
    topic: 'order',
    fromBeginning: true,
  });

  console.log('...I got here...');
  await consumer.run({
    eachMessage: async ({
      message,
      topic,
      partition,
    }: EachMessagePayload): Promise<void> => {
      console.log('MESSAGE RECEIVED FROM KAFKA:', {
        topic,
        partition,
        offset: message.offset,
        value: message.value?.toString(),
      });

      try {
        const event = JSON.parse(message?.value?.toString() as string);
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
      }
    },
  });

  console.log('Kafka consumer connected');
};

export const disconnectConsumer = async (): Promise<void> => {
  await consumer.disconnect();

  console.log('Kafka consumer disconnected');
};
