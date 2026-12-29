import { send } from './auth';

const MESSAGES = {
  400: 'Verifică datele de livrare.',
  401: 'Autentifică-te ca să plasezi comanda.',
};

export const placeOrder = (delivery) => send('POST', '/api/orders', delivery, MESSAGES);
