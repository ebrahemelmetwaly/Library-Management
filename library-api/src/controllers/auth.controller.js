import * as authService from '../services/auth.service.js';

export async function register(req, res) {
  await authService.register(req.body);
  res.status(201).json({ message: 'Account created successfully.' });
}

export async function login(req, res) {
  res.status(200).json(await authService.login(req.body));
}

export async function me(req, res) {
  res.status(200).json({ user: await authService.getProfile(req.user.id) });
}
