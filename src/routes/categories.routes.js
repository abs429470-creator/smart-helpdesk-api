import { Router } from 'express';
import * as categoriesController from '../controllers/categories.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../schemas/categories.schema.js';

const router = Router();

router.get('/', categoriesController.getAll);
router.get('/:id', categoriesController.getById);
router.post('/', validate(createCategorySchema), categoriesController.create);
router.put(
  '/:id',
  validate(updateCategorySchema),
  categoriesController.update,
);
router.delete('/:id', categoriesController.remove);

export default router;
