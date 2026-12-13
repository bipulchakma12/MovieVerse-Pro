/**
 * SEO landing-page definitions for MovieVerse Pro.
 *
 * Each entry becomes a statically rendered page at /collections/<slug> with a
 * unique title, description, intro copy, FAQ block and a live TMDB-powered
 * movie/TV grid. Keeping the copy here (instead of scattering it across the
 * app) makes it easy to add new high-intent search landing pages.
 */

export type CollectionGroup = 'new' | 'free' | 'genres' | 'indian' | 'tv' | 'spotlight';

export interface FaqItem {
  q: string;
  a: string;
}

export type CollectionSource =
  | { kind: 'discover'; media: 'movie' | 'tv'; params: Record<string, string> }
  | { kind: 'trending'; media: 'movie' | 'tv' | 'all'; window: 'day' | 'week' }
  | { kind: 'search'; media: 'movie' | 'tv' | 'multi'; query: string; year?: number }
  | { kind: 'now_playing' }
  | { kind: 'upcoming' }
  | { kind: 'popular'; media: 'movie' | 'tv' };

export interface SeoCollection {
  slug: string;
  group: CollectionGroup;
  /** <title> tag — keep under ~65 characters where possible. */
  title: string;
  /** Visible H1 on the page. */
  heading: string;
  /** Meta description — around 150-160 characters. */
  description: string;
  /** Crawlable body copy shown above the poster grid. */
  intro: string[];
  keywords: string[];
  source: CollectionSource;
  faq: FaqItem[];
  /** Slugs of related collections, rendered as internal links. */
  related?: string[];
}

export const COLLECTION_GROUPS: Array<{ key: CollectionGroup; label: string; blurb: string }> = [
  {
    key: 'new',
    label: 'New & Trending Movies',
    blurb: 'Fresh releases, yearly best-of lists and the films people are watching right now.',
  },
  {
    key: 'free',
    label: 'Free Movie Streaming',
    blurb: 'Watch full movies online free in HD — no download, no subscription needed.',
  },
  {
    key: 'genres',
    label: 'Movies by Genre',
    blurb: 'Horror, comedy, romance, action, animation and every mood in between.',
  },
  {
    key: 'indian',
    label: 'Indian Cinema',
    blurb: 'Tollywood, Bollywood, Tamil and Telugu hits streaming in HD.',
  },
  {
    key: 'tv',
    label: 'TV Shows & Series',
    blurb: 'Binge popular series, Netflix originals and the biggest streaming hits.',
  },
  {
    key: 'spotlight',
    label: 'Movie Spotlights',
    blurb: 'Dedicated pages for the titles everyone is searching for right now.',
  },
];

