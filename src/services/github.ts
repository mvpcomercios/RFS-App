import { API_BASE, RAW_BASE, REPO_CONFIG } from '@/config';

export interface RepoFile {
  path: string;
  type: 'blob' | 'tree';
}

/**
 * Obtiene el árbol completo del repositorio (todos los archivos) en una
 * sola llamada mediante la Git Trees API de GitHub.
 */
export async function fetchRepoTree(): Promise<RepoFile[]> {
  const url = `${API_BASE}/git/trees/${REPO_CONFIG.branch}?recursive=1`;
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    throw new Error(`No se pudo leer el repositorio GitHub (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as { tree: { path: string; type: string }[] };
  return data.tree
    .filter((n) => n.type === 'blob')
    .map((n) => ({ path: n.path, type: 'blob' as const }));
}

/** Descarga el contenido de texto de un archivo desde raw.githubusercontent. */
export async function fetchRawText(path: string): Promise<string> {
  const url = `${RAW_BASE}/${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`No se pudo descargar ${path} (HTTP ${res.status}).`);
  }
  return res.text();
}

/** URL pública de un recurso (imagen/video) en raw.githubusercontent. */
export function rawAssetUrl(path: string): string {
  return `${RAW_BASE}/${path}`;
}
