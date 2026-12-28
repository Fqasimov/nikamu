import { photo, type Photo } from './photos'

/**
 * The pieces on the page. Names are working names written for the site: replace them with
 * the house's own. Descriptions say only what the photographs show.
 */
export type Piece = {
  id: string
  name: string
  text: string
  photo: Photo
  alt: string
  /** Where the oval glass rests on the photograph, and the spot it magnifies there (0 to 1). */
  glass: { at: [number, number]; on: [number, number] }
}

export const PIECES: Piece[] = [
  {
    id: 'champagne-drape',
    name: 'Champagne Drape',
    text: 'Pale velvet thrown over one shoulder and let fall to the floor. Behind it, a high lace back; from the drape, a long rope of tassels.',
    photo: photo('champagne-drape'),
    alt: 'Back view of a floor-length champagne velvet gown, one side draped over the shoulder, with a high lace back and a hanging rope of tassels',
    glass: { at: [1.02, 0.78], on: [0.39, 0.43] },
  },
  {
    id: 'petal-coat',
    name: 'Petal Coat',
    text: 'A white coat to the ankle with wide gathered sleeves. Sequin petals in rose, gold and lilac fall from the shoulder down one arm.',
    photo: photo('petal-coat'),
    alt: 'A long white open coat with full sleeves and sequin petals in rose, gold and lilac running down one shoulder',
    glass: { at: [1, 0.8], on: [0.44, 0.43] },
  },
  {
    id: 'silver-wrap',
    name: 'Silver Wrap',
    text: 'A wrap blouse with the shine of water, edged all the way round in eyelash lace, worn over a skirt gathered to move.',
    photo: photo('silver-wrap'),
    alt: 'A silver wrap blouse with balloon sleeves and lace edging, worn over a long gathered skirt',
    glass: { at: [0.02, 0.2], on: [0.66, 0.27] },
  },
  {
    id: 'night-bloom-coat',
    name: 'Night Bloom Coat',
    text: 'Soft grey, cut like a robe. Black flowers in beads and sequins climb one sleeve and stop at the shoulder.',
    photo: photo('night-bloom-coat'),
    alt: 'Back view of a long soft grey coat with black beaded flowers climbing the left sleeve',
    glass: { at: [1, 0.24], on: [0.39, 0.35] },
  },
]

export const DRAPE = PIECES[0]
export const REST = PIECES.slice(1)
export const JACQUARD = 'Jacquard Set'

export const STILLS: { photo: Photo; alt: string; line: string }[] = [
  { photo: photo('film-door'), alt: 'The jacquard jacket and wide silver trousers in front of a carved wooden door', line: 'A pointed hem, front and back.' },
  { photo: photo('film-buttons'), alt: 'Close view of the jacquard: blue flowers and hammered silver buttons', line: 'Buttons like hammered silver.' },
  { photo: photo('film-street'), alt: 'The set seen from the side on a stone street, one knee raised', line: 'Trousers with room to walk.' },
  { photo: photo('film-hands'), alt: 'A hand resting on the front of the jacquard jacket', line: 'Blue flowers, raised from the cloth.' },
  { photo: photo('film-trousers'), alt: 'Balloon trousers gathered at the ankle, worn with black heels', line: 'Gathered at the ankle.' },
  { photo: photo('film-torso'), alt: 'The jacket buttoned, with a string of beads at the neck', line: 'A deep, clean neckline.' },
]
