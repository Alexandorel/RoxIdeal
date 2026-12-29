import { send } from './auth';

const MESSAGES = {
  400: 'Verifică datele de livrare.',
  401: 'Autentifică-te din nou.',
};

export const placeOrder = (delivery) => send('POST', '/api/orders', delivery, MESSAGES);

export const getOrders = () => send('GET', '/api/orders', undefined, MESSAGES);
