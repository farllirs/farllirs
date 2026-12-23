import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { detectarMotor, renderizar } from '../../.agents/skills/sorena-readme-skill/tools/activos/motor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const chars = [
  { label: 'Soi', role: 'Azul · Gato', accent: '#3E4FD6', number: '01', icon: 'personajes/soi/icono.svg', sub: 'personajes/soi/subicon.svg' },
  { label: 'Rena', role: 'Rojo · Calavera', accent: '#D6316B', number: '02', icon: 'personajes/rena/icono.svg', sub: 'personajes/rena/subicon.svg' },
  { label: 'Nagí', role: 'Amarillo · Estrella', accent: '#D68A17', number: '03', icon: 'personajes/nagi/icono.svg', sub: 'personajes/nagi/subicon.svg' },
];
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const svgUri = ruta => `data:image/svg+xml;base64,${fs.readFileSync(path.join(root, ruta)).toString('base64')}`;
const materiales = [];
const images = chars.map(character => {
  const iconBytes = fs.readFileSync(path.join(root, character.icon));
  const subBytes = fs.readFileSync(path.join(root, character.sub));
  materiales.push(
    { personaje: character.label, tipo: 'icono', ruta: character.icon, sha256: sha256(iconBytes), tratamiento: 'incrustado sin editar en la composición' },
    { personaje: character.label, tipo: 'subicono', ruta: character.sub, sha256: sha256(subBytes), tratamiento: 'incrustado sin editar en la composición' },
  );
  return { ...character, iconUri: svgUri(character.icon), subUri: svgUri(character.sub) };
});
const motorResult = await detectarMotor({ raiz: root });
if (!motorResult.motor) throw new Error('No se encontró Minasuki Render; indica SORENA_MOTOR o MINASUKI_RENDER_PATH.');
const motor = motorResult.motor;

