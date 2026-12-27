import { Router, Response, Request } from 'express';
import { notificationsService } from './notifications.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    return res.status(200).send(await notificationsService.getNotifications());
  } catch (err: any) {
    res.status(500).send({ errorMsg: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {});

router.delete('/:id', async (req: Request, res: Response) => {});

export default router;
