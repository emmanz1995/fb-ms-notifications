import { createClient } from 'redis';

const startClient = async () => {
  const client = createClient({
    url: process.env.REDIS_URL,
  });

  client.on('error', err => {
    console.error('Failed redis client', err);
  });

  client.on('ready', () => {
    console.log('Client ready!');
  });

  await client.connect();

  return client;
};

export default startClient;
