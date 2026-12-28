import { photo, type Photo } from './photos'

/** A close view: a photograph enlarged around one spot (0 to 1 across and down). */
export type Close = { photo: Photo; at: [number, number]; zoom: number }

/**
 * The pieces on the page. Names are working names written for the site: replace them with
 * the house's own. Descriptions say only what the photographs show.
 */
export type Piece = {
  id: string
  name: string
  /** Three things to notice, for the small line under the name. */
  notes: string
  text: string
  photo: Photo
  alt: string
  /** The first close view is also what the card shows when pointed at. */
  close: Close[]
}

const close = (name: Parameters<typeof photo>[0], u: number, v: number, zoom: number): Close => ({ photo: photo(name), at: [u, v], zoom })

export const PIECES: Piece[] = [
  {
    id: 'champagne-drape',
    name: 'Champagne Drape',
    notes: 'Velvet, lace back, tassels',
    text: 'Pale velvet thrown over one shoulder and let fall to the floor. Behind it, a high lace back; from the drape, a long rope of tassels.',
    photo: photo('champagne-drape'),
    alt: 'Back view of a floor-length champagne velvet gown, one side draped over the shoulder, with a high lace back and a hanging rope of tassels',
    close: [close('champagne-drape', 0.45, 0.36, 2.1), close('champagne-drape', 0.5, 0.17, 2.3)],
  },
  {
    id: 'petal-coat',
    name: 'Petal Coat',
    notes: 'White, wide sleeves, sequin petals',
    text: 'A white coat to the ankle with wide gathered sleeves. Sequin petals in rose, gold and lilac fall from the shoulder down one arm.',
    photo: photo('petal-coat'),
    alt: 'A long white open coat with full sleeves and sequin petals in rose, gold and lilac running down one shoulder',
    close: [close('petal-coat', 0.42, 0.36, 2.2), close('petal-coat', 0.5, 0.06, 2.2)],
  },
  {
    id: 'silver-wrap',
    name: 'Silver Wrap',
    notes: 'Wrap blouse, eyelash lace',
    text: 'A wrap blouse with the shine of water, edged all the way round in eyelash lace, worn over a skirt gathered to move.',
    photo: photo('silver-wrap'),
    alt: 'A silver wrap blouse with balloon sleeves and lace edging, worn over a long gathered skirt',
    close: [close('silver-wrap', 0.58, 0.34, 2), close('silver-wrap', 0.5, 0.72, 1.8)],
  },
  {
    id: 'night-bloom-coat',
    name: 'Night Bloom Coat',
    notes: 'Soft grey, beaded flowers',
    text: 'Soft grey, cut like a robe. Black flowers in beads and sequins climb one sleeve and stop at the shoulder.',
    photo: photo('night-bloom-coat'),
    alt: 'Back view of a long soft grey coat with black beaded flowers climbing the left sleeve',
    close: [close('night-bloom-coat', 0.42, 0.34, 2.2), close('night-bloom-coat', 0.52, 0.68, 1.8)],
  },
  {
    id: 'jacquard-set',
    name: 'Jacquard Set',
    notes: 'Jacket and trousers, silver buttons',
    text: 'The set from the film. A jacket of blue flowers raised from the cloth, buttoned in hammered silver, with a pointed hem; wide silver trousers gathered at the ankle.',
    photo: photo('film-front'),
    alt: 'A pale blue jacquard jacket with a pointed hem and wide silver trousers',
    close: [close('film-buttons', 0.5, 0.5, 1), close('film-trousers', 0.5, 0.5, 1)],
  },
]
