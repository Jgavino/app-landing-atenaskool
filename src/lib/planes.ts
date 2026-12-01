// Planes de la landing: lo que el Admin SaaS configura en AtenaSkool (función publico_planes de bd-saas-atenaskool).
// Precios, descuento anual, límites y funciones salen de la base; aquí solo está cómo se presentan.

export interface PlanPublico {
  codigo: string; nombre: string; precio_mensual: number; precio_anual: number;
  /** -1 = ilimitado */ alumnos_incluidos: number; usuarios_incluidos: number; sedes_incluidas: number;
  sunat: boolean; asistente_ia?: string; detalle?: string | null; funciones: string[];
}
export interface PlanesPublicos { descuento_anual_pct: number; dias_prueba: number; whatsapp?: string | null; planes: PlanPublico[] }

/** Lo que se muestra si la base no responde: los planes iniciales de AtenaSkool. */
export const PLANES_BASE: PlanesPublicos = {
  descuento_anual_pct: 17, dias_prueba: 30,
  planes: [
    { codigo: 'inicia', nombre: 'Inicia', precio_mensual: 149, precio_anual: 1490, alumnos_incluidos: 150, usuarios_incluidos: 10, sedes_incluidas: 1, sunat: false,
      funciones: ['Horarios', 'Pensiones y caja', 'Constancias y certificados', 'Comunicados', 'Portal de apoderados y alumnos', 'Consulta DNI/RUC'] },
    { codigo: 'colegio', nombre: 'Colegio', precio_mensual: 299, precio_anual: 2990, alumnos_incluidos: 400, usuarios_incluidos: 30, sedes_incluidas: 1, sunat: true, asistente_ia: 'basico',
      funciones: ['Horarios', 'Pensiones y caja', 'Constancias y certificados', 'Comunicados', 'Portal de apoderados y alumnos', 'Asistencia con carné QR', 'Asistencia del personal', 'Consulta DNI/RUC', 'Avisos por WhatsApp', 'Pago en línea'] },
    { codigo: 'institucion', nombre: 'Institución', precio_mensual: 549, precio_anual: 5490, alumnos_incluidos: 1000, usuarios_incluidos: -1, sedes_incluidas: 2, sunat: true, asistente_ia: 'avanzado',
      funciones: ['Horarios', 'Pensiones y caja', 'Constancias y certificados', 'Comunicados', 'Portal de apoderados y alumnos', 'Asistencia con carné QR', 'Asistencia del personal', 'Consulta DNI/RUC', 'Avisos por WhatsApp', 'Pago en línea', 'Perfiles personalizados', 'Auditoría'] },
  ],
};

export interface Origen { url?: string; clave?: string; fetch?: typeof fetch; esperaMs?: number }

/** Planes vigentes desde la base. Sin configuración o sin respuesta válida devuelve los planes base. */
export async function obtenerPlanes({ url, clave, fetch: f = fetch, esperaMs = 4000 }: Origen): Promise<{ datos: PlanesPublicos; enVivo: boolean }> {
  if (!url || !clave) return { datos: PLANES_BASE, enVivo: false };
  try {
    const r = await f(`${url.replace(/\/$/, '')}/rest/v1/rpc/publico_planes`, {
      method: 'POST', headers: { 'content-type': 'application/json', apikey: clave }, body: '{}', signal: AbortSignal.timeout(esperaMs),
    });
    if (!r.ok) return { datos: PLANES_BASE, enVivo: false };
    const d = (await r.json()) as PlanesPublicos;
    if (!d || !Array.isArray(d.planes) || !d.planes.length) return { datos: PLANES_BASE, enVivo: false };
    return { datos: d, enVivo: true };
  } catch {
    return { datos: PLANES_BASE, enVivo: false };
  }
}

export function monto(n: number): string {
  const v = Number(n);
  return v.toLocaleString('es-PE', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
}
const cifra = (n: number) => Number(n).toLocaleString('es-PE');
const limite = (n: number, uno: string, varios: string) => (Number(n) < 0 ? `${varios[0].toUpperCase()}${varios.slice(1)} ilimitados` : `${cifra(n)} ${Number(n) === 1 ? uno : varios}`);

const PARA: Record<string, string> = {
  inicia: 'Para el colegio pequeño o el nido que deja el cuaderno y el Excel.',
  colegio: 'Para el colegio que cobra pensiones y quiere a las familias conectadas.',
  institucion: 'Para la institución con varios niveles, perfiles propios y auditoría.',
};
const DESTACADO = 'colegio';
const BASE = ['Matrícula, asistencia y notas con escala del CNEB', 'Libretas, calendario, permisos y reportes', 'Importa tus alumnos desde Excel',
  'App de familias para el celular', 'Archivos para SIAGIE'];
const ASISTENTE: Record<string, string> = {
  basico: 'Asistente IA por WhatsApp',
  avanzado: 'Asistente IA avanzado',
};
export const puntosDetalle = (t: string | null | undefined) => (t ?? '').split('|').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);

export interface Tarjeta { codigo: string; nombre: string; para: string; destacado: boolean; mensual: string; anual: string; anualAlMes: string; incluye: string[]; asistente: string | null }
export interface VistaPlanes { tarjetas: Tarjeta[]; descuento: number; diasPrueba: number; desde: string }

/** La primera tarjeta lista todo; las siguientes, «Todo lo de …» y solo lo que cambia. */
export function armarPlanes(d: PlanesPublicos): VistaPlanes {
  const ps = [...d.planes].sort((a, b) => a.precio_mensual - b.precio_mensual);
  const tarjetas = ps.map((p, i): Tarjeta => {
    const ant = i > 0 ? ps[i - 1] : null;
    const incluye: string[] = [];
    if (ant) incluye.push(`Todo lo de ${ant.nombre}`);
    incluye.push(`${limite(p.alumnos_incluidos, 'alumno', 'alumnos')} · ${limite(p.usuarios_incluidos, 'usuario', 'usuarios')} · ${limite(p.sedes_incluidas, 'local', 'locales')}`);
    if (!ant) incluye.push(...BASE);
    incluye.push(...(ant ? p.funciones.filter((f) => !ant.funciones.includes(f)) : p.funciones));
    if (p.sunat && (!ant || !ant.sunat)) incluye.push('Boletas y facturas electrónicas SUNAT');
    const ia = p.asistente_ia && p.asistente_ia !== 'ninguno' && p.asistente_ia !== ant?.asistente_ia ? ASISTENTE[p.asistente_ia] ?? null : null;
    return {
      codigo: p.codigo, nombre: p.nombre, para: PARA[p.codigo] ?? '', destacado: p.codigo === DESTACADO,
      mensual: monto(p.precio_mensual), anual: monto(p.precio_anual), anualAlMes: monto(Math.round((Number(p.precio_anual) / 12) * 100) / 100),
      incluye: [...puntosDetalle(p.detalle), ...incluye], asistente: ia,
    };
  });
  return { tarjetas, descuento: Number(d.descuento_anual_pct) || 0, diasPrueba: Number(d.dias_prueba) || 0,
    desde: ps.length ? monto(Math.min(...ps.map((p) => Number(p.precio_mensual)))) : '' };
}
