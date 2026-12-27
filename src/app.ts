import express, { Request, Response } from 'express';
import cors from 'cors';
import notificationsRouter from './api/notifications/router';

const app = express();
const options = {
  origin: '*',
};

app.use(cors(options));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.send({
    message: 'Notifications Service',
  });
});

app.use('/api/v1/notifications', notificationsRouter);

export default app;
