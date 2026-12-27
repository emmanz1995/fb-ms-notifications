import { createServer } from 'node:http';
import app from './app';
import {
  disconnectConsumer,
  consumer,
  setupConsumer,
  ensureTopicsExist,
} from './kafka';
import { startClient } from './redis';

const PORT = process.env.PORT || 8085;
const server = createServer(app);

(async () => {
  try {
    await startClient();

    await ensureTopicsExist();

    await setupConsumer().catch((err: any) => console.error(err));

    consumer.on(consumer.events.GROUP_JOIN, event => {
      console.log('Kafka group joined:', event.payload);
    });

    consumer.on(consumer.events.CRASH, event => {
      console.error('Kafka consumer crashed:', event.payload.error);
    });

    consumer.on(consumer.events.REBALANCING, event => {
      console.log('Kafka consumer rebalancing:', event.payload);
    });

    // await runNotificationConsumer();

    const shutdown = async (): Promise<void> => {
      console.log('Shutting down notification service...');
      server.close(async () => {
        try {
          await disconnectConsumer();
          // process.exit(0);
        } catch (err: any) {
          console.error('Shutdown error:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

    consumer.on('consumer.crash', ({ payload }) => {
      console.error('Consumer crashed', payload.error);
    });
  } catch (err) {
    console.error('Failed to start notification service:', err);
    process.exit(1);
  }
})();

server.listen(PORT, () => console.log(`Listening on port ${PORT}`));
