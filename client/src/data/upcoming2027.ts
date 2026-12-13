/**
 * Early-indexing data for the 2027 upcoming release pages.
 *
 * IMPORTANT: none of these dates are studio-confirmed at the time of writing.
 * The UI and schema therefore always say "Expected Release Date" and never
 * present the date as a confirmed fact.
 */

export interface Upcoming2027Title {
  slug: string;
  title: string;
  /** Human-readable expected window, always rendered with "Expected". */
  expectedDate: string;
  /** ISO date used only for sorting; not emitted as schema datePublished. */
  expectedISO: string;
  dateConfirmed: boolean;
  studio: string;
  franchise: string;
  genres: string[];
  cast: string[];
  synopsis: string;
  /** Query used to link to the live TMDB search/detail results. */
  searchQuery: string;
  faq: Array<{ q: string; a: string }>;
}

export const UPCOMING_2027: Upcoming2027Title[] = [
  {
    slug: 'avengers-secret-wars',
    title: 'Avengers: Secret Wars',
    expectedDate: 'Expected Release Date: May 7, 2027',
    expectedISO: '2027-05-07',
    dateConfirmed: false,
    studio: 'Marvel Studios',
    franchise: 'Marvel Cinematic Universe',
    genres: ['Action', 'Adventure', 'Sci-Fi'],
    cast: ['Robert Downey Jr.', 'Chris Hemsworth', 'Pedro Pascal', 'Vanessa Kirby', 'Anthony Mackie'],
    synopsis:
      'Avengers: Secret Wars is expected to close the Multiverse Saga, bringing together heroes from across the MCU for a battle that could reshape the franchise. The ensemble cast and exact plot remain under wraps.',
    searchQuery: 'Avengers Secret Wars',
    faq: [
      {
        q: 'When is Avengers: Secret Wars expected to release?',
        a: 'Avengers: Secret Wars is expected on May 7, 2027. This is an expected release date and has not been confirmed as final; studios can move dates.',
      },
      {
        q: 'Who is in the Avengers: Secret Wars cast?',
        a: 'Reported and announced cast members include Robert Downey Jr., Chris Hemsworth, Pedro Pascal, Vanessa Kirby and Anthony Mackie. The full cast has not been officially locked.',
      },
      {
        q: 'Where can I watch Avengers: Secret Wars?',
        a: 'The film is expected to release in cinemas first. Streaming availability in the USA, UK, India and Bangladesh will be added after the theatrical window.',
      },
    ],
  },
  {
    slug: 'spider-man-beyond-the-spider-verse',
    title: 'Spider-Man: Beyond the Spider-Verse',
    expectedDate: 'Expected Release Date: June 4, 2027',
    expectedISO: '2027-06-04',
    dateConfirmed: false,
    studio: 'Sony Pictures Animation',
    franchise: 'Spider-Verse',
    genres: ['Animation', 'Action', 'Adventure'],
    cast: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac', 'Jason Schwartzman'],
    synopsis:
      'Spider-Man: Beyond the Spider-Verse is expected to conclude Miles Morales\' animated trilogy, picking up after the cliffhanger ending of Across the Spider-Verse. The voice cast and release window are subject to change.',
    searchQuery: 'Spider-Man Beyond the Spider-Verse',
    faq: [
      {
        q: 'When is Spider-Man: Beyond the Spider-Verse expected?',
        a: 'The film is expected on June 4, 2027. The date is still labelled as an expected release date because Sony has moved it before.',
      },
      {
        q: 'Is Beyond the Spider-Verse the final film in the trilogy?',
        a: 'It is expected to conclude the Miles Morales story that began with Into the Spider-Verse and continued in Across the Spider-Verse.',
      },
      {
        q: 'Where can I watch Spider-Man: Beyond the Spider-Verse?',
        a: 'Cinema release is expected first. Streaming options for the USA, UK, India and Bangladesh will be listed here once announced.',
      },
    ],
  },
  {
    slug: 'shrek-5',
    title: 'Shrek 5',
    expectedDate: 'Expected Release Date: June 30, 2027',
    expectedISO: '2027-06-30',
    dateConfirmed: false,
    studio: 'DreamWorks Animation',
    franchise: 'Shrek',
    genres: ['Animation', 'Comedy', 'Family'],
    cast: ['Mike Myers', 'Eddie Murphy', 'Cameron Diaz', 'Zendaya'],
    synopsis:
      'Shrek 5 is expected to bring back the original voice trio for a new adventure in the swamp. Plot details are being kept secret, and the release date is still marked as expected rather than confirmed.',
    searchQuery: 'Shrek 5',
    faq: [
      {
        q: 'When is Shrek 5 expected to release?',
        a: 'Shrek 5 is expected on June 30, 2027. The date has moved before and is not treated as confirmed until DreamWorks makes a final announcement.',
      },
      {
        q: 'Who returns for Shrek 5?',
        a: 'Mike Myers, Eddie Murphy and Cameron Diaz are expected to return as Shrek, Donkey and Fiona, with Zendaya reported for a new role.',
      },
      {
        q: 'Where can I watch Shrek 5?',
        a: 'A cinema release is expected first. Streaming availability by country will be added after the home-entertainment window is announced.',
      },
    ],
  },
  {
    slug: 'the-batman-part-ii',
    title: 'The Batman Part II',
    expectedDate: 'Expected Release Date: October 1, 2027',
    expectedISO: '2027-10-01',
    dateConfirmed: false,
    studio: 'Warner Bros. Pictures',
    franchise: 'The Batman',
    genres: ['Action', 'Crime', 'Drama'],
    cast: ['Robert Pattinson', 'Zoë Kravitz', 'Colin Farrell', 'Andy Serkis'],
    synopsis:
      'The Batman Part II is expected to continue Robert Pattinson\'s grounded take on Gotham. The sequel has faced schedule changes, so the date below is explicitly an expected release date.',
    searchQuery: 'The Batman Part II',
    faq: [
      {
        q: 'When is The Batman Part II expected?',
        a: 'The sequel is expected on October 1, 2027. The date has already moved once and remains unconfirmed.',
      },
      {
        q: 'Is Robert Pattinson returning?',
        a: 'Robert Pattinson is expected to return as Bruce Wayne, with Zoë Kravitz, Colin Farrell and Andy Serkis also reported to return.',
      },
      {
        q: 'Where can I watch The Batman Part II?',
        a: 'The film is expected in cinemas first, followed by streaming on Max in supported regions. Country-specific options will be listed after release.',
      },
    ],
  },
  {
    slug: 'frozen-3',
    title: 'Frozen 3',
    expectedDate: 'Expected Release Date: November 24, 2027',
    expectedISO: '2027-11-24',
    dateConfirmed: false,
    studio: 'Walt Disney Animation Studios',
    franchise: 'Frozen',
    genres: ['Animation', 'Adventure', 'Family'],
    cast: ['Idina Menzel', 'Kristen Bell', 'Josh Gad'],
    synopsis:
      'Frozen 3 is expected to continue the story of Anna and Elsa in a new animated adventure. Disney has not locked the final date, so it is shown as an expected release date.',
    searchQuery: 'Frozen 3',
    faq: [
      {
        q: 'When is Frozen 3 expected to release?',
        a: 'Frozen 3 is expected on November 24, 2027. Disney has shifted the date before, so treat it as an expected release date.',
      },
      {
        q: 'Who is in the Frozen 3 cast?',
        a: 'Idina Menzel, Kristen Bell and Josh Gad are expected to return as Elsa, Anna and Olaf.',
      },
      {
        q: 'Where can I watch Frozen 3?',
        a: 'A theatrical release is expected first, followed by Disney+ in supported countries. Bangladesh availability will be updated when confirmed.',
      },
    ],
  },
];

const UPCOMING_2027_MAP = new Map(UPCOMING_2027.map((item) => [item.slug, item]));

export function getUpcoming2027BySlug(slug: string): Upcoming2027Title | undefined {
  return UPCOMING_2027_MAP.get(slug);
}
