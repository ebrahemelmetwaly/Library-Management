import * as contactService from '../services/contact.service.js';

export async function createMessage(req, res) {
  await contactService.createMessage(req.body, req.user?.id ?? null);
  res.status(201).json({ message: 'Message sent successfully.' });
}
