import { Consumer, Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID ?? 'notifications-service',
  brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
});

export const consumer: Consumer = kafka.consumer({
  groupId: 'notification-service-group',
});

let isConnected = false;

export const setupConsumer = async (): Promise<void> => {
  if (isConnected) return;
  await consumer.connect();
  isConnected = true;

  await consumer.subscribe({
    topic: 'order',
    fromBeginning: true,
  });

  console.log('Kafka consumer is connected!');
};

export async function disconnectConsumer(): Promise<void> {
  if (!isConnected) return;

  await consumer.disconnect();
  isConnected = false;

  console.log('Kafka consumer is disconnected');
}
