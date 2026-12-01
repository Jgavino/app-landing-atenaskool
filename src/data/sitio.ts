/** Datos de contacto y enlaces de AtenaSkool. Cambiar aquí cuando haya dominio y correo propios. */
export const SITIO = {
  nombre: 'AtenaSkool',
  app: 'https://app.atenaskool.com',
  whatsapp: '51979385015',
  whatsappTexto: '979 385 015',
  empresa: 'HCO Company',
  razonSocial: 'TECHNOLOGY AND CONSTRUCTION HCO COMPANY E.I.R.L.',
  ruc: '20613813501',
};

export const REDES: { red: 'facebook' | 'instagram' | 'tiktok'; nombre: string; url: string }[] = [
  { red: 'facebook', nombre: 'Facebook', url: 'https://facebook.com/atenaskool' },
  { red: 'instagram', nombre: 'Instagram', url: 'https://instagram.com/atenaskool' },
  { red: 'tiktok', nombre: 'TikTok', url: 'https://tiktok.com/@atenaskool' },
];

export const enlaceWhatsapp = (mensaje: string) => `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
