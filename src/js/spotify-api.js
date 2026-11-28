// Carga única de la Spotify IFrame API, compartida por la isla y el reproductor de favoritas.
// (La API solo admite un callback global: si cada módulo la cargara por su cuenta, se pisarían.)
let pending = null;

export function getSpotifyApi() {
  if (window.__jxSpotifyApi) return Promise.resolve(window.__jxSpotifyApi);
  if (pending) return pending;
  pending = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (API) => { window.__jxSpotifyApi = API; resolve(API); };
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => { pending = null; s.remove(); reject(new Error('No se pudo cargar Spotify')); };
    document.head.append(s);
  });
  return pending;
}
