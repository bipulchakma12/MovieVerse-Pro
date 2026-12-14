/**
 * Reusable on-page SEO template for genre landing pages.
 *
 * One source of truth for the /[genre]-movies routes: meta title, meta
 * description, H1, 90-word intro block and sub-category link targets.
 *
 * The copy follows one formula so new genres (and the future /tv/genres
 * equivalents) stay consistent:
 *
 *   title:       Best {Genre} Movies {Year} | Top {Genre} Films to Stream
 *   description: Browse {genre} movies to stream in HD. Discover the best
 *                {genre} films of {Year}, top {genre} movies of all time and
 *                new releases, ranked by popularity.
 *   h1:          Browse {Genre} Movies — Best {Genre} Films of {Year}
 *   intro:       ~90 words, must naturally include "most popular {genre}
 *                movies", "top {genre} movies of all time" and "new {genre}
 *                movies {Year}".
 *
 * Seasonality: the year is read from the server clock, so titles and copy
 * roll forward on January 1 without a code change.
 */

/** Year used in titles, descriptions, H1s and intro copy. */
export const SEO_YEAR = new Date().getFullYear();

export interface GenreSubCategory {
  /** Chip label, also suitable as anchor text. */
  label: string;
  /**
   * Planned hub URL. Publish the collection before rendering the chip so the
   * page never links to a 404.
   */
  href: string;
}

export interface GenreSeoContent {
  /** Existing route slug, e.g. 'sci-fi-movies'. */
  slug: string;
  /** Short genre label used inside formulas, e.g. 'Sci-Fi'. */
  genre: string;
  /** Plural label used in visible copy, e.g. 'Sci-Fi Movies'. */
  genreName: string;
  /** <title> — keep under 60 characters. */
  title: string;
  /** Meta description — keep under 155 characters. */
  description: string;
  /** Visible H1. */
  heading: string;
  /** ~90-word block rendered near the top of the poster grid. */
  intro: string;
  keywords: string[];
  /** Five sub-genre hubs for internal linking (see GenreSubCategory.href). */
  subCategories: GenreSubCategory[];
}

export function buildGenreTitle(genre: string, year: number = SEO_YEAR): string {
  return `Best ${genre} Movies ${year} | Top ${genre} Films to Stream`;
}

export function buildGenreDescription(genre: string, year: number = SEO_YEAR): string {
  const lower = genre.toLowerCase();
  return `Browse ${lower} movies to stream in HD. Discover the best ${lower} films of ${year}, top ${lower} movies of all time and new releases, ranked by popularity.`;
}

export function buildGenreHeading(genre: string, year: number = SEO_YEAR): string {
  return `Browse ${genre} Movies — Best ${genre} Films of ${year}`;
}

/** Five sub-genre hubs per genre, in recommended build order. */
const SUB_CATEGORIES: Record<string, GenreSubCategory[]> = {
  'sci-fi': [
    { label: 'Time Travel Sci-Fi', href: '/collections/time-travel-sci-fi' },
    { label: 'Space Opera Movies', href: '/collections/space-opera-movies' },
    { label: 'Cyberpunk Movies', href: '/collections/cyberpunk-movies' },
    { label: 'Dystopian Sci-Fi', href: '/collections/dystopian-sci-fi' },
    { label: 'Alien Invasion Movies', href: '/collections/alien-invasion-movies' },
  ],
  thriller: [
    { label: 'Psychological Thrillers', href: '/collections/psychological-thrillers' },
    { label: 'Crime Thrillers', href: '/collections/crime-thrillers' },
    { label: 'Legal Thrillers', href: '/collections/legal-thrillers' },
    { label: 'Spy Thrillers', href: '/collections/spy-thrillers' },
    { label: 'Political Thrillers', href: '/collections/political-thrillers' },
  ],
  horror: [
    { label: 'Supernatural Horror', href: '/collections/supernatural-horror' },
    { label: 'Slasher Movies', href: '/collections/slasher-movies' },
    { label: 'Found Footage Horror', href: '/collections/found-footage-horror' },
    { label: 'Folk Horror', href: '/collections/folk-horror' },
    { label: 'Creature Features', href: '/collections/creature-features' },
  ],
  action: [
    { label: 'Superhero Movies', href: '/collections/superhero-movies' },
    { label: 'Martial Arts Movies', href: '/collections/martial-arts-movies' },
    { label: 'Heist Movies', href: '/collections/heist-movies' },
    { label: 'Car Chase Movies', href: '/collections/car-chase-movies' },
    { label: 'War Action Movies', href: '/collections/war-action-movies' },
  ],
  comedy: [
    { label: 'Romantic Comedies', href: '/collections/romantic-comedies' },
    { label: 'Stand-Up Comedy Films', href: '/collections/stand-up-comedy-films' },
    { label: 'Workplace Comedies', href: '/collections/workplace-comedies' },
    { label: 'Parody Movies', href: '/collections/parody-movies' },
    { label: 'Dark Comedies', href: '/collections/dark-comedies' },
  ],
  romance: [
    { label: 'Romantic Dramas', href: '/collections/romantic-dramas' },
    { label: 'Period Romance', href: '/collections/period-romance' },
    { label: 'Second-Chance Romance', href: '/collections/second-chance-romance' },
    { label: 'Rom-Coms', href: '/collections/rom-coms' },
    { label: 'LGBTQ+ Romance', href: '/collections/lgbtq-romance' },
  ],
  animated: [
    { label: 'Anime Movies', href: '/collections/anime-movies' },
    { label: 'Stop-Motion Animation', href: '/collections/stop-motion-animation' },
    { label: 'Family Animation', href: '/collections/family-animation' },
    { label: 'Adult Animation', href: '/collections/adult-animation' },
    { label: 'Hand-Drawn Classics', href: '/collections/hand-drawn-animation' },
  ],
  zombie: [
    { label: 'Zombie Survival Movies', href: '/collections/zombie-survival-movies' },
    { label: 'Zombie Comedies', href: '/collections/zombie-comedies' },
    { label: 'Viral Outbreak Movies', href: '/collections/viral-outbreak-movies' },
    { label: 'Post-Apocalyptic Movies', href: '/collections/post-apocalyptic-movies' },
    { label: 'Slow Zombie Movies', href: '/collections/slow-zombie-movies' },
  ],
};

