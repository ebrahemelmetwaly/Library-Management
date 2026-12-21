import { Router } from 'express';
import * as controller from '../controllers/favorites.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { addFavoriteSchema } from '../validators/favorites.schema.js';

const router = Router();

router.use(authenticate);

router.get('/', controller.listFavorites);
router.post('/', validate(addFavoriteSchema), controller.addFavorite);
router.delete('/:bookId', controller.removeFavorite);

export default router;
