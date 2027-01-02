// The projects shown as cards and in the orbit. `c` picks the colour class in style.css.
export const projects = [
  {
    id: 'realwake', c: 'rw', name: 'RealWake', icon: 'rw', status: 'In App Review',
    line: "The iPhone alarm you switch off by proving you're awake.",
    url: 'https://realwake.kindlab.app', urlLabel: 'realwake.kindlab.app',
    image: 'img/rw-pushups.webp', imageAlt: 'RealWake counting push-ups with the camera',
    about: [
      "Started as WakeLock: an alarm you can't swipe away. It rings through Silent mode and stops only once you've done your challenge: push-ups the camera counts, steps, math, or a barcode in another room.",
      "The alarm is free. Plus is an extra that never renews. No account, no ads, no tracking. Built in 27 days from first commit to App Review, in English and Swiss German.",
    ],
    facts: [['First commit', '23 Nov 2026'], ['Submitted', '19 Dec 2026, build 37'], ['Platform', 'iPhone, iOS 26']],
  },
  {
    id: 'spinepulse', c: 'sp', name: 'SpinePulse', icon: 'sp', status: 'Open beta',
    line: 'A posture coach that runs on your own computer.',
    url: 'https://kindlab.app/spinepulse/', urlLabel: 'kindlab.app/spinepulse',
    image: 'img/sp-logo-2026-12.webp', imageAlt: 'The SpinePulse icon: two twisted teal ribbons, like a spine', contain: true,
    about: [
      'SpinePulse watches your posture through the webcam and gives a soft glow at the screen edge when you slump. The camera picture is checked on your own computer. The Windows app only adds to anonymous totals, such as how many copies are active; anything more is opt-in.',
      'It pauses itself during calls, offers guided desk breaks and a 20-20-20 eye reset, and is in open beta for everyone. Free for personal use, with no ads and no account; companies need a company plan.',
    ],
    facts: [['Runs on', 'Windows (Microsoft Store or installer) and the web'], ['Privacy', 'Frames never leave the device'], ['Status', 'Open beta since 25 Dec 2026']],
  },
  {
    id: 'heartfelt', c: 'hf', name: 'Heartfelt', icon: 'hf', status: 'Web live, iPhone in TestFlight',
    line: 'Feel your pulse, then slow it down.',
    links: [['https://heartfelt.kindlab.app', 'heartfelt.kindlab.app'], ['https://heartfelt.kindlab.app/privacy.html', 'Privacy policy']],
    image: 'img/pl-icon.webp', imageAlt: 'Heartfelt icon', contain: true,
    about: [
      'Heartfelt reads your pulse from the camera, guides a meditation from 2 to 20 minutes with a recorded voice and slow waves, then measures again so you can see how your heart settled.',
      'It started as PulseLab: point the camera at your face and it estimates your pulse from tiny colour changes in the skin (remote photoplethysmography). That quick check is still there, and an expert mode measures heart-rate variability at 60 frames per second when the light allows it.',
      'On the web everything runs in your browser. The iPhone app is in TestFlight, with optional Apple Health and iCloud. Camera frames never leave the device.',
    ],
    facts: [['Runs on', 'Any modern browser, iPhone (TestFlight)'], ['Method', 'rPPG: POS + CHROM'], ['Formerly', 'PulseLab'], ['Sister app', 'SpinePulse']],
  },
  {
    id: 'family', c: 'fam', name: 'Family websites', icon: 'fam', status: 'Both live',
    line: "My dad's bike workshop and my mom's association.",
    image: 'img/et-wheel.webp', imageAlt: 'A bicycle wheel in the EasyTag workshop',
    about: [
      "centre-ambande.ch is the site of my mom's association. It funds a dressmaking training for young single mothers in Mbandaka, DR Congo, in German and French, with an editor made for her.",
      "EasyTag is my dad's one-person bike workshop in Oberkirch LU. Its new site shows the repairs, the pickup service and the EasyTag clip that hangs a backpack on a bike rack. He has his own editor too, for holidays, prices and photos.",
    ],
    facts: [['Centre Ambande', 'Live since 21 Dec 2026'], ['EasyTag', 'Live since 22 Dec 2026']],
    links: [['https://centre-ambande.ch', 'centre-ambande.ch'], ['https://www.easytag.ch', 'easytag.ch']],
  },
  {
    id: 'fudge', c: 'fl', name: 'Fudge Labs', icon: 'fl', status: 'Paused',
    line: 'Dark chocolate fudge with honest macros, handmade in Oberkirch.',
    image: 'img/fl-logo.webp', imageAlt: 'The Fudge Labs Oberkirch stamp logo', contain: true,
    about: [
      'A handmade dark chocolate fudge brownie with more protein and far less sugar, sold chilled. It is where the "Lab" in KindLab comes from: the first project where I tested, measured and wrote everything down.',
      'It went on the shelf in November 2026, when the apps took over my evenings, and it is still paused. Its notes now live in one repository: every batch log, what worked and what failed, the label and the tester survey. When it picks up again, the next steps are clear: lock one recipe, find packaging that lasts in the fridge, then real testers.',
    ],
    facts: [['Product', 'Dark chocolate fudge, chilled'], ['Made', 'By hand in Oberkirch (LU)'], ['Slogan', '«Pure Fudgy Heaven. Honest Macros.»'], ['Status', 'Paused since November 2026']],
    gallery: [
      ['img/fl-tray.webp', 'A pan of fudge brownie straight out of the oven (autumn 2026)'],
      ['img/fl-piece.webp', 'A piece of the fudge brownie (autumn 2026)'],
      ['img/fl-wrapped.webp', 'Two wrapped batch #2 bars with the Dark Chocolate Fudge label (autumn 2026)'],
      ['img/fl-label.webp', 'The batch #2 label draft: Dark Chocolate Fudge, 22%+ protein, -70% sugar'],
      ['img/fl-flyer.webp', 'The "Testesser gesucht!" flyer from the tester survey, Oct to Dec 2026 (QR code blurred)'],
    ],
  },
  // door: no card of its own, the door under the cards leads there. "Finished so far" follows the course's own record (see AGENTS.md).
  {
    id: 'prompts', c: 'pr', name: 'Behind the prompts', door: true, status: 'Started',
    line: 'A course with exactly one student: me.',
    url: 'https://kindlab.app/behind-the-prompts/', urlLabel: 'Go to the door',
    about: [
      'I build things with AI. This is where I learn what really happens when I do: how a website finds you, why an email gets lost, how to finish what I start.',
      'The course is private and uses my own projects as its examples. This log is the public part: what I finished, and when.',
    ],
    facts: [['Started', '22 Dec 2026'], ['Finished so far', '2 of 112 sessions'], ['The course', '7 parts, 28 chapters']],
  },
];

