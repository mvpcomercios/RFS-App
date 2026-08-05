import { DAY_LABELS, DAY_ORDER, type DayKey, type Store } from '@/models/catalog';

/** Formatea un precio numérico como moneda MXN. */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Convierte un rango crudo del CSV ("18:30:00-00:30:00") a texto legible.
 * Vacío o inválido => "Cerrado".
 */
export function formatScheduleRange(raw: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return 'Cerrado';
  const parts = trimmed.split('-').map((p) => p.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) return 'Cerrado';
  const fmt = (t: string): string => {
    const seg = t.split(':');
    const h = parseInt(seg[0] ?? '0', 10);
    const m = parseInt(seg[1] ?? '0', 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return t;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  return `${fmt(parts[0])} - ${fmt(parts[1])}`;
}

export interface ScheduleRow {
  day: DayKey;
  label: string;
  text: string;
  isOpen: boolean;
}

/** Devuelve la lista de 7 días con su horario formateado. */
export function buildScheduleRows(store: Store): ScheduleRow[] {
  return DAY_ORDER.map((day) => {
    const raw = store.schedule[day] ?? '';
    const text = formatScheduleRange(raw);
    return { day, label: DAY_LABELS[day], text, isOpen: text !== 'Cerrado' };
  });
}

/** Devuelve el horario crudo del día actual. */
export function todaySchedule(store: Store): string {
  const now = new Date();
  const map: Record<number, DayKey> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
    6: 'saturday',
  };
  return store.schedule[map[now.getDay()]] ?? '';
}

/** Indica si el negocio está abierto ahora mismo según su horario. */
export function isOpenNow(store: Store): boolean {
  const now = new Date();
  // getDay(): 0 = domingo ... 6 = sábado
  const map: Record<number, DayKey> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
    6: 'saturday',
  };
  const day = map[now.getDay()];
  const raw = (store.schedule[day] ?? '').trim();
  if (!raw) return false;
  const parts = raw.split('-').map((p) => p.trim());
  if (parts.length !== 2) return false;
  const toMin = (t: string): number => {
    const seg = t.split(':');
    return parseInt(seg[0] ?? '0', 10) * 60 + parseInt(seg[1] ?? '0', 10);
  };
  const start = toMin(parts[0]);
  let end = toMin(parts[1]);
  const cur = now.getHours() * 60 + now.getMinutes();
  if (end <= start) end += 24 * 60; // cruza medianoche
  const curAdj = cur < start ? cur + 24 * 60 : cur;
  return curAdj >= start && curAdj < end;
}
