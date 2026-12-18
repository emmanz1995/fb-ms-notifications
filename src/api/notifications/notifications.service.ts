import startClient from '../../redis';
import { consumer } from '../../kafka';

const createNotification = async () => {
  // kafka consumer event
  let messageRes
  await consumer.run({
    eachMessage: async ({
      topic,
      partition,
      message,
    }: { topic: string; partition: number; message: any } | any) => {
      console.log('Topic:', topic);
      console.log('Partition:', partition);
      console.log('Offset:', message.offset);
      console.log('Key:', message.key?.toString());
      console.log('Message:', message.value?.toString());
      messageRes = JSON.parse(message.value?.toString());
    },
  });

  // save the notification event in redis here...
  const client = await startClient();

  try {
    await client.set('one', JSON.stringify(messageRes));
  } catch (err: any) {
    if (
      ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN'].includes(
        err?.code
      )
    ) {
      console.error('Failed to connect to redis server', err);
    };
    throw new Error('Failed to save notification');
  }
};

export const notificationsService = {
  createNotification,
};