// Smaller things on the bench. Honest status, no promises.
export const bench = [
  { id: 'circuits', name: 'KindLab Circuits', state: 'First version', note: 'A free electronics course in the browser: 18 short lessons, 3 projects and a lab where nothing can burn. No account, no ads.', url: 'https://circuits.kindlab.app' },
  { id: 'fault-finder', name: 'Fault Finder', state: 'In the works', note: 'A 3D game for apprentice electricians in Switzerland. Something in the house is dead: measure, think, make it safe, then find out why.' },
  { id: 'redshade', name: 'Redshade', state: 'In the works', note: 'Dark mode for websites in Safari on iPhone and iPad, and a red mode for the night: pure red on black. No ads, no account, no tracking.', url: 'https://redshade.kindlab.app' },
  { id: 'glasswater', name: 'Glasswater', state: 'Paused', note: 'Started as APEX ARENA 3D, a browser shooter. The project that got me into programming. Paused on purpose: fun, not a priority.', url: 'https://apexarena3d.pages.dev' },
  { id: 'skinclue', name: 'Skinclue', state: 'Dormant', note: 'An on-device skin journal that looks for your own triggers with 14-day experiments.' },
  { id: 'sleepab', name: 'Sleep A/B Logger', state: 'In use', note: 'A tiny app for personal sleep experiments, like mouth tape versus none.', url: 'https://sleep-ab.pages.dev' },
];
