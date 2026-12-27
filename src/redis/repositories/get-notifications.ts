import { RedisClientType } from 'redis';

class GetNotifications {
  constructor(private client: RedisClientType) {
    this.client = client;
  }

  public async getNotifications() {
    try {
      return await this.client.lRange('notifications', 0, -1);
    } catch (err: any) {
      console.error('Failed to get notifications', err);
      throw new Error('Failed to get notifications');
    }
  }
}

export default GetNotifications;
