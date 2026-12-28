import { Composition } from 'remotion'
import { FILM_HOLD, FPS } from '../src/film/mark'
import { LogoFilm } from './LogoFilm'

const film = { component: LogoFilm, durationInFrames: FILM_HOLD, fps: FPS }

/** The opening of the site as a video, wide and for stories. */
export const Root = () => (
  <>
    <Composition id="logo-16x9" {...film} width={1920} height={1080} />
    <Composition id="logo-9x16" {...film} width={1080} height={1920} />
  </>
)
