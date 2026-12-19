# etudelocale

JavaScript client for the [Étude Locale API](https://etudelocale.fr/en/isochrone-api/): isochrones with their residents, shops around an address, openings and closures, business sale prices and trade benchmarks, for mainland France. Node 18 or later, no dependencies, types included.

```bash
npm install github:etudelocale/etudelocale-js
```

[Get a free key](https://etudelocale.fr/carte-isochrone/api/compte/) (100 basic zones every month and 2 € of credit, no credit card), then set it as `ETUDELOCALE_CLE` or pass it to `new Client('el_…')`. Keep the key on your server: in a browser, every visitor can read it.

```js
import { Client } from 'etudelocale';

const el = new Client();
const adresse = '12 rue Saint-Aubin, Angers';

// Residents within 10 and 20 minutes, on foot and by car
const { donnees, coutEuros } = await el.isochrone({ adresse, modes: ['pied', 'voiture'], minutes: [10, 20] });
for (const z of donnees.features) console.log(z.properties.nom, z.properties.habitants);

// Bakeries within 500 metres, nearest first
const shops = await el.commerces({ activite: 'boulangerie', adresse, rayon: 500 });

// Restaurants opened and closed since a date
const moves = await el.mouvements({ activite: 'restaurant', adresse, rayon: 800, depuis: '2025-12-01' });

// Sale prices and median revenue of a trade in a department
const prices = await el.prixFonds({ activite: 'boulangerie', departement: '49' });
const benchmarks = await el.reperes({ activite: 'boulangerie', departement: '49' });
```

Also: `zone(polygon)` for the residents of a GeoJSON polygon, `croisement({ adresses })` to compare two to eight addresses, and `activites()` for the 139 trades and their identifiers, free and without a key.

Names are those of the API, in French, so that the [documentation](https://etudelocale.fr/carte-isochrone/api/) applies as is. Each call resolves to `{ donnees, coutEuros, soldeEuros, zonesGratuitesRestantes }`. A refused call throws `ErreurAPI` and is never charged.

Code under the MIT licence. Data under the [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence), with the attribution given in each answer. Contact: contact@etudelocale.fr
