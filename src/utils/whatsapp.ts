import type { CartItem, Store } from '@/models/catalog';
import { formatPrice } from './format';

/**
 * Construye el mensaje de comanda y abre WhatsApp con una única salida.
 */
export function sendWhatsAppOrder(store: Store, items: CartItem[], observations: string): void {
  const phone = store.whatsapp || store.phone;
  const digits = phone.replace(/\D/g, '');
  const waNumber = digits.length <= 10 ? `52${digits}` : digits;

  const lines: string[] = [];
  lines.push(`*Pedido — ${store.name}*`);
  lines.push('');
  items.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.name}`);
    lines.push(`   Cantidad: ${item.quantity}`);
    lines.push(`   Precio: ${formatPrice(item.price)}`);
    lines.push(`   Subtotal: ${formatPrice(item.price * item.quantity)}`);
    lines.push('');
  });

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  lines.push(`*Total: ${formatPrice(total)}*`);
  if (observations.trim()) {
    lines.push('');
    lines.push(`*Observaciones:*`);
    lines.push(observations.trim());
  }

  const body = encodeURIComponent(lines.join('\n'));
  const url = `https://wa.me/${waNumber}?text=${body}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
