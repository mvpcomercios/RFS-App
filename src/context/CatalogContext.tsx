import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { loadCatalog } from '@/services/catalog';
import type {
  Catalog,
  CatalogAssetReport,
  CatalogLoadResult,
} from '@/models/catalog';

interface CatalogContextValue extends CatalogLoadResult {
  loading: boolean;
  reload: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CatalogLoadResult>({
    catalog: null,
    errors: [],
    warnings: [],
    assetReport: null,
  });
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  const reload = useCallback(() => {
    const id = ++requestId.current;
    setLoading(true);
    loadCatalog()
      .then((result) => {
        if (id === requestId.current) {
          setState(result);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (id === requestId.current) {
          setState({
            catalog: null,
            errors: [e instanceof Error ? e.message : 'Error inesperado al cargar el catálogo.'],
            warnings: [],
            assetReport: null,
          });
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo<CatalogContextValue>(
    () => ({ ...state, loading, reload }),
    [state, loading, reload]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog debe usarse dentro de CatalogProvider');
  return ctx;
}

// Re-exportaciones de tipos para conveniencia.
export type { Catalog, CatalogAssetReport };
