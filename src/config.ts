/**
 * Único punto de configuración del framework.
 * Para conectar un repositorio distinto, modifica únicamente estos valores.
 * El resto de la aplicación detecta negocios, categorías, productos,
 * imágenes y video a partir del contenido del repositorio.
 */
export const REPO_CONFIG = {
  owner: 'mvpcomercios',
  repo: 'RFS',
  branch: 'main',
} as const;

export const RAW_BASE = `https://raw.githubusercontent.com/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}/${REPO_CONFIG.branch}`;
export const API_BASE = `https://api.github.com/repos/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}`;
