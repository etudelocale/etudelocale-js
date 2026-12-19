export type Mode = 'pied' | 'velo' | 'transports' | 'voiture';
export type Valeur = string | number | boolean | Array<string | number> | null | undefined;

export interface Point { adresse?: string; lat?: number; lon?: number; lieu?: string }
export interface Reglages { [parametre: string]: Valeur }
export interface UneZone { mode?: Mode; minutes?: number; mesure?: 'temps' | 'distance'; distances?: number; rayon?: number }

export interface Commerce {
  siret: string; nom: string; activite: string; activite_nom: string; adresse: string | null;
  code_postal: string | null; code_commune: string | null; distance_m: number; cree_le: string | null; salaries: string | null;
}
export interface Mouvement extends Commerce { mouvement: 'ouverture' | 'fermeture'; date: string }
export interface Collection<P> {
  type: 'FeatureCollection';
  features: Array<{ type: 'Feature'; properties: P; geometry: { type: string; coordinates: any } | null }>;
  [champ: string]: any;
}
export interface Reponse<T> { donnees: T; coutEuros: number | null; soldeEuros: number | null; zonesGratuitesRestantes: number | null }

export class ErreurAPI extends Error { code: number; details: Record<string, any>; reessayer: number | null }

export class Client {
  constructor(cle?: string, options?: { base?: string; delai?: number });
  isochrone(p: Point & { modes?: Mode | Mode[]; minutes?: number | number[] } & Reglages): Promise<Reponse<Collection<Record<string, any>>>>;
  zone(polygone: object, options?: Reglages): Promise<Reponse<Collection<Record<string, any>>>>;
  croisement(p: { adresses?: string[]; lieux?: string[]; mode?: Mode; minutes?: number } & Record<string, any>): Promise<Reponse<Collection<Record<string, any>>>>;
  commerces(p: Point & UneZone & { activite: string | string[]; limite?: number } & Reglages): Promise<Reponse<Collection<Commerce>>>;
  mouvements(p: Point & UneZone & { activite: string | string[]; depuis?: string; type?: 'tous' | 'ouvertures' | 'fermetures'; limite?: number } & Reglages): Promise<Reponse<Collection<Mouvement>>>;
  prixFonds(p: Point & { activite: string; departement?: string } & Reglages): Promise<Reponse<Record<string, any>>>;
  reperes(p: Point & { activite: string; departement?: string } & Reglages): Promise<Reponse<Record<string, any>>>;
  activites(): Promise<Reponse<{ activites: Array<{ id: string; nom: string; perimetre: string }>; nombre: number; sirene: string }>>;
}
