// Client for the Étude Locale API (https://etudelocale.fr/carte-isochrone/api/).
// Method and parameter names are those of the API, in French, so that its documentation applies as is.

const BASE = 'https://etudelocale.fr/api/v1';
const VERSION = '0.1.0';

/** The API refused the call. A refused call is never charged. */
export class ErreurAPI extends Error {
  constructor(code, message, details = {}, reessayer = null) {
    super(`${code} : ${message}`);
    this.name = 'ErreurAPI';
    this.code = code;
    this.details = details;
    this.reessayer = reessayer; // seconds to wait, on a 429
  }
}

const valeur = (v) => (v === true ? 'oui' : v === false ? 'non' : Array.isArray(v) ? v.join(',') : String(v));

export class Client {
  /** The key, by default the ETUDELOCALE_CLE environment variable. Keep it on your server, never in a browser. */
  constructor(cle = globalThis.process?.env?.ETUDELOCALE_CLE ?? '', { base = BASE, delai = 180000 } = {}) {
    this.cle = cle;
    this.base = base.replace(/\/+$/, '');
    this.delai = delai;
  }

  /** Areas reachable from an address, with their residents: { adresse, modes: ['pied'], minutes: [10, 20] } */
  isochrone(parametres) { return this.#appel('isochrone', parametres); }

  /** Residents of a GeoJSON Polygon (longitude, latitude). */
  zone(polygone, options = {}) { return this.#appel('zone', options, polygone); }

  /** Areas of two to eight addresses compared: { adresses: ['…', '…'], mode: 'pied', minutes: 10 } */
  croisement({ adresses, lieux, ...reste }) {
    return this.#appel('croisement', { adresses: adresses?.join('|'), lieux: lieux?.join('|'), ...reste });
  }

  /** Shops around an address: { activite: 'boulangerie', adresse, rayon: 500 } */
  commerces(parametres) { return this.#appel('commerces', parametres); }

  /** Shops opened and closed since a date: { activite, adresse, rayon, depuis: '2025-12-01' } */
  mouvements(parametres) { return this.#appel('mouvements', parametres); }

  /** Median sale prices of businesses: { activite, departement: '49' } */
  prixFonds(parametres) { return this.#appel('prix-fonds', parametres); }

  /** Density, survival, median revenue and net income of a trade: { activite, departement: '49' } */
  reperes(parametres) { return this.#appel('reperes', parametres); }

  /** The trades and their identifiers. Free, no key needed. */
  activites() { return this.#appel('activites', {}); }

  async #appel(chemin, parametres = {}, corps) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(parametres)) if (v !== undefined && v !== null) q.set(k, valeur(v));
    if (!['geojson', 'json', null].includes(q.get('format'))) throw new TypeError('This client reads JSON answers only. For CSV or KML, call the API directly.');
    const headers = { Accept: 'application/json', 'User-Agent': `etudelocale-js/${VERSION}` };
    if (this.cle) headers.Authorization = `Bearer ${this.cle}`;
    if (corps) headers['Content-Type'] = 'application/json';
    const r = await fetch(`${this.base}/${chemin}${q.size ? `?${q}` : ''}`, {
      method: corps ? 'POST' : 'GET', headers, body: corps && JSON.stringify(corps), signal: AbortSignal.timeout(this.delai),
    });
    const donnees = await r.json().catch(() => ({}));
    if (!r.ok) throw new ErreurAPI(r.status, donnees.erreur ?? r.statusText, donnees, Number(r.headers.get('retry-after')) || null);
    const nombre = (h) => (r.headers.has(h) ? Number(r.headers.get(h)) : null);
    return { donnees, coutEuros: nombre('x-cout-euros'), soldeEuros: nombre('x-solde-euros'), zonesGratuitesRestantes: nombre('x-zones-gratuites-restantes') };
  }
}
