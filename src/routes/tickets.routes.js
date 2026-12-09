import { Router } from 'express';
import * as ticketsController from '../controllers/tickets.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  createTicketSchema,
  updateTicketSchema,
} from '../schemas/tickets.schema.js';

const router = Router();

router.get('/', ticketsController.getAll);
router.get('/:id', ticketsController.getById);
router.post('/', validate(createTicketSchema), ticketsController.create);
router.put('/:id', validate(updateTicketSchema), ticketsController.update);
router.delete('/:id', ticketsController.remove);

export default router;
