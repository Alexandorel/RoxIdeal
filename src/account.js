import { send } from './auth';

const MESSAGES = {
  400: 'Verifică datele introduse.',
  409: 'Există deja un cont cu acest email.',
};

export const changeEmail = (currentPassword, email) =>
  send('PUT', '/api/account/email', { currentPassword, email }, MESSAGES);

export const changePassword = (currentPassword, newPassword) =>
  send('PUT', '/api/account/password', { currentPassword, newPassword }, MESSAGES);

export const changePhone = (phone) => send('PUT', '/api/account/phone', { phone }, MESSAGES);
