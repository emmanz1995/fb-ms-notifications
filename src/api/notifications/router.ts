import { Router, Response, Request } from 'express';
import { notificationsService } from './notifications.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const notify = await notificationsService.createNotification();
    return res.status(201).send(notify);
  } catch (err: any) {
    res.status(500).send({ errorMsg: err.message });
  }
});

router.get('/', async (req: Request, res: Response) => {});

router.delete('/', async (req: Request, res: Response) => {});
