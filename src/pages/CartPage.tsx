import { useState } from 'react';
import { Minus, Plus, Trash2, ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { productImageUrl } from '@/services/catalog';
import { formatPrice } from '@/utils/format';
import { sendWhatsAppOrder } from '@/utils/whatsapp';
import { BackButton } from '@/components/BackButton';
import { SmartImage } from '@/components/SmartImage';

interface CartPageProps {
  onBack: () => void;
}

export function CartPage({ onBack }: CartPageProps) {
  const { items, increment, decrement, remove, subtotal, total, count, clear } = useCart();
  const { catalog } = useCatalog();
  const [observations, setObservations] = useState('');

  const store = catalog?.stores[0];

  const handleSend = () => {
    if (!store || items.length === 0) return;
    sendWhatsAppOrder(store, items, observations);
  };

  if (items.length === 0) {
    return (
      <div className="animate-fadeIn px-4 py-10 text-center sm:px-8">
        <div className="mx-auto max-w-md rounded-md3-lg bg-white p-8 shadow-e1">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-100 text-surface-400">
            <MessageSquare className="h-7 w-7" strokeWidth={1.6} />
          </div>
          <h1 className="text-xl font-bold text-surface-900">Tu pedido está vacío</h1>
          <p className="mt-2 text-sm text-surface-500">
            Agrega productos al carrito para enviar tu comanda por WhatsApp.
          </p>
          <div className="mt-6 flex justify-center">
            <BackButton onClick={onBack} label="Explorar el menú" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="sticky top-0 z-20 border-b border-surface-100 bg-surface-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-8">
          <BackButton onClick={onBack} />
          <h1 className="text-lg font-bold text-surface-900">Tu pedido</h1>
          <span className="ml-auto rounded-full bg-primary-100 px-3 py-1 text-xs font-bold text-primary-700">
            {count} {count === 1 ? 'artículo' : 'artículos'}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-8">
        {/* Lista de artículos */}
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.product_id}
              className="flex gap-3 rounded-md3-lg bg-white p-3 shadow-e1"
            >
              <SmartImage
                src={productImageUrl(item.business_id, item.category_id, item.product_id)}
                alt={item.name}
                aspect="aspect-square"
                className="w-24 shrink-0 rounded-md3-md"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-1 text-sm font-bold text-surface-900">{item.name}</h3>
                  <button
                    onClick={() => remove(item.product_id)}
                    aria-label="Eliminar"
                    className="shrink-0 rounded-full p-1.5 text-surface-400 transition hover:bg-error-50 hover:text-error-600 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-surface-500">{item.description}</p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <div className="inline-flex items-center gap-1 rounded-full border border-surface-200 bg-white p-1 shadow-e1">
                    <button
                      onClick={() => decrement(item.product_id)}
                      aria-label="Disminuir"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-primary-600 transition hover:bg-primary-50 active:scale-90"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                    <span className="min-w-[1.25rem] text-center text-sm font-bold text-surface-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => increment(item.product_id)}
                      aria-label="Aumentar"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 active:scale-90"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-surface-400">{formatPrice(item.price)} c/u</p>
                    <p className="text-sm font-extrabold text-surface-900">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Observaciones */}
        <div className="mt-6">
          <label className="mb-2 block text-sm font-semibold text-surface-700">
            Observaciones
          </label>
          <textarea
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            rows={3}
            placeholder="Indica modificaciones, sin cebolla, extra queso, etc."
            className="w-full resize-none rounded-md3-md border border-surface-200 bg-white px-4 py-3 text-sm text-surface-900 placeholder:text-surface-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>

        {/* Resumen */}
        <div className="mt-6 rounded-md3-lg bg-white p-5 shadow-e1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-surface-600">Subtotal</span>
            <span className="font-semibold text-surface-900">{formatPrice(subtotal)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-surface-100 pt-3">
            <span className="text-base font-bold text-surface-900">Total</span>
            <span className="text-xl font-extrabold text-primary-700">{formatPrice(total)}</span>
          </div>
        </div>

        {/* Acciones */}
        <div className="mt-6 space-y-3 safe-bottom">
          <button
            onClick={handleSend}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 px-6 py-3.5 text-base font-bold text-white shadow-e3 transition hover:bg-accent-600 active:scale-[0.98]"
          >
            <Send className="h-5 w-5" />
            Enviar pedido por WhatsApp
          </button>
          <button
            onClick={clear}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-surface-200 bg-white px-6 py-3 text-sm font-semibold text-surface-600 transition hover:bg-surface-100 active:scale-[0.98]"
          >
            <Trash2 className="h-4 w-4" />
            Vaciar carrito
          </button>
          <div className="flex justify-center pt-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-500 transition hover:text-surface-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Seguir explorando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
