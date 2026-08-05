import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type Screen =
  | { type: 'home' }
  | { type: 'category'; storeId: string; categoryId: string }
  | { type: 'product'; storeId: string; productId: string }
  | { type: 'cart' };

let seq = 0;

interface StackEntry {
  id: number;
  screen: Screen;
  scrollY: number;
}

function screenKey(screen: Screen): string {
  switch (screen.type) {
    case 'home':
      return 'home';
    case 'category':
      return `category:${screen.storeId}:${screen.categoryId}`;
    case 'product':
      return `product:${screen.storeId}:${screen.productId}`;
    case 'cart':
      return 'cart';
  }
}

/**
 * Navegación basada en pila que conserva la posición del scroll, el estado
 * del carrito y el estado de navegación al regresar, para sentirse como una
 * app nativa sin recargar la pantalla.
 */
export function useNavigation() {
  const [stack, setStack] = useState<StackEntry[]>([
    { id: ++seq, screen: { type: 'home' }, scrollY: 0 },
  ]);
  const scrollMemory = useRef<Map<number, number>>(new Map());
  const current = stack[stack.length - 1];

  // Guarda el scroll actual de la pantalla activa antes de cambiarla.
  const saveCurrentScroll = useCallback(() => {
    if (current) {
      scrollMemory.current.set(current.id, window.scrollY);
    }
  }, [current]);

  const navigate = useCallback(
    (screen: Screen) => {
      setStack((prev) => {
        const top = prev[prev.length - 1];
        if (top) scrollMemory.current.set(top.id, window.scrollY);
        return [...prev, { id: ++seq, screen, scrollY: 0 }];
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const back = useCallback(() => {
    setStack((prev) => {
      if (prev.length <= 1) return prev;
      const top = prev[prev.length - 1];
      scrollMemory.current.set(top.id, window.scrollY);
      return prev.slice(0, -1);
    });
  }, []);

  const goHome = useCallback(() => {
    setStack((prev) => {
      const top = prev[prev.length - 1];
      if (top) scrollMemory.current.set(top.id, window.scrollY);
      return [{ id: ++seq, screen: { type: 'home' }, scrollY: 0 }];
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Restaura el scroll al cambiar de pantalla (p.ej. al regresar).
  useLayoutEffect(() => {
    const y = scrollMemory.current.get(current.id) ?? 0;
    window.scrollTo({ top: y, behavior: 'auto' });
  }, [current]);

  // Limpieza de memoria para entradas que ya no están en la pila.
  useEffect(() => {
    const live = new Set(stack.map((e) => e.id));
    for (const key of scrollMemory.current.keys()) {
      if (!live.has(key)) scrollMemory.current.delete(key);
    }
  }, [stack]);

  return {
    screen: current.screen,
    depth: stack.length,
    canGoBack: stack.length > 1,
    navigate,
    back,
    goHome,
    saveCurrentScroll,
  };
}

export type { Screen as ScreenType };
export { screenKey };
