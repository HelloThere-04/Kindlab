// The projects shown as cards and in the orbit. `c` picks the colour class in style.css.
export const projects = [
  {
    id: 'realwake', c: 'rw', name: 'RealWake', icon: 'rw', status: 'In App Review',
    line: "The iPhone alarm you switch off by proving you're awake.",
    url: 'https://realwake.kindlab.app', urlLabel: 'realwake.kindlab.app',
    image: 'img/rw-pushups.webp', imageAlt: 'RealWake counting push-ups with the camera',
    about: [
      "Started as WakeLock: an alarm you can't swipe away. It rings through Silent mode and stops only once you've done your challenge: push-ups the camera counts, steps, math, or a barcode in another room.",
      "Plus is a pass you buy once and it never renews. No account, no ads, no tracking. Built in 27 days from first commit to App Review, in English and Swiss German.",
    ],
    facts: [['First commit', '23 Nov 2026'], ['Submitted', '19 Dec 2026, build 37'], ['Platform', 'iPhone, iOS 26']],
  },
  {
    id: 'spinepulse', c: 'sp', name: 'SpinePulse', icon: 'sp', status: 'Windows pilot',
    line: 'A posture coach that runs on your own computer.',
    url: 'https://kindlab.app/spinepulse/', urlLabel: 'kindlab.app/spinepulse',
    image: 'img/sp-logo-2026-12.webp', imageAlt: 'The SpinePulse icon: two twisted teal ribbons, like a spine', contain: true,
    about: [
      'SpinePulse watches your posture through the webcam and gives a soft glow at the screen edge when you slump. Every camera frame stays on the device; only durations and counts ever leave it, and only in an opt-in pilot.',
      'It pauses itself during calls, offers guided desk breaks and a 20-20-20 eye reset, and is being tested with friends before a company pilot. Free during early access, with no ads and no account.',
    ],
    facts: [['Runs on', 'Windows app and the web'], ['Privacy', 'Frames never leave the device'], ['Status', 'Pilot']],
  },
  {
    id: 'heartfelt', c: 'hf', name: 'Heartfelt', icon: 'hf', status: 'In TestFlight',
    line: 'Feel your pulse, then slow it down.',
    image: 'img/pl-icon.webp', imageAlt: 'PulseLab and Heartfelt icon', contain: true,
    about: [
      "Heartfelt grew out of PulseLab: it reads your pulse from the camera, then guides a meditation from 2 to 20 minutes with a recorded voice and slow waves.",
      'The iPhone app is in TestFlight. Data stays on the device, with optional Apple Health and iCloud.',
    ],
    facts: [['Platform', 'iPhone (TestFlight)'], ['Engine', 'PulseLab'], ['Privacy policy', 'pulselab.kindlab.app/privacy.html']],
    url: 'https://pulselab.kindlab.app/privacy.html', urlLabel: 'Privacy policy',
  },
  {
    id: 'pulselab', c: 'pl', name: 'PulseLab', icon: 'pl', status: 'Live',
    line: 'A contactless pulse estimate, right in your browser.',
    url: 'https://pulselab.kindlab.app', urlLabel: 'pulselab.kindlab.app',
    image: 'img/pl-icon.webp', imageAlt: 'PulseLab icon', contain: true,
    about: [
      'Point your camera at your face and PulseLab estimates your pulse from tiny colour changes in the skin (remote photoplethysmography). An expert mode measures heart-rate variability at 60 frames per second when the light allows it.',
      'Everything runs in the browser. Camera frames never leave the device.',
    ],
    facts: [['Method', 'rPPG: POS + CHROM'], ['Runs in', 'Any modern browser'], ['Sister app', 'SpinePulse']],
  },
  {
    id: 'family', c: 'fam', name: 'Family websites', icon: 'fam', status: 'One live, one moving',
    line: "My dad's bike workshop and my mom's association.",
    image: 'img/et-wheel.webp', imageAlt: 'A bicycle wheel in the EasyTag workshop',
    about: [
      "centre-ambande.ch is the site of my mom's association. It funds a dressmaking training for young single mothers in Mbandaka, DR Congo, in German and French, with a simple editor she can use herself.",
      "EasyTag is my dad's one-person bike workshop in Oberkirch LU. Its new site is ready and moves off Jimdo next.",
    ],
    facts: [['Centre Ambande', 'Live since 21 Dec 2026'], ['EasyTag', 'Moving from Jimdo']],
    links: [['https://centre-ambande.ch', 'centre-ambande.ch'], ['https://easytag.ch', 'easytag.ch']],
  },
];

// Smaller things on the bench. Honest status, no promises.
export const bench = [
  { id: 'glasswater', name: 'Glasswater', state: 'Paused', note: 'Started as APEX ARENA 3D, a browser shooter. The project that got me into programming. Paused on purpose: fun, not a priority.', url: 'https://apexarena3d.pages.dev' },
  { id: 'skinclue', name: 'Skinclue', state: 'Dormant', note: 'An on-device skin journal that looks for your own triggers with 14-day experiments.' },
  { id: 'sleepab', name: 'Sleep A/B Logger', state: 'In use', note: 'A tiny app for personal sleep experiments, like mouth tape versus none.', url: 'https://sleep-ab.pages.dev' },
  { id: 'fudge', name: 'Fudge Labs', state: 'Paused', note: 'High-protein, lower-sugar fudge brownies. Where the "Lab" in KindLab comes from.' },
];