export const COLLECTIONS: SeoCollection[] = [
  /* ───────────────────────────── NEW & TRENDING ───────────────────────────── */
  {
    slug: 'new-movies',
    group: 'new',
    title: 'New Movies 2026/2027 — Ratings, Cast & Where to Watch | MovieVerse Pro',
    heading: 'New Movies 2026/2027 — Ratings, Cast & Where to Watch',
    description:
      'Discover new movies of 2026 and 2027 with ratings, cast, trailers and where to watch. Stream the latest releases in the USA, UK, India and Bangladesh on MovieVerse Pro.',
    intro: [
      'Looking for new movies to watch tonight? MovieVerse Pro keeps this page updated with the latest 2026 and 2027 releases, from Hollywood blockbusters and indie breakouts to international hits. Every poster opens a full movie page with the trailer, cast, ratings and streaming servers.',
      'Our catalog refreshes automatically through TMDB, so the titles below are genuinely new — not a stale list. Pick a film, check where to watch in your country, and stream in HD on mobile, tablet or desktop.',
    ],
    keywords: ['new movies', 'new movies 2026', 'new movies 2027', 'latest movies', 'movies out now', 'watch new movies online', 'new movie releases'],
    source: { kind: 'now_playing' },
    faq: [
      {
        q: 'Where can I watch new movies online for free?',
        a: 'MovieVerse Pro streams new movies online in HD. Open any title from this page and choose a streaming server — no download or paid subscription is required.',
      },
      {
        q: 'How often is the new movies list updated?',
        a: 'The list is pulled from TMDB and refreshed automatically, so newly released and currently playing films appear here as soon as they are published.',
      },
      {
        q: 'Can I watch new movies on my phone?',
        a: 'Yes. Every movie page is mobile-friendly and the player supports fullscreen playback on Android, iPhone and desktop browsers.',
      },
    ],
    related: ['movies-2024', 'movies-2025', 'movies-out-now', 'best-new-movies'],
  },
  {
    slug: 'movies-2024',
    group: 'new',
    title: 'Movies 2024 — Watch the Best 2024 Movies Online Free | MovieVerse Pro',
    heading: 'Movies 2024 — Full Movies to Watch Online',
    description:
      'Browse the best movies of 2024 and watch them online free in HD. Blockbusters, award winners and fan favourites from 2024 all in one place.',
    intro: [
      '2024 was a huge year for cinema, and this page collects the most popular movies of 2024 in one place. Sort through superhero spectacles, animated family films, horror surprises and prestige dramas, then stream the full movie in HD.',
      'Whether you missed a release in cinemas or want to rewatch a favourite, the 2024 movie library on MovieVerse Pro is free to browse and free to stream.',
    ],
    keywords: ['movies 2024', '2024 movies', 'best movies 2024', 'new 2024 movies', 'watch 2024 movies online', 'movies of 2024', '2024 full movie'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { primary_release_year: '2024', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
    },
    faq: [
      {
        q: 'What are the best movies of 2024?',
        a: 'The grid above ranks 2024 releases by current popularity. Use the ratings on each poster to spot the highest-scored films, then open a movie page to read the full storyline.',
      },
      {
        q: 'Can I watch full 2024 movies for free?',
        a: 'Yes — click any 2024 movie poster and press play. MovieVerse Pro offers free HD streaming with multiple server options.',
      },
      {
        q: 'Are 2024 TV shows available too?',
        a: 'They are. Visit the TV Shows section or the Netflix TV shows page to stream 2024 series and seasons.',
      },
    ],
    related: ['movies-2025', 'best-new-movies', 'new-movies', 'free-movies'],
  },
  {
    slug: 'movies-2025',
    group: 'new',
    title: 'Movies 2025 — New 2025 Movies Streaming Online | MovieVerse Pro',
    heading: 'Movies 2025 — New Releases Streaming in HD',
    description:
      'Watch new 2025 movies online free in HD. Explore the latest 2025 releases, blockbusters and fan-favourite films on MovieVerse Pro.',
    intro: [
      'This is your hub for movies of 2025. From long-awaited sequels to breakout originals, browse the 2025 release slate and jump straight into a full HD stream.',
      'The page is powered by live TMDB data, so as new 2025 films are announced and released they show up here automatically. Ratings, posters and storylines are included for every title.',
    ],
    keywords: ['movies 2025', 'movies of 2025', 'new 2025 movies', '2025 movies', 'watch 2025 movies online', 'new releases 2025'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { primary_release_year: '2025', sort_by: 'popularity.desc', 'vote_count.gte': '10' },
    },
    faq: [
      {
        q: 'What new movies are coming out in 2025?',
        a: 'The grid above shows the most popular 2025 releases tracked by TMDB. It updates automatically as new films become available.',
      },
      {
        q: 'Can I stream 2025 movies in HD?',
        a: 'Yes. Open any movie page and select a streaming server for HD playback on desktop or mobile.',
      },
      {
        q: 'Are 2025 movies free on MovieVerse Pro?',
        a: 'Browsing and streaming are free. No subscription is required to watch a full movie.',
      },
    ],
    related: ['movies-2024', 'upcoming-movies', 'new-movies', 'movies-out-now'],
  },
  {
    slug: 'best-new-movies',
    group: 'new',
    title: 'Best New Movies — Top Rated Recent Films | MovieVerse Pro',
    heading: 'Best New Movies — Top Rated Recent Releases',
    description:
      'The best new movies ranked by rating. Stream top-rated recent films from 2023 onwards in full HD, free on MovieVerse Pro.',
    intro: [
      'Not every new release is worth two hours. This page filters recent cinema to the highest-rated films, so you spend less time scrolling and more time watching.',
      'Every entry has a strong audience score and a real release behind it. Open a poster to read the plot, check the runtime, and stream the full movie online.',
    ],
    keywords: ['best new movies', 'best movies 2024', 'top rated new movies', 'best movies to watch', 'highly rated movies', 'best films 2025'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: {
        'primary_release_date.gte': '2023-01-01',
        'vote_average.gte': '7',
        'vote_count.gte': '500',
        sort_by: 'vote_average.desc',
      },
    },
    faq: [
      {
        q: 'How are the best new movies chosen?',
        a: 'Films released from 2023 onwards are ranked by TMDB audience rating, with a minimum vote count so only widely seen titles qualify.',
      },
      {
        q: 'Are these movies free to watch?',
        a: 'Yes. MovieVerse Pro streams every title on this list for free in HD through its multi-server player.',
      },
      {
        q: 'Where can I find the highest rated movies of all time?',
        a: 'Visit the Top IMDb page for an all-time ranking of the highest-scoring films.',
      },
    ],
    related: ['top-imdb', 'movies-2024', 'movies-2025', 'new-movies'],
  },
  {
    slug: 'movies-out-now',
    group: 'new',
    title: 'Movies Out Now — What to Watch in Cinemas | MovieVerse Pro',
    heading: 'Movies Out Now — Currently Playing Films',
    description:
      'See what movies are out now and streaming right now. Watch currently playing films online free in HD on MovieVerse Pro.',
    intro: [
      'Wondering what is out right now? This page lists films currently playing in cinemas and freshly available to stream, so you always know what the buzz is about.',
      'Tap any title to open its detail page, watch the trailer, and start the full movie in HD. It is the fastest way to answer "what should we watch tonight?"',
    ],
    keywords: ['movies out now', 'movies that are out', 'what movies are out', 'movies playing now', 'currently playing movies', 'watch movies now'],
    source: { kind: 'now_playing' },
    faq: [
      {
        q: 'What movies are out right now?',
        a: 'The grid above is generated from TMDB now-playing data and refreshes automatically, so it reflects the current theatrical lineup.',
      },
      {
        q: 'Can I watch movies that are still in cinemas?',
        a: 'Availability depends on the title. MovieVerse Pro links to streaming servers where available; cinema-only films still show trailers, cast and details.',
      },
      {
        q: 'How do I find showtimes?',
        a: 'MovieVerse Pro focuses on online streaming. Use the movie detail page for release information and the trailer.',
      },
    ],
    related: ['new-movies', 'movies-2025', 'upcoming-movies', 'trending'],
  },
  {
    slug: 'upcoming-movies',
    group: 'new',
    title: 'Upcoming Movies 2025 & 2026 — Release Radar | MovieVerse Pro',
    heading: 'Upcoming Movies — The Release Radar',
    description:
      'Track upcoming movies for 2025 and 2026, including The Odyssey, Avengers: Doomsday and Spider-Man: Brand New Day. Trailers and release details.',
    intro: [
      'The biggest films are often the ones you have to wait for. This release radar collects upcoming movies with confirmed dates, teaser trailers, cast lists and everything we know so far.',
      'Bookmark this page — it updates as new trailers and release dates drop. When a film finally arrives, its detail page will link straight to the stream.',
    ],
    keywords: ['upcoming movies', 'upcoming movies 2025', 'upcoming movies 2026', 'new movie releases', 'movie release dates', 'movies coming soon'],
    source: { kind: 'upcoming' },
    faq: [
      {
        q: 'What are the biggest upcoming movies?',
        a: 'Highly anticipated titles include The Odyssey, Avengers: Doomsday, Spider-Man: Brand New Day and The Hunger Games: The Ballad of Songbirds & Snakes follow-ups. Each has a dedicated spotlight page on MovieVerse Pro.',
      },
      {
        q: 'Where can I watch trailers for upcoming movies?',
        a: 'Open any movie page and the official trailer is embedded at the top, alongside the cast and release information.',
      },
      {
        q: 'Do release dates change?',
        a: 'Yes, studios frequently move dates. This page is generated from live TMDB data, so it reflects the latest published information.',
      },
    ],
    related: ['the-odyssey', 'avengers-doomsday', 'spider-man-brand-new-day', 'movies-2025'],
  },
  {
    slug: 'old-movies',
    group: 'new',
    title: 'Old Movies — Watch Classic Films Online Free | MovieVerse Pro',
    heading: 'Old Movies — Timeless Classics to Stream',
    description:
      'Stream old movies and classic films online free in HD. Rediscover beloved cinema from the 1930s to the 1980s on MovieVerse Pro.',
    intro: [
      'Great cinema does not expire. This collection gathers old movies and beloved classics — the black-and-white dramas, golden-age musicals and genre-defining thrillers that still hold up today.',
      'Every film links to a full detail page with the story, cast and streaming options. Perfect for a nostalgic movie night or for discovering a classic you somehow missed.',
    ],
    keywords: ['old movies', 'classic movies', 'old films', 'classic films online', 'watch old movies free', 'vintage movies', 'retro movies'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { 'primary_release_date.lte': '1989-12-31', sort_by: 'vote_count.desc', 'vote_average.gte': '6' },
    },
    faq: [
      {
        q: 'Where can I watch old movies for free?',
        a: 'MovieVerse Pro has a growing classic film library. Choose a title above and press play to stream it in HD.',
      },
      {
        q: 'Which old movies are must-watches?',
        a: 'Start with the highest vote-count titles in the grid — they are the classics most people have watched and loved.',
      },
      {
        q: 'Are black-and-white movies available?',
        a: 'Yes. The collection includes films from the 1930s onwards, many of them black-and-white classics.',
      },
    ],
    related: ['top-imdb', 'action-movies', 'romance-movies', 'free-movies'],
  },

  /* ───────────────────────────── FREE STREAMING ───────────────────────────── */
  {
    slug: 'free-movies',
    group: 'free',
    title: 'Free Movies 2026/2027 — Where to Watch New Releases Online | MovieVerse Pro',
    heading: 'Free Movies 2026/2027 — Where to Watch New Releases Online',
    description:
      'Watch free movies online in full HD. Stream full-length 2026 and 2027 releases across every genre, then compare official streaming options by country on MovieVerse Pro.',
    intro: [
      'MovieVerse Pro is built around one idea: watching a movie should not require a subscription. This free movies page brings together popular films you can stream right now in HD.',
      'There is no paywall and no download step. Pick a film, choose a server, and the player starts. For more ways to browse, use the genre and language collections linked below.',
    ],
    keywords: ['free movies', 'free movies online', 'watch movies free', 'free movie streaming', 'full movies free', 'free films', 'watch free movies in HD'],
    source: { kind: 'popular', media: 'movie' },
    faq: [
      {
        q: 'Is MovieVerse Pro really free?',
        a: 'Yes. Browsing the catalog and streaming movies is free. The site is supported by advertising.',
      },
      {
        q: 'Do I need to create an account?',
        a: 'No account is needed to watch. Creating one is optional and lets you save favourites, build a watchlist and keep watch history.',
      },
      {
        q: 'Can I download movies for offline viewing?',
        a: 'MovieVerse Pro is a streaming service. Movies play in the browser and are not offered as downloads.',
      },
    ],
    related: ['watch-movies-online-free', 'free-movie-websites', 'movies-for-watch', 'new-movies'],
  },
  {
    slug: 'watch-movies-online-free',
    group: 'free',
    title: 'Watch Movies Online Free — HD Streaming, No Sign-Up | MovieVerse Pro',
    heading: 'Watch Movies Online Free in HD',
    description:
      'Watch movies online free in HD with no sign-up. Stream blockbusters, new releases and classics instantly on MovieVerse Pro.',
    intro: [
      'Sometimes you just want to press play. This page is for exactly that: watching movies online free, without an account, without a credit card and without a long setup.',
      'Every movie opens in a clean HD player with server switching, subtitles where available, and resume support. Start with a popular title below or use search to find something specific.',
    ],
    keywords: ['watch movies online free', 'watch movies online', 'free movie streaming', 'movies online free', 'stream movies free', 'watch full movies online'],
    source: { kind: 'popular', media: 'movie' },
    faq: [
      {
        q: 'How do I watch a movie on MovieVerse Pro?',
        a: 'Click any poster, then press the play button on the movie page. The stream opens in the built-in HD player.',
      },
      {
        q: 'Is registration required to stream?',
        a: 'No. Registration is only needed for extra features like favourites and watch history.',
      },
      {
        q: 'Which devices are supported?',
        a: 'Any modern browser on phone, tablet, laptop or smart TV works. The player supports fullscreen.',
      },
    ],
    related: ['free-movies', 'free-movie-websites', 'movies-for-watch', 'tv-shows'],
  },
  {
    slug: 'free-movie-websites',
    group: 'free',
    title: 'Free Movie Websites — Best Place to Stream Free | MovieVerse Pro',
    heading: 'Free Movie Websites — Where to Stream Free',
    description:
      'Looking for free movie websites? MovieVerse Pro streams full movies in HD with a clean player, no sign-up and a huge TMDB-powered catalog.',
    intro: [
      'Searching for a reliable free movie website usually means wading through broken players and endless pop-ups. MovieVerse Pro takes a different approach: a fast, modern interface and a single HD player.',
      'This page explains what you get here — a large catalog, genre and language browsing, trailers, cast details and multi-server streaming — and links to the most popular free movie collections.',
    ],
    keywords: ['free movie websites', 'free sites movies', 'website for free movies', 'best free movie sites', 'free streaming websites', 'watch movies free online'],
    source: { kind: 'popular', media: 'movie' },
    faq: [
      {
        q: 'What is the best free movie website?',
        a: 'MovieVerse Pro offers free HD streaming, a large catalog and no sign-up requirement, making it a strong choice for watching full movies online.',
      },
      {
        q: 'Are free movie websites legal?',
        a: 'Legality depends on the source and your region. MovieVerse Pro links to third-party streaming servers; always follow the laws that apply where you live.',
      },
      {
        q: 'Do I need a VPN?',
        a: 'Not for browsing. Some third-party streams may be geo-restricted, in which case a VPN can help — use one responsibly.',
      },
    ],
    related: ['free-movies', 'watch-movies-online-free', 'movies-for-watch', 'tv-shows'],
  },
  {
    slug: 'movies-for-watch',
    group: 'free',
    title: 'Movies to Watch — What to Watch Tonight | MovieVerse Pro',
    heading: 'Movies to Watch Tonight',
    description:
      'Stuck on what to watch? Browse hand-picked movies to watch tonight across action, horror, comedy and romance, all streaming free in HD.',
    intro: [
      'Decision fatigue is real. This page is a shortcut: a rolling list of movies worth watching right now, mixing crowd-pleasers with hidden gems.',
      'Skim the posters, check the ratings, and pick something. If nothing lands, jump into a genre collection — horror for a scare, comedy for a laugh, or romance for something softer.',
    ],
    keywords: ['movies for watch', 'movies to watch', 'what to watch tonight', 'good movies to watch', 'movies to stream', 'watch movies tonight'],
    source: { kind: 'trending', media: 'movie', window: 'week' },
    faq: [
      {
        q: 'What should I watch tonight?',
        a: 'Start with the trending list above. A rating of 7 or higher is usually a safe bet for a satisfying movie night.',
      },
      {
        q: 'Can I filter by mood?',
        a: 'Yes. Use the genre collections — horror, comedy, romance, action or animation — to match what you feel like watching.',
      },
      {
        q: 'Are these movies free?',
        a: 'Every title links to MovieVerse Pro streaming, which is free to use in HD.',
      },
    ],
    related: ['trending', 'free-movies', 'horror-movies', 'comedy-movies'],
  },

  /* ───────────────────────────── GENRES ───────────────────────────── */
  {
    slug: 'action-movies',
    group: 'genres',
    title: 'Action Movies — Watch Action Films Online Free | MovieVerse Pro',
    heading: 'Action Movies — Explosive Films to Stream',
    description:
      'Watch action movies online free in HD. Stream superhero blockbusters, martial arts, heists and high-speed thrillers on MovieVerse Pro.',
    intro: [
      'Action cinema is the ultimate popcorn genre. This collection covers superhero showdowns, car chases, martial arts epics, heist thrillers and everything that goes boom.',
      'The list is sorted by popularity, so the biggest action hits rise to the top. Open any film for the trailer, cast and a full HD stream.',
    ],
    keywords: ['action movies', 'actions movies', 'best action movies', 'watch action movies free', 'action films', 'action movie streaming'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '28', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
    },
    faq: [
      {
        q: 'What are the best action movies to watch?',
        a: 'The highest-rated titles in the grid are a great starting point. Popular picks include superhero films, spy thrillers and martial arts classics.',
      },
      {
        q: 'Can I watch action movies for free?',
        a: 'Yes. MovieVerse Pro streams action movies free in HD through its multi-server player.',
      },
      {
        q: 'Are new action movies included?',
        a: 'Yes, the collection updates with current releases and is sorted by popularity.',
      },
    ],
    related: ['new-movies', 'best-new-movies', 'horror-movies', 'animated-movies'],
  },
  {
    slug: 'horror-movies',
    group: 'genres',
    title: 'Horror Movies — Watch Scary Films Online Free | MovieVerse Pro',
    heading: 'Horror Movies — Stream the Scariest Films',
    description:
      'Watch horror movies online free in HD. Stream supernatural scares, slashers, psychological horror and found footage on MovieVerse Pro.',
    intro: [
      'From slow-burn psychological dread to full-on slasher chaos, this horror collection covers every flavour of fear. Turn the lights off, pick a title, and stream it free in HD.',
      'The grid is sorted by popularity, so you get current horror hits alongside modern classics. Each movie page includes the trailer, rating and streaming servers.',
    ],
    keywords: ['horror movies', 'scary movies', 'horror films', 'watch horror movies free', 'best horror movies', 'horror streaming', 'scary films online'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '27', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
    },
    faq: [
      {
        q: 'What are the scariest horror movies to stream?',
        a: 'Browse the top-rated entries in the grid. Supernatural and psychological horror tend to score highest with audiences.',
      },
      {
        q: 'Are horror movies free on MovieVerse Pro?',
        a: 'Yes, the horror collection is free to browse and stream in HD.',
      },
      {
        q: 'Do you have zombie and slasher movies?',
        a: 'Yes. Check the dedicated zombie movies page, or browse this horror collection for slashers and creature features.',
      },
    ],
    related: ['scary-movies', 'zombie-movies', 'action-movies', 'movies-for-watch'],
  },
  {
    slug: 'scary-movies',
    group: 'genres',
    title: 'Scary Movies — Best Scary Films to Watch Free | MovieVerse Pro',
    heading: 'Scary Movies for a Terrifying Night In',
    description:
      'Looking for scary movies? Stream the best scary films online free in HD, from haunted-house horror to jump-scare thrillers on MovieVerse Pro.',
    intro: [
      'Scary movies are best shared — or watched alone with the volume up. This list leans into the most popular fear-fests audiences keep coming back to.',
      'Expect haunted houses, demonic possession, creepy kids and relentless killers. Every title links to a free HD stream and a trailer to set the mood.',
    ],
    keywords: ['scary movies', 'scary films', 'best scary movies', 'scary movies to watch', 'watch scary movies free', 'terrifying movies'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '27', sort_by: 'vote_count.desc', 'vote_average.gte': '6' },
    },
    faq: [
      {
        q: 'What is the scariest movie ever made?',
        a: 'It is subjective, but classics like The Exorcist, The Shining and modern hits such as Hereditary regularly top scary-movie lists.',
      },
      {
        q: 'Are these scary movies suitable for kids?',
        a: 'No. Horror films are generally intended for mature audiences. Check the age rating on each movie page.',
      },
      {
        q: 'Can I stream scary movies for free?',
        a: 'Yes, MovieVerse Pro offers free HD streaming for the titles in this collection.',
      },
    ],
    related: ['horror-movies', 'zombie-movies', 'movies-for-watch', 'action-movies'],
  },
  {
    slug: 'comedy-movies',
    group: 'genres',
    title: 'Comedy Movies — Watch Funny Films Online Free | MovieVerse Pro',
    heading: 'Comedy Movies — Laugh-Out-Loud Films',
    description:
      'Watch comedy movies online free in HD. Stream stand-up-style romps, buddy comedies, sitcoms and feel-good films on MovieVerse Pro.',
    intro: [
      'A good comedy fixes a bad day. This collection brings together the funniest films streaming right now — buddy comedies, workplace chaos, rom-coms and absurdist gems.',
      'Sort through the posters and pick your vibe. Each movie page has the trailer and a free HD player, so you can test the comedy before committing.',
    ],
    keywords: ['comedy movies', 'comedies movies', 'funny movies', 'watch comedy movies free', 'best comedy films', 'comedy streaming'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '35', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
    },
    faq: [
      {
        q: 'What are the funniest comedy movies?',
        a: 'The most popular titles in the grid are a good start. Look for high ratings and recognisable casts for a guaranteed laugh.',
      },
      {
        q: 'Are comedy movies free to watch?',
        a: 'Yes, MovieVerse Pro streams comedy films free in HD.',
      },
      {
        q: 'Do you have romantic comedies?',
        a: 'Yes. The romance collection overlaps heavily with rom-coms, so check both pages.',
      },
    ],
    related: ['funny-movies', 'romance-movies', 'animated-movies', 'movies-for-watch'],
  },
  {
    slug: 'funny-movies',
    group: 'genres',
    title: 'Funny Movies — Best Comedies to Watch Now | MovieVerse Pro',
    heading: 'Funny Movies to Watch Right Now',
    description:
      'Find funny movies to watch tonight. Stream the best comedy films online free in HD, from laugh-out-loud hits to witty feel-good favourites.',
    intro: [
      'Funny movies are the easiest genre to recommend and the hardest to get right. This page focuses on comedies with real staying power — the ones people quote for years.',
      'Whether you want slapstick, satire or a warm-hearted crowd-pleaser, there is something here. Pick a poster and start streaming free in HD.',
    ],
    keywords: ['funny movies', 'funny films', 'best funny movies', 'funny movies to watch', 'watch funny movies free', 'hilarious movies'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '35', sort_by: 'vote_count.desc', 'vote_average.gte': '6.5' },
    },
    faq: [
      {
        q: 'What is a good funny movie for family night?',
        a: 'Animated comedies are usually the safest family pick. Browse the animated movies collection for options that work for all ages.',
      },
      {
        q: 'Are funny movies free on MovieVerse Pro?',
        a: 'Yes, all comedy titles here stream free in HD.',
      },
      {
        q: 'Can I watch comedy TV shows too?',
        a: 'Yes. Visit the TV shows page and filter by comedy.',
      },
    ],
    related: ['comedy-movies', 'animated-movies', 'romance-movies', 'movies-for-watch'],
  },
  {
    slug: 'romance-movies',
    group: 'genres',
    title: 'Romance Movies — Watch Love Films Online Free | MovieVerse Pro',
    heading: 'Romance Movies — Love Stories to Stream',
    description:
      'Watch romance movies online free in HD. Stream romantic dramas, rom-coms and timeless love stories on MovieVerse Pro.',
    intro: [
      'Romance is cinema at its most emotional. This collection gathers romantic dramas, sweeping period love stories and modern rom-coms, all streaming free in HD.',
      'Browse by poster, read the storyline, and pick the love story that fits your mood. Every movie page includes the trailer and a full-length stream.',
    ],
    keywords: ['romance movies', 'romantic movies', 'romance in movies', 'love movies', 'watch romance movies free', 'romantic films', 'rom-coms'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '10749', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
    },
    faq: [
      {
        q: 'What are the best romance movies to watch?',
        a: 'The grid is sorted by popularity. For classics, look for older titles with very high vote counts.',
      },
      {
        q: 'Are romance movies free on MovieVerse Pro?',
        a: 'Yes, every romance title here can be streamed free in HD.',
      },
      {
        q: 'Do you have romantic comedies?',
        a: 'Yes. Many titles here are rom-coms; the comedy page also includes crossovers.',
      },
    ],
    related: ['comedy-movies', 'funny-movies', 'old-movies', 'movies-for-watch'],
  },
  {
    slug: 'animated-movies',
    group: 'genres',
    title: 'Animated Movies — Watch Animation Films Free | MovieVerse Pro',
    heading: 'Animated Movies for Every Age',
    description:
      'Watch animated movies online free in HD. Stream family animation, anime films and adult animation from studios around the world on MovieVerse Pro.',
    intro: [
      'Animation is not just for kids. This collection spans Pixar-style family adventures, hand-drawn classics, anime films and bold adult animation.',
      'The grid is popularity-sorted, so you get both current animated hits and enduring favourites. Every title links to a free HD stream.',
    ],
    keywords: ['animated movies', 'animation movies', 'watch animated movies free', 'best animated films', 'cartoon movies', 'anime movies'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_genres: '16', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
    },
    faq: [
      {
        q: 'What are good animated movies for kids?',
        a: 'Look for family-rated titles with high ratings in the grid. Studio animation from major labels is usually a safe pick.',
      },
      {
        q: 'Do you have anime movies?',
        a: 'Yes. Anime films appear in this collection whenever they are tagged as animation on TMDB.',
      },
      {
        q: 'Are animated movies free to stream?',
        a: 'Yes, streaming is free in HD on MovieVerse Pro.',
      },
    ],
    related: ['comedy-movies', 'funny-movies', 'action-movies', 'movies-for-watch'],
  },
  {
    slug: 'zombie-movies',
    group: 'genres',
    title: 'Zombie Movies — Watch Zombie Films Online Free | MovieVerse Pro',
    heading: 'Zombie Movies — The Undead on Screen',
    description:
      'Watch zombie movies online free in HD. Stream outbreak thrillers, survival horror and undead comedies on MovieVerse Pro.',
    intro: [
      'Zombie movies combine survival tension with social commentary — and sometimes a lot of dark humour. This collection tracks the best undead films on TMDB.',
      'Expect outbreaks, sieges, road trips and the walking dead in every form. Each title opens a full movie page with a trailer and a free HD stream.',
    ],
    keywords: ['movies zombies', 'zombie movies', 'zombie films', 'watch zombie movies free', 'best zombie movies', 'undead movies'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_keywords: '12377', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
    },
    faq: [
      {
        q: 'What are the best zombie movies?',
        a: 'The grid ranks zombie-tagged films by popularity. Classic outbreak films and modern survival horror usually rise to the top.',
      },
      {
        q: 'Are zombie movies free on MovieVerse Pro?',
        a: 'Yes, you can stream them free in HD.',
      },
      {
        q: 'Do you have zombie TV series?',
        a: 'Yes. Browse the TV shows collection — shows such as The Walking Dead appear through TMDB search.',
      },
    ],
    related: ['horror-movies', 'scary-movies', 'action-movies', 'tv-shows'],
  },

  /* ───────────────────────────── INDIAN CINEMA ───────────────────────────── */
  {
    slug: 'tollywood-movies',
    group: 'indian',
    title: 'Tollywood Movies — Watch Telugu Films Online Free | MovieVerse Pro',
    heading: 'Tollywood Movies — Telugu Blockbusters Online',
    description:
      'Watch Tollywood movies online free in HD. Stream the biggest Telugu films, mass action entertainers and family dramas on MovieVerse Pro.',
    intro: [
      'Tollywood is one of the most exciting film industries in the world, and this page brings its biggest Telugu releases together in one place.',
      'From mass action spectacles to emotional family dramas, browse the posters and stream in HD. The collection updates automatically as new Telugu films are released.',
    ],
    keywords: ['tollywood movies', 'telugu movies', 'watch telugu movies free', 'new telugu movies', 'tollywood films', 'telugu cinema online'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_original_language: 'te', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
    },
    faq: [
      {
        q: 'What are the latest Tollywood movies?',
        a: 'The grid shows the most popular Telugu films tracked by TMDB and refreshes automatically.',
      },
      {
        q: 'Can I watch Telugu movies with English subtitles?',
        a: 'Many streams include subtitles. Look for the subtitle option in the player; availability depends on the source.',
      },
      {
        q: 'Are Tollywood movies free to stream?',
        a: 'Yes, MovieVerse Pro offers free HD streaming for the titles listed.',
      },
    ],
    related: ['new-telugu-movies', 'movies-tamil-new', 'movies-hindi-new', 'action-movies'],
  },
  {
    slug: 'movies-hindi-new',
    group: 'indian',
    title: 'New Hindi Movies — Watch Bollywood Films Free | MovieVerse Pro',
    heading: 'New Hindi Movies — Bollywood Releases',
    description:
      'Watch new Hindi movies online free in HD. Stream the latest Bollywood releases, romantic dramas and action entertainers on MovieVerse Pro.',
    intro: [
      'Bollywood keeps delivering spectacle, music and emotion, and this page tracks the newest Hindi films worth watching.',
      'Browse the latest releases by popularity, open a movie page for the story and cast, and stream in HD. New titles are added automatically as they release.',
    ],
    keywords: ['movies hindi new', 'new hindi movies', 'hindi movies', 'bollywood movies', 'watch hindi movies free', 'latest bollywood films'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_original_language: 'hi', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
    },
    faq: [
      {
        q: 'What are the newest Hindi movies?',
        a: 'The page is sorted by current popularity, so the freshest and most talked-about Hindi releases appear first.',
      },
      {
        q: 'Can I stream Hindi movies for free?',
        a: 'Yes, MovieVerse Pro offers free HD streaming for the titles listed.',
      },
      {
        q: 'Do you have South Indian films too?',
        a: 'Yes. See the Tollywood, Tamil and Telugu collections for South Indian cinema.',
      },
    ],
    related: ['tollywood-movies', 'movies-tamil-new', 'new-telugu-movies', 'romance-movies'],
  },
  {
    slug: 'movies-tamil-new',
    group: 'indian',
    title: 'New Tamil Movies — Watch Tamil Films Online Free | MovieVerse Pro',
    heading: 'New Tamil Movies — Kollywood Releases',
    description:
      'Watch new Tamil movies online free in HD. Stream the latest Kollywood action, thriller and drama releases on MovieVerse Pro.',
    intro: [
      'Tamil cinema blends fierce action with strong storytelling, and this collection keeps up with the newest Kollywood releases.',
      'Use the posters to find something that fits your mood, then stream the full movie in HD. The list is generated from live TMDB data and refreshes automatically.',
    ],
    keywords: ['movies tamil new', 'new tamil movies', 'tamil movies', 'kollywood movies', 'watch tamil movies free', 'latest tamil films'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: { with_original_language: 'ta', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
    },
    faq: [
      {
        q: 'What are the latest Tamil movies?',
        a: 'The grid ranks Tamil films by current popularity, so new and trending releases appear near the top.',
      },
      {
        q: 'Are Tamil movies free on MovieVerse Pro?',
        a: 'Yes, streaming is free in HD.',
      },
      {
        q: 'Can I find Tamil TV shows?',
        a: 'TV content is available on the TV shows page. Tamil-specific series appear through search.',
      },
    ],
    related: ['tollywood-movies', 'movies-hindi-new', 'new-telugu-movies', 'action-movies'],
  },
  {
    slug: 'new-telugu-movies',
    group: 'indian',
    title: 'New Telugu Movies — Latest Tollywood Releases | MovieVerse Pro',
    heading: 'New Telugu Movies — Latest Releases',
    description:
      'Watch new Telugu movies online free in HD. Stream the latest Tollywood releases, from mass action to family dramas, on MovieVerse Pro.',
    intro: [
      'New Telugu movies arrive thick and fast, so this page focuses specifically on the newest releases rather than all-time classics.',
      'Sorted by release date, it is the quickest way to see what Tollywood has just put out. Open a title and stream the full movie in HD.',
    ],
    keywords: ['new telugu movies', 'movies full telugu', 'latest telugu movies', 'telugu movie releases', 'watch new telugu movies', 'tollywood new releases'],
    source: {
      kind: 'discover',
      media: 'movie',
      params: {
        with_original_language: 'te',
        sort_by: 'primary_release_date.desc',
        'vote_count.gte': '5',
        'primary_release_date.gte': '2023-01-01',
      },
    },
    faq: [
      {
        q: 'What new Telugu movies are out?',
        a: 'The grid is sorted by release date, so the newest Telugu films appear first. It refreshes automatically.',
      },
      {
        q: 'Can I watch full Telugu movies free?',
        a: 'Yes, open any title and stream it free in HD on MovieVerse Pro.',
      },
      {
        q: 'Where can I find older Telugu classics?',
        a: 'Use the Tollywood collection or search for a specific title to find older films.',
      },
    ],
    related: ['tollywood-movies', 'movies-tamil-new', 'movies-hindi-new', 'new-movies'],
  },

  /* ───────────────────────────── TV & SERIES ───────────────────────────── */
  {
    slug: 'tv-shows',
    group: 'tv',
    title: 'TV Shows — Watch Popular Series Online Free | MovieVerse Pro',
    heading: 'TV Shows & Series — Binge Free in HD',
    description:
      'Watch TV shows online free in HD. Stream popular series, new seasons and full episodes from every genre on MovieVerse Pro.',
    intro: [
      'Sometimes a two-hour movie is not enough. This TV hub collects the most popular series right now, from prestige dramas to genre thrillers and comfort sitcoms.',
      'Pick a show, open its page, and choose a season and episode to start streaming. Episode lists, overviews and ratings are all included.',
    ],
    keywords: ['to watch tv shows', 'tv shows', 'watch tv shows online', 'tv series', 'watch series free', 'popular tv shows', 'tv shows streaming'],
    source: { kind: 'popular', media: 'tv' },
    faq: [
      {
        q: 'Where can I watch TV shows online for free?',
        a: 'MovieVerse Pro streams popular TV series free in HD. Open a show page and select an episode to begin.',
      },
      {
        q: 'Are full seasons available?',
        a: 'Season and episode lists are shown for each series. Availability of individual episodes depends on the streaming source.',
      },
      {
        q: 'Do you have Netflix series?',
        a: 'Yes. The Netflix TV shows page filters the catalog to Netflix-produced series.',
      },
    ],
    related: ['netflix-tv-shows', 'watch-game-of-thrones', 'squid-game-streaming', 'movies-for-watch'],
  },
  {
    slug: 'netflix-tv-shows',
    group: 'tv',
    title: 'Netflix TV Shows — Stream Netflix Series Free | MovieVerse Pro',
    heading: 'Netflix TV Shows — Series Worth Binging',
    description:
      'Browse great Netflix TV shows and stream popular Netflix series online in HD. Find your next binge on MovieVerse Pro.',
    intro: [
      'Netflix has defined modern television, and this page collects its most popular series in one browsable grid. From crime sagas to sci-fi epics and reality guilty pleasures.',
      'Open any show to see seasons, episodes and ratings. If you are looking for a specific Netflix title, the search bar finds it instantly.',
    ],
    keywords: ['great tv shows on netflix', 'netflix tv shows', 'netflix series', 'best netflix shows', 'watch netflix series free', 'netflix originals'],
    source: {
      kind: 'discover',
      media: 'tv',
      params: { with_networks: '213', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
    },
    faq: [
      {
        q: 'What are the best TV shows on Netflix?',
        a: 'The grid ranks Netflix series by popularity. Look for high vote counts and ratings to spot the consensus favourites.',
      },
      {
        q: 'Can I watch Netflix shows free here?',
        a: 'MovieVerse Pro links to third-party streams. A Netflix subscription is the official way to watch, and availability of free streams varies by title.',
      },
      {
        q: 'Do you have Squid Game?',
        a: 'Yes. See the dedicated Squid Game streaming page, including the Italian page for season 2.',
      },
    ],
    related: ['tv-shows', 'squid-game-streaming', 'watch-game-of-thrones', 'movies-for-watch'],
  },
  {
    slug: 'watch-game-of-thrones',
    group: 'tv',
    title: 'Where to Watch Game of Thrones — Free Streaming Guide | MovieVerse Pro',
    heading: 'Where to Watch Game of Thrones',
    description:
      'Want to watch Game of Thrones? Find every season and episode, plus free streaming options, cast details and episode guides on MovieVerse Pro.',
    intro: [
      'Game of Thrones remains one of the most-watched fantasy series ever made. This page brings together all eight seasons so you can start from the beginning or revisit Westeros.',
      'Open the show page to browse seasons, read episode overviews and pick up where you left off. If you are searching for where to watch Game of Thrones free, the streaming servers are linked from each episode.',
    ],
    keywords: ['where watch game of thrones', 'where watch game of thrones free', 'game of thrones streaming', 'watch game of thrones online', 'game of thrones all seasons', 'got free streaming'],
    source: { kind: 'search', media: 'tv', query: 'Game of Thrones' },
    faq: [
      {
        q: 'Where can I watch Game of Thrones for free?',
        a: 'MovieVerse Pro lists Game of Thrones with season and episode streaming options. Availability of free servers can vary, so try more than one source.',
      },
      {
        q: 'How many seasons does Game of Thrones have?',
        a: 'Game of Thrones has eight seasons and 73 episodes in total.',
      },
      {
        q: 'Do I need to watch it in order?',
        a: 'Yes. The series is heavily serialised, so start with season 1 episode 1.',
      },
    ],
    related: ['tv-shows', 'netflix-tv-shows', 'squid-game-streaming', 'movies-for-watch'],
  },
  {
    slug: 'squid-game-streaming',
    group: 'tv',
    title: 'Squid Game Streaming — Watch Every Season Online | MovieVerse Pro',
    heading: 'Squid Game Streaming — All Seasons',
    description:
      'Stream Squid Game online in HD. Watch every season and episode of the global Netflix hit, with cast details and episode guides on MovieVerse Pro.',
    intro: [
      'Squid Game became a worldwide phenomenon for its brutal games and sharp social commentary. This page collects the series so you can stream it from the first episode.',
      'Open the show page to browse seasons and episodes. Whether you are a first-time viewer or rewatching the games, everything is one click away.',
    ],
    keywords: ['squid game streaming', 'watch squid game online', 'squid game all seasons', 'squid game free streaming', 'squid game episodes', 'squid game season 2'],
    source: { kind: 'search', media: 'tv', query: 'Squid Game' },
    faq: [
      {
        q: 'Where can I stream Squid Game?',
        a: 'Squid Game is a Netflix original. MovieVerse Pro lists the series with episode links and streaming options.',
      },
      {
        q: 'How many seasons of Squid Game are there?',
        a: 'The series has multiple seasons, including the highly anticipated second season. Check the show page for the current episode list.',
      },
      {
        q: 'Is Squid Game suitable for children?',
        a: 'No. Squid Game contains graphic violence and mature themes and is intended for adults.',
      },
    ],
    related: ['squid-game-2-streaming-italiano', 'tv-shows', 'netflix-tv-shows', 'watch-game-of-thrones'],
  },
  {
    slug: 'squid-game-2-streaming-italiano',
    group: 'tv',
    title: 'Squid Game 2 Streaming Italiano — Guarda Online | MovieVerse Pro',
    heading: 'Squid Game 2 Streaming Italiano',
    description:
      'Squid Game 2 streaming italiano: guarda la seconda stagione online in HD con episodi, cast e trama. Streaming gratuito su MovieVerse Pro.',
    intro: [
      'Squid Game 2 è tornato e la seconda stagione ha riacceso la febbre per la serie coreana. Qui puoi trovare la stagione completa, gli episodi e tutte le informazioni sulla trama.',
      'Apri la pagina della serie per scegliere la stagione e l\'episodio. Lo streaming è disponibile in HD su desktop e mobile, con sottotitoli dove disponibili. Se cerchi "Squid Game 2 streaming italiano", questa è la pagina di riferimento.',
    ],
    keywords: ['squid game 2 streaming italiano', 'squid game 2 italiano', 'guarda squid game 2', 'squid game stagione 2 streaming', 'squid game 2 episodi', 'squid game streaming ita'],
    source: { kind: 'search', media: 'tv', query: 'Squid Game' },
    faq: [
      {
        q: 'Dove posso guardare Squid Game 2 in italiano?',
        a: 'Squid Game è una serie Netflix. Su MovieVerse Pro trovi la scheda della serie con stagioni ed episodi e le opzioni di streaming disponibili.',
      },
      {
        q: 'Squid Game 2 è disponibile con sottotitoli in italiano?',
        a: 'I sottotitoli dipendono dalla fonte di streaming. Apri il player e controlla il menu dei sottotitoli.',
      },
      {
        q: 'Quanti episodi ha Squid Game 2?',
        a: 'Il numero di episodi è indicato nella pagina della stagione. La lista viene aggiornata automaticamente.',
      },
    ],
    related: ['squid-game-streaming', 'tv-shows', 'netflix-tv-shows', 'watch-game-of-thrones'],
  },

  /* ───────────────────────────── SPOTLIGHTS ───────────────────────────── */
  {
    slug: 'the-odyssey',
    group: 'spotlight',
    title: 'The Odyssey Movie — Trailer, Cast & Streaming | MovieVerse Pro',
    heading: 'The Odyssey — Christopher Nolan\'s Epic',
    description:
      'Everything about The Odyssey movie: trailer, cast, release date and where to watch. Follow Christopher Nolan\'s Homer adaptation on MovieVerse Pro.',
    intro: [
      'Christopher Nolan\'s The Odyssey is one of the most anticipated films in years, bringing Homer\'s epic poem to the big screen with a star-studded cast and IMAX-scale production.',
      'This page tracks the film\'s trailer, cast, release information and streaming availability. As soon as a full stream is available, it will be linked here.',
    ],
    keywords: ['The Odyssey', 'The Odyssey movie', 'The Odyssey 2026', 'Christopher Nolan The Odyssey', 'watch The Odyssey online', 'The Odyssey trailer'],
    source: { kind: 'search', media: 'movie', query: 'The Odyssey', year: 2026 },
    faq: [
      {
        q: 'When does The Odyssey come out?',
        a: 'The film is scheduled for a 2026 release. Check the movie page for the latest confirmed date from TMDB.',
      },
      {
        q: 'Who directs The Odyssey?',
        a: 'Christopher Nolan directs the adaptation of Homer\'s epic poem.',
      },
      {
        q: 'Can I watch The Odyssey online?',
        a: 'Once the film is released and a stream is available, it will be linked on this page and the movie detail page.',
      },
    ],
    related: ['upcoming-movies', 'avengers-doomsday', 'spider-man-brand-new-day', 'movies-2025'],
  },
  {
    slug: 'heart-of-the-beast',
    group: 'spotlight',
    title: 'Heart of the Beast — Movie Info & Streaming | MovieVerse Pro',
    heading: 'Heart of the Beast',
    description:
      'Heart of the Beast movie details: trailer, cast, story and where to watch online. Follow the film and stream it in HD on MovieVerse Pro.',
    intro: [
      'Heart of the Beast is a survival thriller that pits its characters against the wilderness and their own limits. This spotlight page gathers the trailer, cast and streaming details in one place.',
      'Use the results below to open the movie page, read the full storyline and check viewing options. The page updates automatically as new information is published.',
    ],
    keywords: ['Heart of the Beast', 'Heart of the Beast movie', 'watch Heart of the Beast online', 'Heart of the Beast trailer', 'Heart of the Beast streaming'],
    source: { kind: 'search', media: 'movie', query: 'Heart of the Beast' },
    faq: [
      {
        q: 'What is Heart of the Beast about?',
        a: 'It is a survival thriller set in the wilderness. Open the movie page for the full synopsis and cast.',
      },
      {
        q: 'Where can I watch Heart of the Beast?',
        a: 'Streaming availability depends on the release window. Check the movie detail page for current options.',
      },
      {
        q: 'Is Heart of the Beast based on a true story?',
        a: 'Check the movie page for production notes and story details as they are published.',
      },
    ],
    related: ['upcoming-movies', 'action-movies', 'the-odyssey', 'movies-out-now'],
  },
  {
    slug: 'spider-man-brand-new-day',
    group: 'spotlight',
    title: 'Spider-Man: Brand New Day — Trailer & Streaming | MovieVerse Pro',
    heading: 'Spider-Man: Brand New Day',
    description:
      'Spider-Man: Brand New Day movie info — trailer, cast, release date and streaming. Follow the next Spider-Man chapter on MovieVerse Pro.',
    intro: [
      'Spider-Man: Brand New Day marks the next chapter for Peter Parker in the Marvel Cinematic Universe. This page tracks the trailer, cast rumours, release date and streaming news.',
      'Open the movie results to see the official details as they are published. When the film is available to stream, the HD player will be linked here.',
    ],
    keywords: ['Spider-Man Brand New Day', 'Spider Man Brand New Day', 'Spider-Man Brand New Day trailer', 'Spider-Man Brand New Day streaming', 'Spider-Man 4', 'watch Spider-Man Brand New Day'],
    source: { kind: 'search', media: 'movie', query: 'Spider-Man Brand New Day' },
    faq: [
      {
        q: 'When is Spider-Man: Brand New Day released?',
        a: 'The film is part of Marvel\'s upcoming slate. Check the movie page for the latest release date.',
      },
      {
        q: 'Who stars in Spider-Man: Brand New Day?',
        a: 'Tom Holland is expected to return as Peter Parker. Full cast details are on the movie page.',
      },
      {
        q: 'Can I watch Spider-Man: Brand New Day online?',
        a: 'It will be available to stream after its theatrical release. This page will link to the stream when available.',
      },
    ],
    related: ['upcoming-movies', 'avengers-doomsday', 'the-odyssey', 'action-movies'],
  },
  {
    slug: 'resident-evil',
    group: 'spotlight',
    title: 'Resident Evil Movies — Watch Online Free in HD | MovieVerse Pro',
    heading: 'Resident Evil — Movies & Streaming',
    description:
      'Watch Resident Evil movies online free in HD. Stream the action-horror franchise, from the original to the latest reboot, on MovieVerse Pro.',
    intro: [
      'Resident Evil turned a survival-horror game into a long-running film franchise full of biohazards, zombies and over-the-top action. This page collects the films in one place.',
      'Pick an entry from the results and stream it free in HD. For more undead action, the zombie movies collection is a natural next stop.',
    ],
    keywords: ['Resident Evil', 'Resident Evil movie', 'watch Resident Evil online', 'Resident Evil streaming', 'Resident Evil films', 'Resident Evil free movie'],
    source: { kind: 'search', media: 'movie', query: 'Resident Evil' },
    faq: [
      {
        q: 'How many Resident Evil movies are there?',
        a: 'The franchise includes multiple live-action films plus animated entries. The results above list the titles available on TMDB.',
      },
      {
        q: 'Can I watch Resident Evil free?',
        a: 'Yes, open a movie page and stream it free in HD on MovieVerse Pro.',
      },
      {
        q: 'Are the Resident Evil movies based on the games?',
        a: 'Yes. The films are loosely based on the Capcom survival-horror game series.',
      },
    ],
    related: ['zombie-movies', 'horror-movies', 'action-movies', 'scary-movies'],
  },
  {
    slug: 'home-alone',
    group: 'spotlight',
    title: 'Home Alone — Watch the Christmas Classic Online | MovieVerse Pro',
    heading: 'Home Alone — The Holiday Classic',
    description:
      'Watch Home Alone online free in HD. Stream the beloved Christmas comedy and its sequels, with trailer, cast and story details on MovieVerse Pro.',
    intro: [
      'Home Alone is a holiday institution. Kevin McCallister, two bumbling burglars and a house full of improvised traps have kept families laughing for decades.',
      'This page gathers the Home Alone films so you can stream the original or revisit the sequels. Perfect for a Christmas movie night.',
    ],
    keywords: ['Home Alone', 'Home Alone movie', 'watch Home Alone online', 'Home Alone streaming', 'Home Alone free', 'Home Alone Christmas movie'],
    source: { kind: 'search', media: 'movie', query: 'Home Alone' },
    faq: [
      {
        q: 'Where can I watch Home Alone for free?',
        a: 'Open the Home Alone movie page and choose a streaming server. Playback is free in HD on MovieVerse Pro.',
      },
      {
        q: 'How many Home Alone movies are there?',
        a: 'There are several films in the series, including the original, Lost in New York and later reboots. The results above list what is available.',
      },
      {
        q: 'Is Home Alone a Christmas movie?',
        a: 'Yes. It is set during the Christmas season and is a holiday favourite.',
      },
    ],
    related: ['comedy-movies', 'funny-movies', 'old-movies', 'movies-for-watch'],
  },
  {
    slug: 'hunger-games-ballad-of-songbirds-and-snakes',
    group: 'spotlight',
    title: 'The Hunger Games: The Ballad of Songbirds & Snakes | MovieVerse Pro',
    heading: 'The Hunger Games: The Ballad of Songbirds & Snakes',
    description:
      'Watch The Hunger Games: The Ballad of Songbirds & Snakes online in HD. Trailer, cast, story and streaming options on MovieVerse Pro.',
    intro: [
      'The Ballad of Songbirds & Snakes takes the Hunger Games saga back to its beginnings, following a young Coriolanus Snow and the tenth Hunger Games.',
      'This spotlight page links to the film\'s trailer, cast and full streaming options. It is the best starting point if you are searching for the prequel by its full title.',
    ],
    keywords: ['The Hunger Games The Ballad of Songbirds & Snakes', 'Hunger Games Ballad of Songbirds and Snakes', 'watch Ballad of Songbirds and Snakes online', 'Hunger Games prequel', 'Ballad of Songbirds and Snakes streaming'],
    source: { kind: 'search', media: 'movie', query: 'The Hunger Games: The Ballad of Songbirds & Snakes' },
    faq: [
      {
        q: 'Is The Ballad of Songbirds & Snakes a prequel?',
        a: 'Yes. It is a prequel to The Hunger Games, set decades before Katniss Everdeen\'s story.',
      },
      {
        q: 'Can I watch it without seeing the other films?',
        a: 'Yes. Because it is a prequel, it works as a standalone entry, though fans will recognise the origins of familiar characters.',
      },
      {
        q: 'Where can I stream the movie?',
        a: 'Open the movie page from the results above to see current streaming options on MovieVerse Pro.',
      },
    ],
    related: ['action-movies', 'new-movies', 'best-new-movies', 'upcoming-movies'],
  },
  {
    slug: 'mutiny',
    group: 'spotlight',
    title: 'Mutiny — Movie Info, Trailer & Streaming | MovieVerse Pro',
    heading: 'Mutiny',
    description:
      'Mutiny movie details: trailer, cast, story and where to watch. Stream Mutiny and similar action thrillers online in HD on MovieVerse Pro.',
    intro: [
      'Mutiny is an action thriller built around betrayal and survival. This page gathers the film\'s results, trailer and streaming details in one place.',
      'Use the posters below to open the movie page and check availability. If you enjoy tense, high-stakes thrillers, the action collection is a good follow-up.',
    ],
    keywords: ['Mutiny', 'Mutiny movie', 'watch Mutiny online', 'Mutiny streaming', 'Mutiny trailer', 'Mutiny film'],
    source: { kind: 'search', media: 'movie', query: 'Mutiny' },
    faq: [
      {
        q: 'What is the movie Mutiny about?',
        a: 'Mutiny is an action thriller centred on betrayal and survival. Open the movie page for the full synopsis and cast.',
      },
      {
        q: 'Where can I watch Mutiny?',
        a: 'Check the movie page for current streaming options. MovieVerse Pro streams available titles free in HD.',
      },
      {
        q: 'Are there multiple movies called Mutiny?',
        a: 'Yes, several films share the title. The results above show the matches returned by TMDB so you can pick the right one.',
      },
    ],
    related: ['obsession', 'action-movies', 'movies-out-now', 'new-movies'],
  },
  {
    slug: 'obsession',
    group: 'spotlight',
    title: 'Obsession — Movie Info, Trailer & Streaming | MovieVerse Pro',
    heading: 'Obsession',
    description:
      'Obsession movie details: trailer, cast, story and streaming. Watch Obsession and similar thrillers online free in HD on MovieVerse Pro.',
    intro: [
      'Obsession is a psychological thriller about desire, control and the dangerous places they lead. This page collects the film\'s details so you can find the right version quickly.',
      'Open a result to read the synopsis and check streaming options. If you want more tension after the credits, browse the horror and thriller collections.',
    ],
    keywords: ['Obsession', 'Obsession movie', 'watch Obsession online', 'Obsession streaming', 'Obsession trailer', 'Obsession film'],
    source: { kind: 'search', media: 'movie', query: 'Obsession' },
    faq: [
      {
        q: 'What is the movie Obsession about?',
        a: 'Obsession is a psychological thriller. Open the movie page for the full plot and cast.',
      },
      {
        q: 'Where can I watch Obsession online?',
        a: 'Use the results above to open the movie page and check current streaming options.',
      },
      {
        q: 'Are there multiple films called Obsession?',
        a: 'Yes. Several films and remakes use the title, so compare the release years in the results before choosing.',
      },
    ],
    related: ['mutiny', 'horror-movies', 'scary-movies', 'movies-for-watch'],
  },
  {
    slug: 'avengers-doomsday',
    group: 'spotlight',
    title: 'Avengers: Doomsday — Trailer, Cast & Streaming | MovieVerse Pro',
    heading: 'Avengers: Doomsday',
    description:
      'Avengers: Doomsday movie info — trailer, cast, release date and streaming. Follow the next Avengers chapter with Doctor Doom on MovieVerse Pro.',
    intro: [
      'Avengers: Doomsday brings Doctor Doom into the spotlight and reunites Earth\'s Mightiest Heroes for one of the biggest MCU events yet. This page tracks the trailer, cast and release details.',
      'Open the movie results to see official information as it is published. Once the film is available to stream, the HD player will be linked here.',
    ],
    keywords: ['Avengers Doomsday', 'Avengers: Doomsday', 'Avengers Doomsday trailer', 'Avengers Doomsday streaming', 'Avengers 5', 'watch Avengers Doomsday online'],
    source: { kind: 'search', media: 'movie', query: 'Avengers: Doomsday' },
    faq: [
      {
        q: 'When is Avengers: Doomsday coming out?',
        a: 'The film is part of Marvel Studios\' upcoming slate. Check the movie page for the latest release date.',
      },
      {
        q: 'Who is the villain in Avengers: Doomsday?',
        a: 'Doctor Doom is the central antagonist, with Robert Downey Jr. attached to the role.',
      },
      {
        q: 'Can I watch Avengers: Doomsday online?',
        a: 'Streaming will be available after the theatrical release. This page will link to it when ready.',
      },
    ],
    related: ['upcoming-movies', 'spider-man-brand-new-day', 'the-odyssey', 'action-movies'],
  },
  {
    slug: 'toy-story-5',
    group: 'spotlight',
    title: 'Toy Story 5 — Expected Release Date, Cast & Where to Watch | MovieVerse Pro',
    heading: 'Toy Story 5 — Expected Release Date, Cast & Where to Watch',
    description:
      'Everything about Toy Story 5: expected release date, cast, trailer and where to watch in the USA, UK, India and Bangladesh. Follow Woody, Buzz and the gang on MovieVerse Pro.',
    intro: [
      'Toy Story 5 brings Woody, Buzz Lightyear and the rest of the gang back for another adventure. This page tracks the expected release date, confirmed cast, trailers and streaming plans as they are announced.',
      'Release dates and provider information can change. We label unconfirmed dates as "Expected Release Date" and update this page automatically when TMDB receives new data.',
    ],
    keywords: ['Toy Story 5', 'Toy Story 5 release date', 'Toy Story 5 cast', 'Toy Story 5 trailer', 'Toy Story 5 where to watch'],
    source: { kind: 'search', media: 'movie', query: 'Toy Story 5' },
    faq: [
      {
        q: 'When is Toy Story 5 coming out?',
        a: 'Toy Story 5 is expected in 2026. Any unconfirmed date on this page is labelled as an expected release date until the studio confirms it.',
      },
      {
        q: 'Who is in the Toy Story 5 cast?',
        a: 'The returning voice cast and any new additions are listed on the movie page as soon as TMDB publishes them.',
      },
      {
        q: 'Where can I watch Toy Story 5?',
        a: 'Theatrical release comes first. Streaming availability is usually announced closer to the digital release; check the country tabs on the movie page.',
      },
    ],
    related: ['upcoming-movies', 'upcoming-2027', 'animated-movies', 'the-odyssey'],
  },
  {
    slug: 'dhurandhar-the-revenge',
    group: 'spotlight',
    title: 'Dhurandhar: The Revenge — OTT Release Date, Cast & Where to Watch | MovieVerse Pro',
    heading: 'Dhurandhar: The Revenge — OTT Release Date, Cast & Where to Watch',
    description:
      'Track Dhurandhar: The Revenge OTT release date, cast, box office updates and where to watch in India, the USA, UK and Bangladesh on MovieVerse Pro.',
    intro: [
      'Dhurandhar: The Revenge continues one of Indian cinema\'s most talked-about action stories. This page follows the OTT release date, Hindi and regional versions, cast and streaming partner announcements.',
      'Indian streaming dates often move, so we mark unconfirmed information clearly. Bookmark this page for the latest OTT update and where-to-watch links.',
    ],
    keywords: ['Dhurandhar The Revenge', 'Dhurandhar The Revenge OTT release date', 'Dhurandhar The Revenge cast', 'Dhurandhar The Revenge where to watch', 'Dhurandhar box office'],
    source: { kind: 'search', media: 'movie', query: 'Dhurandhar' },
    faq: [
      {
        q: 'When will Dhurandhar: The Revenge release on OTT?',
        a: 'The OTT date is announced after the theatrical window. This page updates with the official streaming date as soon as it is confirmed.',
      },
      {
        q: 'Where can I watch Dhurandhar: The Revenge in India?',
        a: 'Check the India where-to-watch tab for the current official streaming partner. Availability can change by language version.',
      },
      {
        q: 'Is Dhurandhar: The Revenge available in Hindi?',
        a: 'The film is an Indian release with Hindi as a primary language. Dubbed versions are listed when the platform confirms them.',
      },
    ],
    related: ['movies-hindi-new', 'upcoming-movies', 'action-movies', 'jailer-2'],
  },
  {
    slug: 'ramayana-part-1',
    group: 'spotlight',
    title: 'Ramayana: Part 1 — Expected Release Date, Cast & Where to Watch | MovieVerse Pro',
    heading: 'Ramayana: Part 1 — Expected Release Date, Cast & Where to Watch',
    description:
      'Ramayana: Part 1 release date, cast, trailer and where to watch in India, the USA, UK and Bangladesh. Follow the epic adaptation on MovieVerse Pro.',
    intro: [
      'Ramayana: Part 1 is one of the biggest Indian productions in development, bringing the epic to the big screen across multiple parts. This page tracks the expected release date, cast and official streaming plans.',
      'As with every large production, dates can shift. We label unconfirmed information as an expected release date and update the page when the studio confirms details.',
    ],
    keywords: ['Ramayana Part 1', 'Ramayana Part 1 release date', 'Ramayana Part 1 cast', 'Ramayana movie where to watch', 'Ramayana Part 1 OTT'],
    source: { kind: 'search', media: 'movie', query: 'Ramayana' },
    faq: [
      {
        q: 'When is Ramayana: Part 1 released?',
        a: 'The release date is listed on this page. If the studio has not confirmed it, the date is shown as an expected release date.',
      },
      {
        q: 'Who is in the Ramayana: Part 1 cast?',
        a: 'The announced cast is listed on the movie page and updated automatically when TMDB adds new credits.',
      },
      {
        q: 'Where can I watch Ramayana: Part 1?',
        a: 'The film releases in cinemas first. OTT availability is announced later; check the India where-to-watch tab for updates.',
      },
    ],
    related: ['movies-hindi-new', 'upcoming-movies', 'tollywood-movies', 'dhurandhar-the-revenge'],
  },
  {
    slug: 'jailer-2',
    group: 'spotlight',
    title: 'Jailer 2 — OTT Release Date, Cast & Where to Watch | MovieVerse Pro',
    heading: 'Jailer 2 — OTT Release Date, Cast & Where to Watch',
    description:
      'Jailer 2 OTT release date, cast, trailer and where to watch in India, the USA, UK and Bangladesh. Follow the Tamil sequel on MovieVerse Pro.',
    intro: [
      'Jailer 2 continues the Tamil action franchise with a returning star cast and a new streaming window. This page tracks the OTT release date, Hindi-dubbed version and where to watch by country.',
      'South Indian films often arrive on different platforms by language. Use the India tab for the official Tamil and Hindi streaming options.',
    ],
    keywords: ['Jailer 2', 'Jailer 2 OTT release date', 'Jailer 2 cast', 'Jailer 2 where to watch', 'Jailer 2 Hindi dubbed'],
    source: { kind: 'search', media: 'movie', query: 'Jailer' },
    faq: [
      {
        q: 'When is Jailer 2 OTT release?',
        a: 'The OTT date is confirmed after the theatrical run. This page updates as soon as the official platform announces it.',
      },
      {
        q: 'Where can I watch Jailer 2 in Tamil?',
        a: 'Check the India where-to-watch tab for the official Tamil streaming option. Hindi-dubbed availability is listed separately when confirmed.',
      },
      {
        q: 'Who stars in Jailer 2?',
        a: 'The cast list is available on the movie page and updates automatically from TMDB.',
      },
    ],
    related: ['movies-tamil-new', 'action-movies', 'upcoming-movies', 'ramayana-part-1'],
  },
  {
    slug: 'khalnayok',
    group: 'spotlight',
    title: 'Khalnayok — Cast, Release Date & Where to Watch | MovieVerse Pro',
    heading: 'Khalnayok — Cast, Release Date & Where to Watch',
    description:
      'Khalnayok cast, release date, trailer and where to watch in India and worldwide. Track the latest updates on MovieVerse Pro.',
    intro: [
      'Khalnayok is generating strong search interest across India and the diaspora. This page collects the confirmed cast, release window and streaming updates in one place.',
      'Use the country tabs on the movie page to compare where the film is available legally in India, the USA, UK and Bangladesh.',
    ],
    keywords: ['Khalnayok', 'Khalnayok cast', 'Khalnayok release date', 'Khalnayok where to watch', 'Khalnayok OTT'],
    source: { kind: 'search', media: 'movie', query: 'Khalnayok' },
    faq: [
      {
        q: 'When is Khalnayok released?',
        a: 'The confirmed or expected release date is shown on this page and updates automatically when new information is available.',
      },
      {
        q: 'Where can I watch Khalnayok online?',
        a: 'Streaming availability is listed by country on the movie page once an official platform is announced.',
      },
      {
        q: 'Who is in the Khalnayok cast?',
        a: 'The cast list is pulled from TMDB and shown on the movie page.',
      },
    ],
    related: ['movies-hindi-new', 'action-movies', 'upcoming-movies', 'dhurandhar-the-revenge'],
  },
];

/** Lookup by slug. */
const COLLECTION_MAP = new Map(COLLECTIONS.map((collection) => [collection.slug, collection]));

export function getCollectionBySlug(slug: string): SeoCollection | undefined {
  return COLLECTION_MAP.get(slug);
}

export function getCollectionsByGroup(group: CollectionGroup): SeoCollection[] {
  return COLLECTIONS.filter((collection) => collection.group === group);
}

/**
 * Related collections for internal linking. Falls back to other entries in the
 * same group so every page has crawlable outbound links.
 */
export function getRelatedCollections(collection: SeoCollection, limit = 4): SeoCollection[] {
  const explicit = (collection.related ?? [])
    .map((slug) => COLLECTION_MAP.get(slug))
    .filter((item): item is SeoCollection => Boolean(item));

  if (explicit.length >= limit) return explicit.slice(0, limit);

  const seen = new Set([collection.slug, ...explicit.map((item) => item.slug)]);
  const fallback = COLLECTIONS.filter(
    (item) => item.group === collection.group && !seen.has(item.slug)
  );

  return [...explicit, ...fallback].slice(0, limit);
}

/** Short labels used in navigation, the footer and "popular searches" chips. */
export const POPULAR_SEARCHES: Array<{ label: string; href: string }> = [
  { label: 'New Movies', href: '/collections/new-movies' },
  { label: 'Movies 2024', href: '/collections/movies-2024' },
  { label: 'Movies 2025', href: '/collections/movies-2025' },
  { label: 'Free Movies', href: '/collections/free-movies' },
  { label: 'Watch Movies Online Free', href: '/collections/watch-movies-online-free' },
  { label: 'Best New Movies', href: '/collections/best-new-movies' },
  { label: 'Movies Out Now', href: '/collections/movies-out-now' },
  { label: 'Horror Movies', href: '/collections/horror-movies' },
  { label: 'Scary Movies', href: '/collections/scary-movies' },
  { label: 'Comedy Movies', href: '/collections/comedy-movies' },
  { label: 'Romance Movies', href: '/collections/romance-movies' },
  { label: 'Action Movies', href: '/collections/action-movies' },
  { label: 'Animated Movies', href: '/collections/animated-movies' },
  { label: 'Zombie Movies', href: '/collections/zombie-movies' },
  { label: 'Old Movies', href: '/collections/old-movies' },
  { label: 'Tollywood Movies', href: '/collections/tollywood-movies' },
  { label: 'New Hindi Movies', href: '/collections/movies-hindi-new' },
  { label: 'New Tamil Movies', href: '/collections/movies-tamil-new' },
  { label: 'New Telugu Movies', href: '/collections/new-telugu-movies' },
  { label: 'TV Shows', href: '/collections/tv-shows' },
  { label: 'Netflix TV Shows', href: '/collections/netflix-tv-shows' },
  { label: 'Game of Thrones', href: '/collections/watch-game-of-thrones' },
  { label: 'Squid Game', href: '/collections/squid-game-streaming' },
  { label: 'Squid Game 2 Italiano', href: '/collections/squid-game-2-streaming-italiano' },
  { label: 'The Odyssey', href: '/collections/the-odyssey' },
  { label: 'Heart of the Beast', href: '/collections/heart-of-the-beast' },
  { label: 'Spider-Man: Brand New Day', href: '/collections/spider-man-brand-new-day' },
  { label: 'Resident Evil', href: '/collections/resident-evil' },
  { label: 'Home Alone', href: '/collections/home-alone' },
  { label: 'The Ballad of Songbirds & Snakes', href: '/collections/hunger-games-ballad-of-songbirds-and-snakes' },
  { label: 'Mutiny', href: '/collections/mutiny' },
  { label: 'Obsession', href: '/collections/obsession' },
  { label: 'Avengers: Doomsday', href: '/collections/avengers-doomsday' },
  { label: 'Toy Story 5', href: '/collections/toy-story-5' },
  { label: 'Dhurandhar: The Revenge', href: '/collections/dhurandhar-the-revenge' },
  { label: 'Ramayana: Part 1', href: '/collections/ramayana-part-1' },
  { label: 'Jailer 2', href: '/collections/jailer-2' },
  { label: 'Khalnayok', href: '/collections/khalnayok' },
];

/** A smaller, curated subset for the always-visible footer. */
export const FOOTER_SEARCHES: Array<{ label: string; href: string }> = [
  'new-movies',
  'movies-2024',
  'movies-2025',
  'free-movies',
  'horror-movies',
  'comedy-movies',
  'action-movies',
  'romance-movies',
  'tollywood-movies',
  'tv-shows',
  'watch-game-of-thrones',
  'squid-game-streaming',
  'avengers-doomsday',
  'the-odyssey',
  'spider-man-brand-new-day',
  'home-alone',
].map((slug) => {
  const collection = COLLECTION_MAP.get(slug)!;
  return { label: collection.heading, href: `/collections/${collection.slug}` };
});

/**
 * Exact phrases people type into Google, mapped to the page that answers them.
 *
 * These are rendered as visible internal links on the home page, the
 * collections hub and every collection page. The anchor text is the literal
 * query, which is the strongest on-page relevance signal we control — it tells
 * Google "this URL is the page for this phrase" without keyword stuffing
 * hidden text.
 */
export interface SearchTermLink {
  /** The literal query, used as anchor text. */
  phrase: string;
  href: string;
  /** Collection slug the phrase points at. */
  slug: string;
}

export const SEARCH_TERM_GROUPS: Array<{ label: string; terms: SearchTermLink[] }> = [
  {
    label: 'New & upcoming movies',
    terms: [
      { phrase: 'new movies', href: '/collections/new-movies', slug: 'new-movies' },
      { phrase: 'movies 2024 full movie', href: '/collections/movies-2024', slug: 'movies-2024' },
      { phrase: 'new 2024 movies', href: '/collections/movies-2024', slug: 'movies-2024' },
      { phrase: 'new movies 2024', href: '/collections/movies-2024', slug: 'movies-2024' },
      { phrase: 'movies 2024', href: '/collections/movies-2024', slug: 'movies-2024' },
      { phrase: 'best new movies', href: '/collections/best-new-movies', slug: 'best-new-movies' },
      { phrase: 'movies out now', href: '/collections/movies-out-now', slug: 'movies-out-now' },
      { phrase: 'movies that are out', href: '/collections/movies-out-now', slug: 'movies-out-now' },
      { phrase: 'movies in 2025', href: '/collections/movies-2025', slug: 'movies-2025' },
      { phrase: 'movies of 2025', href: '/collections/movies-2025', slug: 'movies-2025' },
      { phrase: 'movies 2025', href: '/collections/movies-2025', slug: 'movies-2025' },
      { phrase: 'upcoming movies 2026', href: '/collections/upcoming-movies', slug: 'upcoming-movies' },
    ],
  },
  {
    label: 'Free movie streaming',
    terms: [
      { phrase: 'free movies', href: '/collections/free-movies', slug: 'free-movies' },
      { phrase: 'movies for watch', href: '/collections/movies-for-watch', slug: 'movies-for-watch' },
      { phrase: 'website for free movies', href: '/collections/free-movie-websites', slug: 'free-movie-websites' },
      { phrase: 'free sites movies', href: '/collections/free-movie-websites', slug: 'free-movie-websites' },
      { phrase: 'watch movies online free', href: '/collections/watch-movies-online-free', slug: 'watch-movies-online-free' },
      { phrase: 'free movie websites', href: '/collections/free-movie-websites', slug: 'free-movie-websites' },
      { phrase: 'movies to watch tonight', href: '/collections/movies-for-watch', slug: 'movies-for-watch' },
    ],
  },
  {
    label: 'Movies by genre',
    terms: [
      { phrase: 'horror movies', href: '/collections/horror-movies', slug: 'horror-movies' },
      { phrase: 'scary movies', href: '/collections/scary-movies', slug: 'scary-movies' },
      { phrase: 'comedies movies', href: '/collections/comedy-movies', slug: 'comedy-movies' },
      { phrase: 'funny movies', href: '/collections/funny-movies', slug: 'funny-movies' },
      { phrase: 'romance in movies', href: '/collections/romance-movies', slug: 'romance-movies' },
      { phrase: 'actions movies', href: '/collections/action-movies', slug: 'action-movies' },
      { phrase: 'animated movies', href: '/collections/animated-movies', slug: 'animated-movies' },
      { phrase: 'movies zombies', href: '/collections/zombie-movies', slug: 'zombie-movies' },
      { phrase: 'old movies', href: '/collections/old-movies', slug: 'old-movies' },
    ],
  },
  {
    label: 'Tollywood, Hindi, Tamil & Telugu cinema',
    terms: [
      { phrase: 'tollywood movies', href: '/collections/tollywood-movies', slug: 'tollywood-movies' },
      { phrase: 'movies hindi new', href: '/collections/movies-hindi-new', slug: 'movies-hindi-new' },
      { phrase: 'movies tamil new', href: '/collections/movies-tamil-new', slug: 'movies-tamil-new' },
      { phrase: 'new telugu movies', href: '/collections/new-telugu-movies', slug: 'new-telugu-movies' },
      { phrase: 'movies full telugu', href: '/collections/tollywood-movies', slug: 'tollywood-movies' },
    ],
  },
  {
    label: 'TV shows & streaming',
    terms: [
      { phrase: 'to watch tv shows', href: '/collections/tv-shows', slug: 'tv-shows' },
      { phrase: 'great tv shows on netflix', href: '/collections/netflix-tv-shows', slug: 'netflix-tv-shows' },
      { phrase: 'netflix series', href: '/collections/netflix-tv-shows', slug: 'netflix-tv-shows' },
      { phrase: 'where watch game of thrones', href: '/collections/watch-game-of-thrones', slug: 'watch-game-of-thrones' },
      { phrase: 'where watch game of thrones free', href: '/collections/watch-game-of-thrones', slug: 'watch-game-of-thrones' },
      { phrase: 'squid game streaming', href: '/collections/squid-game-streaming', slug: 'squid-game-streaming' },
      { phrase: 'squid game 2 streaming italiano', href: '/collections/squid-game-2-streaming-italiano', slug: 'squid-game-2-streaming-italiano' },
    ],
  },
  {
    label: 'Spotlight movies',
    terms: [
      { phrase: 'The Odyssey', href: '/collections/the-odyssey', slug: 'the-odyssey' },
      { phrase: 'Heart of the Beast', href: '/collections/heart-of-the-beast', slug: 'heart-of-the-beast' },
      { phrase: 'Spider-Man: Brand New Day', href: '/collections/spider-man-brand-new-day', slug: 'spider-man-brand-new-day' },
      { phrase: 'Resident Evil', href: '/collections/resident-evil', slug: 'resident-evil' },
      { phrase: 'Home Alone', href: '/collections/home-alone', slug: 'home-alone' },
      {
        phrase: 'The Hunger Games: The Ballad of Songbirds & Snakes',
        href: '/collections/hunger-games-ballad-of-songbirds-and-snakes',
        slug: 'hunger-games-ballad-of-songbirds-and-snakes',
      },
      { phrase: 'Mutiny', href: '/collections/mutiny', slug: 'mutiny' },
      { phrase: 'Obsession', href: '/collections/obsession', slug: 'obsession' },
      { phrase: 'Avengers: Doomsday', href: '/collections/avengers-doomsday', slug: 'avengers-doomsday' },
      { phrase: 'Toy Story 5', href: '/collections/toy-story-5', slug: 'toy-story-5' },
      { phrase: 'Dhurandhar: The Revenge', href: '/collections/dhurandhar-the-revenge', slug: 'dhurandhar-the-revenge' },
      { phrase: 'Ramayana: Part 1', href: '/collections/ramayana-part-1', slug: 'ramayana-part-1' },
      { phrase: 'Jailer 2', href: '/collections/jailer-2', slug: 'jailer-2' },
      { phrase: 'Khalnayok', href: '/collections/khalnayok', slug: 'khalnayok' },
    ],
  },
];

/** Flat list of every exact search phrase, in display order. */
export const SEARCH_TERMS: SearchTermLink[] = SEARCH_TERM_GROUPS.flatMap((group) => group.terms);

/** Exact phrases that should be attached to a collection's meta keywords. */
export function getSearchTermsForSlug(slug: string): string[] {
  return SEARCH_TERMS.filter((term) => term.slug === slug).map((term) => term.phrase);
}

/** Short, high-intent FAQ used on the home page (and its FAQPage schema). */
export const HOME_FAQS: FaqItem[] = [
  {
    q: 'Where can I watch new movies online for free?',
    a: 'MovieVerse Pro lists new movies and recent releases with free HD streaming links. Open the New Movies collection to see what is playing now, then pick a title and press play — no subscription or download is required.',
  },
  {
    q: 'Can I watch a movies 2024 full movie online?',
    a: 'Yes. The Movies 2024 collection gathers popular 2024 films in one place. Every poster opens a detail page with the trailer, cast, rating and full-movie streaming servers.',
  },
  {
    q: 'What are the best new movies to watch right now?',
    a: 'The Best New Movies collection ranks recent releases by popularity and rating, so the first titles you see are the ones most people are watching this week.',
  },
  {
    q: 'Are the free movies really free?',
    a: 'Yes. MovieVerse Pro does not charge a subscription for streaming. You can browse, search and watch free movies in HD on mobile, tablet or desktop without signing up.',
  },
  {
    q: 'Where can I watch Game of Thrones for free?',
    a: 'The Where to Watch Game of Thrones page links all eight seasons and every episode, with the free streaming servers attached to each episode page.',
  },
  {
    q: 'Is Squid Game 2 streaming in italiano available?',
    a: 'Sì. La pagina Squid Game 2 streaming italiano raccoglie la seconda stagione, gli episodi e le informazioni sulla trama, con streaming HD su desktop e mobile.',
  },
  {
    q: 'Does MovieVerse Pro have horror, comedy, romance, action, animated and zombie movies?',
    a: 'Yes. Each genre has its own collection — horror movies, scary movies, comedy movies, romance movies, action movies, animated movies and zombie movies — updated from TMDB.',
  },
  {
    q: 'Can I watch Tollywood, Hindi, Tamil and Telugu movies?',
    a: 'Yes. Indian cinema has dedicated pages for Tollywood movies, new Hindi movies, new Tamil movies and new Telugu movies, including full Telugu films.',
  },
  {
    q: 'What TV shows can I watch, including Netflix series?',
    a: 'Browse all TV shows or the Netflix TV Shows collection to find popular series, Netflix originals and the biggest streaming hits, with season and episode lists.',
  },
  {
    q: 'Is MovieVerse Pro free to use?',
    a: 'Yes. MovieVerse Pro is free to browse and stream. Search for any title, open its detail page and choose a streaming server to start watching in HD.',
  },
];
