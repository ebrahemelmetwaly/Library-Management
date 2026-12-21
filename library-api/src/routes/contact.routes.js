import { Router } from 'express';
import * as controller from '../controllers/contact.controller.js';
import { optionalAuthenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { contactSchema } from '../validators/contact.schema.js';

const router = Router();

// الرسالة بتتبعت من غير تسجيل دخول عادي، ولو فيه token سليم بنربطها بالمستخدم
router.post('/', optionalAuthenticate, validate(contactSchema), controller.createMessage);

export default router;
