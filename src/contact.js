// wa.me wants digits only: +40 741 108 833 → 40741108833
const WHATSAPP = '40741108833';

export const whatsappUrl = (message) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
