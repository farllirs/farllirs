import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { detectarMotor, renderizar } from '../../.agents/skills/sorena-readme-skill/tools/activos/motor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const chars = [
  { label: 'Soi', file: 'personajes/soi/icono.svg', accent: '#5A68D8', number: '01' },
  { label: 'Rena', file: 'personajes/rena/icono.svg', accent: '#E73E79', number: '02' },
  { label: 'Nagi', file: 'personajes/nagi/icono.svg', accent: '#D68A17', number: '03' },
];
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const images = chars.map(character => {
  const bytes = fs.readFileSync(path.join(root, character.file));
  return { ...character, bytes, sha256: sha256(bytes), uri: `data:image/svg+xml;base64,${bytes.toString('base64')}` };
});
const motorResult = await detectarMotor({ raiz: root });
if (!motorResult.motor) throw new Error('No se encontró Minasuki Render; indica SORENA_MOTOR o MINASUKI_RENDER_PATH.');
const motor = motorResult.motor;

function html(theme) {
  const dark = theme === 'oscuro';
  const bg = dark ? '#11131E' : '#F0F1F6';
  const ink = dark ? '#F5F4F1' : '#17192B';
  const muted = dark ? '#B8B6C8' : '#686B7B';
  const card = '#FBFAF6';
  const border = dark ? '#383A4D' : '#D5D7E2';
  const rule = dark ? '#47405F' : '#D7D1E8';
  const cards = images.map(({ label, uri, accent, number }) => `
    <section class="character">
      <div class="card-head"><span>${number} / 03</span><i style="background:${accent}"></i></div>
      <img src="${uri}" alt="" />
      <div class="label">${label}</div>
    </section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    html, body { width: 1200px; height: 430px; margin: 0; overflow: hidden; }
    body { background: ${bg}; color: ${ink}; font-family: 'IBM Plex Mono', monospace; }
    .frame { width: 1200px; height: 430px; padding: 36px 42px; display: flex; align-items: center; gap: 40px; }
    .identity { width: 500px; height: 330px; flex: none; display: flex; flex-direction: column; justify-content: center; position: relative; }
    .identity::before { content: ''; position: absolute; left: 0; top: 4px; bottom: 5px; width: 5px; border-radius: 5px; background: linear-gradient(180deg, #8B5CF6 0%, #EC4899 56%, #E9A83B 100%); }
    .identity-inner { padding-left: 24px; }
    .eyebrow { margin: 0 0 13px; color: ${muted}; font-family: 'IBM Plex Mono', monospace; font-size: 14px; letter-spacing: 2.5px; }
    h1 { margin: 0; font-family: 'Bebas Neue', 'Barlow Condensed', sans-serif; font-size: 88px; line-height: .95; font-weight: 400; letter-spacing: 1.5px; }
    .aliases { margin-top: 18px; font-family: 'IBM Plex Mono', monospace; font-size: 19px; letter-spacing: .5px; color: ${muted}; }
    .tagline { margin-top: 17px; color: ${ink}; font-family: 'Instrument Serif', Georgia, serif; font-size: 27px; font-style: italic; }
    .rule { margin-top: 20px; width: 108px; height: 4px; border-radius: 3px; background: linear-gradient(90deg, #6259D9 0 33%, #E73E79 33% 66%, #D68A17 66%); }
    .characters { flex: 1; height: 286px; display: flex; justify-content: space-between; align-items: center; gap: 13px; border-top: 1px solid ${rule}; border-bottom: 1px solid ${rule}; padding: 18px 0; }
    .character { width: 174px; height: 248px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 12px; border: 1px solid ${border}; border-radius: 14px; background: ${card}; }
    .card-head { width: 100%; display: flex; align-items: center; justify-content: space-between; color: #686B7B; font: 500 11px 'IBM Plex Mono', monospace; letter-spacing: 1px; }
    .card-head i { display: block; width: 9px; height: 9px; border-radius: 9px; }
    .character img { width: 140px; height: 142px; margin-top: 12px; object-fit: contain; }
    .label { margin-top: 10px; color: #17192B; font: 500 17px 'IBM Plex Mono', monospace; letter-spacing: 1px; }
    .foot { position: absolute; right: 43px; bottom: 22px; color: ${muted}; font: 500 12px 'IBM Plex Mono', monospace; letter-spacing: 1px; }
  </style></head><body><main class="frame"><section class="identity"><div class="identity-inner">
    <div class="eyebrow">PERFIL / FARLLIR’S</div>
    <h1>FARLLIR’S</h1>
    <div class="aliases">xzp · zap · nyxur</div>
    <div class="tagline">Software, letras y mundos propios.</div>
    <div class="rule"></div>
  </div></section><div class="characters">${cards}
  </div><div class="foot">F / 001 · GITHUB</div></main></body></html>`;
}

const outputs = [];
for (const theme of ['claro', 'oscuro']) {
  const file = `banner-${theme}.png`;
  const result = await renderizar(motor, html(theme), { formato: 'png', ancho: 1200, alto: 430, fondo: theme === 'oscuro' ? '#11131E' : '#F0F1F6' });
  const bytes = Buffer.isBuffer(result) ? result : Buffer.from(result);
  fs.writeFileSync(path.join(here, file), bytes);
  outputs.push({
    ruta: file, receta: 'banner-perfil-editorial', formato: 'png', tema: theme,
    ancho: 1200, alto: 430, bytes: bytes.length, sha256: sha256(bytes),
    alt: 'Banner editorial de farllir’s con los alias xzp, zap y nyxur, acompañado por los iconos originales de Soi, Rena y Nagi.',
    descripcion: 'Composición estática generada con Minasuki Render. Los tres iconos se incrustaron sin alterar sus trazados.',
    fidelidad: 'imagen estática', motor: { nombre: motor.nombre, version: motor.version },
  });
}
const manifest = {
  esquema: 1,
  generador: 'assets/perfil/generar-banner.mjs',
  generado_por: 'asistente, a petición de farllir’s',
  tipografias: ['Bebas Neue', 'IBM Plex Mono', 'Instrument Serif'],
  materiales: images.map(({ label, file, sha256: hash }) => ({ personaje: label, ruta: file, sha256: hash, tratamiento: 'incrustado sin editar en la composición' })),
  motor: { nombre: motor.nombre, version: motor.version },
  archivos: outputs,
};
fs.writeFileSync(path.join(here, 'activos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Banners generados con ${motor.nombre} ${motor.version}: ${outputs.map(x => x.ruta).join(', ')}`);