interface GenreSeed {
  slug: string;
  genre: string;
  intro: string;
  keywords: string[];
}

const GENRE_SEEDS: GenreSeed[] = [
  {
    slug: 'sci-fi-movies',
    genre: 'Sci-Fi',
    intro: `Science fiction turns big ideas into big-screen spectacle, and this page gathers the most popular sci-fi movies in one streaming library. You will find space operas, cyberpunk thrillers, time-travel puzzles and dystopian dramas, ranked by what viewers are watching right now. Looking for the top sci-fi movies of all time? The classics sit beside modern blockbusters, so you can compare ratings before you commit. New sci-fi movies ${SEO_YEAR} arrive here as soon as they are released, with trailers, cast details and HD streams. Pick a title and start watching.`,
    keywords: [
      'sci-fi movies',
      'best sci-fi movies 2026',
      'top sci-fi movies of all time',
      'new sci-fi movies 2026',
      'science fiction movies',
      'space movies',
      'cyberpunk films',
      'watch sci-fi movies',
    ],
  },
  {
    slug: 'thriller-movies',
    genre: 'Thriller',
    intro: `Thrillers are built on tension, and this collection keeps the most popular thriller movies ready to stream in HD. Expect psychological suspense, crime procedurals, stalker stories and twist-driven mysteries, ordered by current audience interest. If you want the top thriller movies of all time, the genre's benchmark films are mixed in with today's releases so you can judge them side by side. New thriller movies ${SEO_YEAR} appear here on release day, complete with trailers, cast lists and ratings. Choose a title, check the audience score, and press play tonight.`,
    keywords: [
      'thriller movies',
      'best thriller movies 2026',
      'top thriller movies of all time',
      'new thriller movies 2026',
      'psychological thrillers',
      'suspense movies',
      'crime thrillers',
      'watch thriller movies',
    ],
  },
  {
    slug: 'horror-movies',
    genre: 'Horror',
    intro: `Horror is best watched late, loud and with the lights off. This page rounds up the most popular horror movies streaming right now, from supernatural hauntings and slasher classics to found-footage experiments and slow-burn folk terror. Hunters of the top horror movies of all time can compare the genre's landmarks against fresh scares, with audience ratings beside every poster. New horror movies ${SEO_YEAR} land here as soon as they are available, including festival breakouts and direct-to-streaming releases. Open any title for the trailer, cast and a free HD stream.`,
    keywords: [
      'horror movies',
      'best horror movies 2026',
      'top horror movies of all time',
      'new horror movies 2026',
      'scary movies',
      'horror films',
      'supernatural horror',
      'watch horror movies',
    ],
  },
  {
    slug: 'action-movies',
    genre: 'Action',
    intro: `Action cinema is about momentum, and this page lines up the most popular action movies for instant streaming. Expect superhero showdowns, martial-arts brawls, heist crews, car chases and one-person-army revenge stories, ranked by what audiences are watching today. Fans chasing the top action movies of all time can weigh the genre's icons against current blockbusters using live ratings. New action movies ${SEO_YEAR} show up here as soon as they release, with trailers, cast details and HD streams ready. Pick a film, check the audience rating and jump straight in.`,
    keywords: [
      'action movies',
      'best action movies 2026',
      'top action movies of all time',
      'new action movies 2026',
      'action films',
      'superhero movies',
      'martial arts movies',
      'watch action movies',
    ],
  },
  {
    slug: 'comedy-movies',
    genre: 'Comedy',
    intro: `Comedy is the fastest way to fix a bad evening, and this page collects the most popular comedy movies streaming in HD right now. You will find buddy comedies, workplace satires, romantic farces, stand-up specials and family-friendly crowd-pleasers, sorted by current popularity. If you are after the top comedy movies of all time, the genre's enduring classics sit alongside this year's breakouts so you can compare ratings first. New comedy movies ${SEO_YEAR} appear here on release, complete with trailers and cast lists. Choose something funny and press play tonight.`,
    keywords: [
      'comedy movies',
      'best comedy movies 2026',
      'top comedy movies of all time',
      'new comedy movies 2026',
      'funny movies',
      'comedy films',
      'romantic comedies',
      'watch comedy movies',
    ],
  },
  {
    slug: 'romance-movies',
    genre: 'Romance',
    intro: `Romance movies turn ordinary evenings into something warmer, and this page gathers the most popular romance movies streaming in HD. Expect slow-burn dramas, witty romantic comedies, period love stories and second-chance reunions, ordered by what viewers are watching now. Anyone searching for the top romance movies of all time can compare the genre's most quoted classics with current favourites using audience ratings. New romance movies ${SEO_YEAR} are added as soon as they release, with trailers, cast details and free streams. Find a love story and settle in for tonight.`,
    keywords: [
      'romance movies',
      'best romance movies 2026',
      'top romance movies of all time',
      'new romance movies 2026',
      'romantic movies',
      'love stories',
      'romantic comedies',
      'watch romance movies',
    ],
  },
  {
    slug: 'animated-movies',
    genre: 'Animated',
    intro: `Animation is not a single genre, and this page proves it by collecting the most popular animated movies across every style. You will find Pixar-style family adventures, hand-drawn classics, anime features, stop-motion craft and adult animation, ranked by current popularity rather than release date. For the top animated movies of all time, the medium's landmark films sit beside this year's newcomers with ratings shown on every poster. New animated movies ${SEO_YEAR} arrive here as soon as they are available, with trailers, voice casts and HD streams. Pick one and watch.`,
    keywords: [
      'animated movies',
      'best animated movies 2026',
      'top animated movies of all time',
      'new animated movies 2026',
      'animation movies',
      'anime movies',
      'family animation',
      'watch animated movies',
    ],
  },
  {
    slug: 'zombie-movies',
    genre: 'Zombie',
    intro: `Zombie movies never die, and this page keeps the most popular zombie movies ready to stream in HD. Expect outbreak thrillers, survival horror, flesh-eating comedies and bleak post-apocalyptic road movies, ordered by what viewers are watching now. If you want the top zombie movies of all time, genre landmarks and the living-dead classics sit beside modern remakes, with ratings on each poster. New zombie movies ${SEO_YEAR} appear here as soon as they shuffle onto streaming, complete with trailers, cast details and ratings. Choose a title before the lights go out.`,
    keywords: [
      'zombie movies',
      'best zombie movies 2026',
      'top zombie movies of all time',
      'new zombie movies 2026',
      'zombie films',
      'undead movies',
      'outbreak movies',
      'watch zombie movies',
    ],
  },
];

/** Genre pages keyed by route slug. */
export const GENRE_SEO: Record<string, GenreSeoContent> = Object.fromEntries(
  GENRE_SEEDS.map((seed) => {
    const genreName = `${seed.genre} Movies`;
    return [
      seed.slug,
      {
        slug: seed.slug,
        genre: seed.genre,
        genreName,
        title: buildGenreTitle(seed.genre),
        description: buildGenreDescription(seed.genre),
        heading: buildGenreHeading(seed.genre),
        intro: seed.intro,
        keywords: seed.keywords,
        subCategories: SUB_CATEGORIES[seed.slug.split('-movies')[0]] ?? [],
      },
    ];
  })
);

export function getGenreSeo(slug: string): GenreSeoContent | undefined {
  return GENRE_SEO[slug];
}
