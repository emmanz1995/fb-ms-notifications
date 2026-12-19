import { createServer } from 'node:http';
import app from './app';
import { disconnectConsumer, setupConsumer, consumer } from './kafka';
import { startClient } from './redis';
import { runNotificationConsumer } from './kafka/consumer';

const PORT = process.env.PORT || 8085;
const server = createServer(app);

(async () => {
  try {
    await startClient();
    await setupConsumer();
    await runNotificationConsumer();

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
