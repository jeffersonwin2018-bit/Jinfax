// Música de bienvenida: qué canciones pueden sonar al entrar. En cada visita sale una al azar.
// DE_CASA es la lista que oye todo el mundo; en Música cada visitante puede armar la suya (se guarda en su equipo).
import { FAVORITES } from './library.js';
import { local } from './util.js';

// Adelantos oficiales de 30 s de Spotify, por id de canción. Una favorita sin adelanto aquí no aparece en la bienvenida.
const ADELANTO = {
  '2WzQbiXKpmRNLWXbqo8Z7b': '7940e1d06e78e1de9ab3bc82539f42fda95df313', // Liberian Girl
  '2alc8VZAzDgdAsL2QMk3hu': 'e77891aede326db0f3237789e3b17cb469d634ef', // Skechers
  '1BktkzhQ6rhP1jTREtUdPK': 'e36e0bd4714844f1f9d992398b41a3e333f15cc9', // (It Goes Like) Nanana - Edit
  '1p7xMy97vysFjYTpiEAc92': 'a8d1efca77f0e5f4036cfb2fce4a027fc6ca5c18', // Lobster Telephone
  '65DBZofI0b79kfHTcWWDuU': '320948dce841bacfce5a0ac333aa90ee7e94c5ab', // Trátame Suavemente
  '2o7wQuwySXB2EDtNp7ymJa': '3a89c406de002b3ce644329706a4dbc6a4118ed3', // I Go
  '4yDCTzaFfr7YOuYKpwgidL': 'a564645b7f636c5d25cc96faa581ac295496c96e', // Sounds Like a Melody
  '3iB8eciGU9vZkaDYkz7Ir9': '5a18cf5bf20698be1d0902abc496f61acabc8d53', // Bamboléo
  '4fK6bgzyKt4EIv3R1wrUtl': '796dfb5290ebc6585d088f5e51d5713651814a9c', // Whatever Happens
  '3zYpRGnnoegSpt3SguSo3W': 'a2ac1434a2469d10f711a72b9654038dfba4a9e7', // Off the Wall
  '3wuCCNCnBhJlwkIJTBZFiv': '7e48f0a50a4b64aaa56e9dab7259670b1e6fc278', // They Don't Care About Us
  '1hu2s7qkm5bo03eODpRQO3': '288b5daeab902bfc24626bf7af88ba88a9cacc58', // Wanna Be Startin' Somethin'
  '6pJSulm9EBmsYGnp3uaEFl': 'b62dc3cdd01c5abeee94dce76c3c0a5d7770184a', // Leave Me Alone
  '39YibHWQJLIgjQ0xWKlq6t': '9c3bc97239957980fe1aad4ec6cd9a18b83da7fb', // Juegos De Seducción
  '0pQWEByUsh3sbhfRYVFnAs': '6639e5658374d0de670f87c3e5bc80d8c36d4ac8', // Entre Caníbales
  '5Hijdt7rmbj9fUJdXEs6Nz': '528e05760b4f7f52b8f2fb2f9e247bcb55fc4cee', // (It Goes Like) Nanana
  '46KG2wmw38sYm1GoRHIsOW': '99c6b5d8316db4466778a44c7e18aa8dfc976b6b', // Starry Night
  '1Rnx52PUuhrLrj306hOZHb': '9cef829e7271d6258c3eb1bf54e35c0fbc48c05d', // Can't Get You out of My Head (Peggy Gou's Midnight Remix)
  '2W3QmPhnMnjUqgYBdG7HsT': 'da08d2da37d2c47a22687e4c777799ce653d22c9', // Purple Horizon
  '0f7ROOquhmSpNgbBeWh0hn': '34a0871178b33a74de7f1f7e44391fb4ab41a0c8', // Find The Way
  '15cIdgwfMw0YRunjzxtui9': '50f04b4e624c31a1240e52f72427904982031787', // D.A.N.C.E
  '6KzkqZqhUBEsWYJJa2aBOd': 'c443ae356e62b6b992f1450f6d55e1b7e8d294f5', // The Weekend
  '5aJ1M43pinROpwaPnO8KRj': '7b3ceac6b0f26ffe266df9802babb7f0aea63afb', // Amor Tumbado
  '2pr7niU3YfbVMQZxzsXubr': '4f33d92dc783832052ed0f623373960c5c4d49ae', // Bandoleros
  '3SK45LddxlEkzI8OWO9Eyo': '78cea501e3d69a142dc5c1a135988401a992bccc', // Ingobernable
  '1s1hRKC0zaL2O7zdLIm6md': '5e55b79bc02725ca8e8066de8a3980f638c0c915', // Intro
  '6RcAHyC5sAUIbPTkhOQwd8': 'efe35ba6fab26f2319309ea180d7311f364f2fce', // Y LLORO
  '132ALUzVLmqYB4UsBj5qD6': 'a3519c91c3ef3f5fe4efd8816b55a296df08df6c', // Adan y Eva
  '1lI3pfm02Fw6zajcGyxJsg': '9743536df0f6596720d1dd286eb49bed7af37b5c', // Me Tiene Mal
};
const LES = { id: '1PCFkWkIq8IYxvF70RlA0E', name: 'Les — Instrumental Slowed', corto: 'Les', artist: 'Fironn', pre: '5825b23a2c1880d3308e879dc668a358502ca47f', cover: { s: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02d44e3815faa6a6aae253ff79' } };
export const CANCIONES = [LES, ...FAVORITES.filter((f) => ADELANTO[f.id]).map((f) => ({ ...f, corto: f.name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/ - .*$/, '').trim(), pre: ADELANTO[f.id] }))];

const DE_CASA = [
  LES.id,
  '2WzQbiXKpmRNLWXbqo8Z7b', // Liberian Girl
  '3zYpRGnnoegSpt3SguSo3W', // Off the Wall
  '4fK6bgzyKt4EIv3R1wrUtl', // Whatever Happens
  '1hu2s7qkm5bo03eODpRQO3', // Wanna Be Startin' Somethin'
  '65DBZofI0b79kfHTcWWDuU', // Trátame Suavemente
  '39YibHWQJLIgjQ0xWKlq6t', // Juegos De Seducción
  '4yDCTzaFfr7YOuYKpwgidL', // Sounds Like a Melody
  '3iB8eciGU9vZkaDYkz7Ir9', // Bamboléo
  '1BktkzhQ6rhP1jTREtUdPK', // (It Goes Like) Nanana
  '46KG2wmw38sYm1GoRHIsOW', // Starry Night
  '6KzkqZqhUBEsWYJJa2aBOd', // The Weekend
];
const CLAVE = 'jx-bienvenida', ULTIMA = 'jx-bienvenida-ultima';
const validas = (ids) => (Array.isArray(ids) ? ids.filter((id) => CANCIONES.some((c) => c.id === id)) : []);
const leer = () => { try { return validas(JSON.parse(local.get(CLAVE))); } catch { return []; } };

let ids = leer();
if (!ids.length) ids = validas(DE_CASA);
export const elegidas = () => ids;
export function elegir(nuevas) {
  const v = validas(nuevas);
  if (!v.length) return false; // siempre queda al menos una
  ids = v; local.set(CLAVE, JSON.stringify(ids));
  dispatchEvent(new CustomEvent('jx:bienvenida'));
  return true;
}
export const deCasa = () => elegir(DE_CASA);

// Al azar, sin repetir la que acaba de sonar (tampoco la de la visita anterior)
export function alAzar(menos = local.get(ULTIMA)) {
  const pool = ids.length > 1 ? ids.filter((id) => id !== menos) : ids;
  const id = pool[Math.floor(Math.random() * pool.length)];
  return CANCIONES.find((c) => c.id === id);
}
export const recordar = (id) => local.set(ULTIMA, id);
