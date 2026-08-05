import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorViewProps {
  title?: string;
  messages: string[];
  onRetry?: () => void;
}

/**
 * Pantalla de error elegante para cuando faltan CSV o falla la carga.
 */
export function ErrorView({
  title = 'No se pudo cargar el catálogo',
  messages,
  onRetry,
}: ErrorViewProps) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-surface-50 px-6 py-10">
      <div className="w-full max-w-md animate-fadeInUp rounded-md3-xl bg-white p-8 text-center shadow-e3">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-error-100 text-error-600">
          <AlertTriangle className="h-8 w-8" strokeWidth={1.8} />
        </div>
        <h1 className="text-xl font-bold text-surface-900">{title}</h1>
        <div className="mt-4 space-y-2 text-left">
          {messages.map((m, i) => (
            <p
              key={i}
              className="rounded-md3-sm bg-surface-100 px-3 py-2 text-sm text-surface-700"
            >
              {m}
            </p>
          ))}
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-e2 transition hover:bg-primary-700 active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