function html(theme) {
  const dark = theme === 'oscuro';
  const bg = dark ? '#0F111B' : '#F3F1EC';
  const ink = dark ? '#F5F4F1' : '#17192B';
  const muted = dark ? '#A9A7BC' : '#66687A';
  const rule = dark ? '#343A58' : '#D9D5CC';
  const card = '#FBFAF6';
  const cardBorder = dark ? '#4A4F68' : '#D7D3C9';
  const cardInk = '#17192B';
  const cardMuted = '#6C6E7E';
  const chipBg = dark ? '#191C2B' : '#FBFAF6';
  const chipBorder = dark ? '#343A58' : '#D7D3C9';
  const cards = images.map(({ label, role, iconUri, subUri, accent, number }) => `
    <section class="character">
      <div class="card-head"><span>${number} / 03</span><i style="background:${accent}"></i></div>
      <img class="icon" src="${iconUri}" alt="" />
      <div class="label"><img class="sub" src="${subUri}" alt="" />${label}</div>
      <div class="role">${role}</div>
    </section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    html, body { width: 1200px; height: 460px; margin: 0; overflow: hidden; }
    body { background: ${bg}; color: ${ink}; font-family: 'IBM Plex Mono', monospace; }
    .frame { width: 1200px; height: 460px; padding: 36px 44px; display: flex; align-items: center; gap: 38px; }
    .identity { width: 492px; height: 356px; flex: none; display: flex; flex-direction: column; justify-content: center; position: relative; }
    .identity::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 5px; border-radius: 5px; background: linear-gradient(180deg, #4353D6 0%, #D6316B 54%, #D68A17 100%); }
    .identity-inner { padding-left: 26px; }
    .eyebrow { margin: 0 0 14px; color: ${muted}; font-family: 'IBM Plex Mono', monospace; font-size: 13px; letter-spacing: 2.4px; }
    h1 { margin: 0; font-family: 'Bebas Neue', 'Barlow Condensed', sans-serif; font-size: 94px; line-height: .92; font-weight: 400; letter-spacing: 1.6px; }
    .aliases { margin-top: 15px; font-family: 'IBM Plex Mono', monospace; font-size: 19px; letter-spacing: .6px; color: ${muted}; }
    .tagline { margin-top: 16px; color: ${ink}; font-family: 'Instrument Serif', Georgia, serif; font-size: 22px; font-style: italic; line-height: 1.15; }
    .chips { margin-top: 22px; display: flex; gap: 8px; }
    .chip { padding: 7px 12px; border: 1px solid ${chipBorder}; border-radius: 12px; background: ${chipBg}; color: ${muted}; font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; letter-spacing: .3px; }
    .rule { margin-top: 20px; width: 106px; height: 4px; border-radius: 3px; background: linear-gradient(90deg, #4353D6 0 33%, #D6316B 33% 66%, #D68A17 66%); }
    .foot { margin-top: 16px; color: ${muted}; font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; letter-spacing: 1.2px; }
    .characters { flex: 1; height: 300px; display: flex; justify-content: space-between; align-items: center; gap: 12px; border-top: 1px solid ${rule}; border-bottom: 1px solid ${rule}; padding: 16px 0; }
    .character { width: 178px; height: 262px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 12px 10px 14px; border: 1px solid ${cardBorder}; border-radius: 16px; background: ${card}; }
    .card-head { width: 100%; display: flex; align-items: center; justify-content: space-between; color: ${cardMuted}; font: 500 11px 'IBM Plex Mono', monospace; letter-spacing: 1px; }
    .card-head i { display: block; width: 9px; height: 9px; border-radius: 9px; }
    .icon { width: 138px; height: 138px; margin-top: 8px; object-fit: contain; }
    .label { margin-top: 8px; display: flex; align-items: center; gap: 7px; color: ${cardInk}; font: 500 19px 'IBM Plex Mono', monospace; letter-spacing: .6px; }
    .sub { width: 21px; height: 21px; object-fit: contain; }
    .role { margin-top: 5px; color: ${cardMuted}; font: 500 11.5px 'IBM Plex Mono', monospace; letter-spacing: .5px; }
  </style></head><body><main class="frame"><section class="identity"><div class="identity-inner">
    <div class="eyebrow">FARLLIR'S / ESTUDIO INDEPENDIENTE</div>
    <h1>FARLLIR'S</h1>
    <div class="aliases">xzp · zap · nyxur</div>
    <div class="tagline">Herramientas, render y mundos propios.</div>
    <div class="rule"></div>
    <div class="chips"><div class="chip">Node.js + Termux</div><div class="chip">6 repos</div><div class="chip">2 paquetes npm</div></div>
    <div class="foot">farllirs.com · github.com/farllirs · npmjs.com/~nyxur</div>
  </div></section><div class="characters">${cards}
  </div></main></body></html>`;
}

const outputs = [];
for (const theme of ['claro', 'oscuro']) {
  const file = `banner-${theme}.png`;
  const result = await renderizar(motor, html(theme), { formato: 'png', ancho: 1200, alto: 460, fondo: theme === 'oscuro' ? '#0F111B' : '#F3F1EC' });
  const bytes = Buffer.isBuffer(result) ? result : Buffer.from(result);
  fs.writeFileSync(path.join(here, file), bytes);
  outputs.push({
    ruta: file, receta: 'banner-perfil-editorial-v2', formato: 'png', tema: theme,
    ancho: 1200, alto: 460, bytes: bytes.length, sha256: sha256(bytes),
    alt: 'Banner de farllir\'s con los alias xzp, zap y nyxur, la frase Herramientas, render y mundos propios. y las tarjetas de Soi, Rena y Nagi con sus iconos y subiconos originales.',
    descripcion: 'Composición estática generada con Minasuki Render. Los iconos y subiconos originales de Soi, Rena y Nagi se incrustaron sin alterar sus trazados.',
    fidelidad: 'imagen estática', motor: { nombre: motor.nombre, version: motor.version },
  });
}
const manifest = {
  esquema: 1,
  generador: 'assets/perfil/generar-banner.mjs',
  generado_por: 'asistente, a petición de farllir’s',
  tipografias: ['Bebas Neue', 'IBM Plex Mono', 'Instrument Serif'],
  materiales,
  motor: { nombre: motor.nombre, version: motor.version },
  archivos: outputs,
};
fs.writeFileSync(path.join(here, 'activos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Banners generados con ${motor.nombre} ${motor.version}: ${outputs.map(x => x.ruta).join(', ')}`);
