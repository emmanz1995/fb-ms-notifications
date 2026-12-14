import { Consumer, Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID ?? "notifications-service",
  brokers: [process.env.KAFKA_BROKERS ?? "localhost:9092"],
});

const consumer: Consumer = kafka.consumer({
  groupId: "notification-service-group"
})

let isConnected = false;

export const setupConsumer = async (): Promise<void> => {
  if (isConnected) return;
  await consumer.connect()
  isConnected = true;

  await consumer.subscribe({
    topic: 'onboarding-account',
    fromBeginning: true,
  })

  await consumer.run({
    eachMessage: async ({ topic, partition, message }: any) => {
      console.log('Topic:', topic);
      console.log('Partition:', partition);
      console.log('Offset:', message.offset);
      console.log('Key:', message.key?.toString());
      console.log('Message:', message.value?.toString());
    }
  })

  console.log("Kafka consumer is connected!");
}

export async function disconnectConsumer(): Promise<void> {
  if (!isConnected) return;

  await consumer.disconnect();
  isConnected = false;

  console.log("Kafka consumer is disconnected");
}