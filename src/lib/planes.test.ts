import { describe, expect, it } from 'vitest';
import { PLANES_BASE, armarPlanes, obtenerPlanes } from './planes';

describe('planes', () => {
  it('sin configuración usa los planes base', async () => {
    const r = await obtenerPlanes({});
    expect(r.enVivo).toBe(false);
    expect(r.datos.planes.length).toBe(3);
  });
  it('arma tarjetas ordenadas por precio y con lo que suma cada plan', () => {
    const v = armarPlanes(PLANES_BASE);
    expect(v.tarjetas.map((t) => t.codigo)).toEqual(['inicia', 'colegio', 'institucion']);
    expect(v.tarjetas[1].anual).toBe('2,990');
    expect(v.tarjetas[1].incluye[0]).toBe('Todo lo de Inicia');
    expect(v.tarjetas[0].incluye).toContain('Portal de apoderados y alumnos');
    expect(v.tarjetas[2].incluye.join(' ')).toContain('Usuarios ilimitados');
    expect(v.desde).toBe('149');
    expect(v.tarjetas[1].incluye).toContain('Boletas y facturas electrónicas SUNAT');
    expect(v.tarjetas[1].incluye).toContain('Avisos por WhatsApp');
    expect(v.tarjetas[0].asistente).toBeNull();
    expect(v.tarjetas[2].asistente).toMatch(/avanzado/);
  });
  it('si la base responde mal, vuelve a los planes base', async () => {
    const f = (async () => new Response('x', { status: 500 })) as unknown as typeof fetch;
    expect((await obtenerPlanes({ url: 'http://x', clave: 'k', fetch: f })).enVivo).toBe(false);
  });
});
