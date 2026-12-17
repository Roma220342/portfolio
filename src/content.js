/* All site copy and media. To add a case: add an object to CASES and its slug to ORDER (main work) or MORE,
   put its files in public/media/<slug>/ (tools/media.sh), list videos in VIDEOS. See README.md.
   shore: the colour of the soft grainy backdrop behind the cover (Shore.jsx).
  cover: the media shown on the home card and at the top of the case (same element flies between them).
   Media item: {promo:'case'} (promo.mp4 and promo-wide.mp4 from video/site-promos.sh), {phone:'case/file'}, {phones:[a,b]}, {desk:'case/file'}, {duo:[desk, phone]}, {type:true} (no screens yet).
   Paths have no extension: videos are .mp4 with a .jpg poster, stills are .webp. */
export const SITE = {
  name: 'Roman Diachuk',
  title: 'Designer',
  lead: 'I design mobile apps, e-commerce sites, and SaaS products. I use AI to explore design options, build interactive prototypes, and develop illustrations and motion.',
  experience: 'About 1.5 years of design experience across team and freelance projects.',
  about: 'Open to digital design roles.',
  email: 'diachuk20060@gmail.com',
  bridgeLanding: 'https://bridge-landing-delta.vercel.app', // put the Vercel URL here once the landing is deployed; the button shows up by itself
};

/* files that are videos (everything else is an image) */
export const VIDEOS = new Set([
  'bridge/onboarding', 'bridge/plank', 'bridge/nice-try', 'bridge/gift', 'bridge/shop', 'bridge/achievements', 'bridge/paywall', 'bridge/stats', 'bridge/landing',
  'lady-di-bride/browse', 'lady-di-bride/select', 'lady-di-bride/sizes', 'lady-di-bride/custom', 'lady-di-bride/bulk', 'lady-di-bride/pay', 'lady-di-bride/placed',
  'shoestore/new-home', 'shoestore/new-catalog', 'shoestore/new-product', 'shoestore/old-cart',
  'siply/fill', 'siply/cups-flow', 'siply/goal-flow', 'siply/week-flow', 'siply/report-flow', 'siply/done-flow', 'siply/awards-flow', 'tile/play', 'velotracker/route', 'velotracker/history', 'velotracker/welcome',
  'shoestore/desk', 'shoestore/gal-home', 'shoestore/gal-catalog', 'shoestore/gal-product', 'ai-chatbot-manager/tour', 'tile/tour', 'water-match/tour', 'velotracker/tour',
]);

export const ORDER = ['bridge', 'shoestore', 'lady-di-bride', 'siply', 'ai-chatbot-manager'];
export const MORE = ['tile', 'water-match', 'velotracker'];

export const CASES = {
  bridge: {
    title: 'Bridge',
    cover: {phone: 'bridge/onboarding'},
    shore: [235, 226, 206],
    card: 'Built and tested an iPhone prototype that uses an animated duck to guide a plank workout.',
    lead: 'A plank timer where a duck crosses a bridge while you hold.',
    kind: 'Personal project · iPhone prototype',
    intro: ['From idea to iPhone prototype in one week', 'I designed the workout flow, built a working prototype, animated the duck, and created the landing page.'],
    facts: [['My role', 'Design, prototyping, motion, and landing page'], ['Status', 'Pre-release prototype, tested with five people'], ['Tools', 'Claude, ChatGPT, Higgsfield, Rive, Mobbin, Inkscape']],
    steps: [
      {h: 'Timing a plank is awkward', p: 'My partner and I did planks together. Timer apps had us watching the clock, and switching between sets was awkward. So we decided to make our own.'},
      {h: 'A duck instead of a clock', p: 'The plank turned into a bridge. While you hold, a duck walks across it, and you watch the duck instead of the seconds.', m: {phone: 'bridge/plank'}},
      {h: 'A plan in the first minute', p: 'A short onboarding flow introduces the exercise and gives users a personal workout plan.', m: {phone: 'bridge/onboarding'}},
      {h: 'Dropping early is fine', p: 'If you stop early, the duck falls. Nothing is lost and you can try again. If you skip a day, the plan gets a little easier.', m: {phone: 'bridge/nice-try'}},
      {h: 'Worms, gifts and a wardrobe', p: 'Each crossing earns worms, which you spend on hats, glasses and clothes for the duck. Finished sessions bring gifts. A daily limit keeps the rewards fair.', m: {phones: ['bridge/gift', 'bridge/shop']}},
      {h: 'Progress without pressure', p: 'Achievements reward coming back. For statistics, I studied many trackers and kept only what is useful. Reminders are gentle.', m: {phones: ['bridge/achievements', 'bridge/stats']}},
      {h: 'Free and Pro', p: 'I compared prices across the market and split the app into free and Pro. Pro adds your own workouts and special outfits for the duck, with a 7-day free trial first.', m: {phone: 'bridge/paywall'}},
    ],
    after: [
      {h: 'Prototyping and testing on iPhone', p: 'I used Claude to try different screen layouts in a working prototype. I drew on Mobbin references, reviewed each version on my iPhone, and showed the prototype to testers.'},
      {h: 'Illustrating and animating the duck', p: 'I generated visual drafts in ChatGPT, then redrew the duck by hand as a vector in Inkscape. The first walk cycle lagged and the legs separated from the body, so I rigged and animated the character in Rive with help from Claude. The walk timing is adjustable, and the duck leans when you tilt the phone.'},
      {h: 'Landing page', link: SITE.bridgeLanding, linkLabel: 'Open the landing page', p: 'The landing page is ready for launch. It leads from the problem to the download, and each section explains one idea with an illustration. In one of them, the duck drops a block and picks it up again. I made these duck animations in Higgsfield. The moving wave at the bottom is my own SVG drawing, which I animated with Claude.', m: {desk: 'bridge/landing'}},
      {h: 'Feedback from five testers', p: 'Testers described the app as easy to use and said watching the duck took their attention off the effort. They also asked for more outfits and achievements.'},
      {h: 'What’s next', p: 'First, payments and release. Later, a reward for holding past your goal, more exercises and a duck coach that checks your form through the camera.'},
    ],
  },

  'lady-di-bride': {
    title: 'Lady Di Bride',
    cover: {phone: 'lady-di-bride/browse'},
    shore: [241, 224, 220],
    card: 'Redesigned the wholesale ordering flow for bridal boutiques, including bulk sizing and payment terms.',
    lead: 'A B2B ordering redesign for bridal boutiques buying dresses across multiple sizes.',
    kind: 'Client project · B2B mobile app',
    intro: ['From individual items to wholesale orders', 'I redesigned the ordering flow in the LetID Bridge app so buyers could add multiple styles and sizes and review payment terms in one order.'],
    facts: [['My role', 'Research, workflow redesign, and prototyping'], ['Status', 'Prototype completed. Follow-up work in progress.'], ['Tools', 'Claude, ChatGPT, Mobbin']],
    steps: [
      {h: 'An app made for single shoppers', p: 'Boutiques order many dresses in many sizes, but the old app was built for one person shopping. Buyers wrote the order on paper, added each item separately and checked the cart against their notes. Many details still had to be agreed with a manager outside the app, so people used it less.', m: {phones: ['lady-di-bride/old-size', 'lady-di-bride/old-cart']}},
      {ba: 'lady-di-bride'},
      {h: 'Auditing the wholesale ordering flow', p: 'I reviewed the existing workflow and studied 13 ordering apps and brand sites, including JOOR, Faire, and Shopify B2B. I then walked through the order from the perspective of a boutique owner, buyer, and consultant.', list: ['Sizes are added one by one', 'You can’t pick several dresses at once', 'Lead time, surcharges and payment terms are far from the order', 'A big order is hard to review']},
      {h: 'Apply sizes in bulk and keep each dress visible', p: 'I first tried a shared size set with exceptions. It hid the dresses buyers needed to check, so I kept each style and photo visible while letting buyers apply the same sizes to several dresses at once.', m: {phone: 'lady-di-bride/bulk'}},
      {h: 'A catalog with big photos', p: 'Buyers choose dresses by the photo, so the catalog shows large images and filters. The order counter stays visible while you browse.', m: {phone: 'lady-di-bride/browse'}},
      {h: 'Pick several dresses at once', p: 'Select a few models and add them to the order in one step.', m: {phone: 'lady-di-bride/select'}},
      {h: 'All sizes on one page', p: 'Quantity per size sits on the dress page, with the lead time next to the dress and the plus-size surcharge next to the price. Custom measurements open in a sheet.', m: {phones: ['lady-di-bride/sizes', 'lady-di-bride/custom']}},
      {h: 'Payment terms where you order', p: 'The order groups dresses by model and shows what to pay now: half before sewing, half before shipping.', m: {phone: 'lady-di-bride/pay'}},
      {h: 'Order placed', p: 'The confirmation lists every model with the number of dresses and says what happens next.', m: {phone: 'lady-di-bride/placed'}},
    ],
    after: [
      {h: 'The whole order', p: 'From opening the collection to the confirmation, in one short video.', m: {promo: 'lady-di-bride'}},
      {h: 'Checking the prototype on iPhone', p: 'I used AI to build an interactive prototype, then walked through browsing the collection, configuring a dress, and reviewing the order on an iPhone.'},
      {h: 'What’s next', p: 'Refine the terms and notifications with the client, who knows the boutiques best. Then talk to buyers and compare the time an order takes in the old and new app.'},
    ],
  },

  shoestore: {
    title: 'ShoeStore',
    cover: {duo: ['shoestore/desk', 'shoestore/new-home']},
    shore: [219, 226, 230],
    card: 'Redesigned and launched a footwear e-commerce site, from product discovery to checkout.',
    lead: 'A footwear e-commerce redesign for desktop and mobile.',
    kind: 'Client project · Live at shoestore.cv.ua',
    link: 'https://shoestore.cv.ua/',
    figma: 'https://www.figma.com/design/CEERg8O677KOsPdZKbluwV/Shoe-Store?node-id=1-4651',
    result: {n: '+10%', h: 'Relative change in order conversion', p: 'Horoshop analytics recorded a 10% relative increase in order conversion in the month after launch compared with the previous design.'},
    intro: ['From product discovery to checkout', 'I redesigned the catalog, product pages, and checkout, clarified the prepayment requirement, and launched the changes on Horoshop.'],
    facts: [['My role', 'Research, design and launch on Horoshop'], ['Status', 'Live'], ['Tools', 'Figma, Horoshop']],
    steps: [
      {h: 'How I found the problems', p: 'I checked in the site analytics where people clicked and went. The owners and managers told me what buyers asked about most. The targeted ads showed who the buyers were, so I wrote personas and tested with people who matched them.'},
      {h: 'Where people gave up', p: 'The store was hard to navigate and checkout was confusing. After choosing cash on delivery, people were asked for a 100 UAH prepayment without an explanation. The design also did not inspire trust.', m: {phone: 'shoestore/old-cart'}},
      {ba: 'shoestore'},
      {h: 'Photos lead the home page', p: 'Large photos open the sections for men, women and accessories. Brands come after them.', m: {phone: 'shoestore/new-home'}},
      {h: 'Fewer buttons, one filter panel', p: 'Rows of brand buttons used to push the shoes off the first screen. Now a few quick filters stay on top, and the rest open in one panel.', m: {phone: 'shoestore/new-catalog'}},
      {h: 'Pick a size, then buy', p: 'Sizes are buttons on the product page, and the cart shows what you just added.', m: {phone: 'shoestore/new-product'}},
      {h: 'Prepayment explained up front', p: 'The 100 UAH prepayment for cash on delivery is now explained before you choose, not after.'},
    ],
    after: [
      {h: 'What changed for a buyer', p: 'Home, catalog, product and cart on the phone, the old screen first and then the new one.', m: {promo: 'shoestore'}},
      {h: 'Desktop and mobile', p: 'Both were designed in Figma and share one system.', m: {duo: ['shoestore/desk', 'shoestore/new-home']}},
      {h: 'Launching on Horoshop', p: 'I implemented the redesign in Horoshop and kept a backup of the previous setup for rollback.'},
      {h: 'After launch', p: 'The owner was fully satisfied. Later we worked on SEO and made the store load faster.'},
    ],
    galleryTitle: 'More screens',
    gallery: [
      {desk: 'shoestore/gal-home', cap: 'Home page'},
      {desk: 'shoestore/gal-catalog', cap: 'Catalog with filters'},
      {desk: 'shoestore/gal-product', cap: 'Product page'},
    ],
  },

  siply: {
    title: 'Siply',
    cover: {phone: 'siply/fill'},
    shore: [207, 227, 236],
    card: 'Designed a hydration-tracking prototype with one-tap logging and animated feedback.',
    lead: 'A hydration tracker that lets you log a drink in one tap.',
    kind: 'Personal project · Figma prototype',
    figma: 'https://www.figma.com/design/WZB0z9JJLFOoMdaiqJBcwG/Siply',
    intro: ['Quick to understand', 'Siply is my own water tracker. I designed it in Figma so that each screen does one thing: log a drink, set a goal or check your week.'],
    facts: [['My role', 'Design'], ['Status', 'Prototype in Figma'], ['Tools', 'Figma']],
    steps: [
      {h: 'Log a drink in one tap', p: 'Home shows how much you drank today. One button adds your usual cup, and the drop fills up.', m: {phone: 'siply/fill'}},
      {h: 'Cups and drinks', p: 'Pick your cup size or another drink: tea, coffee, juice. Each drink counts toward the goal.', m: {phone: 'siply/cups-flow'}},
      {h: 'A personal goal', p: 'Onboarding asks about your body, sleep and activity. Height and weight are set on a ruler you scroll with a finger. Then you get a daily goal you can change.', m: {phone: 'siply/goal-flow'}},
      {h: 'History and report', p: 'A calendar shows the days you hit the goal. The report breaks your week down by day and by drink.', m: {phones: ['siply/week-flow', 'siply/report-flow']}},
      {h: 'Awards for the habit', p: 'Levels and awards for reaching the goal are there to bring people back.', m: {phones: ['siply/done-flow', 'siply/awards-flow']}},
    ],
    after: [
      {h: 'What’s next', p: 'A character that reacts to how much you drink.'},
    ],
    galleryTitle: 'More screens',
    gallery: ['siply/welcome', 'siply/wake', 'siply/generating', 'siply/empty', 'siply/daily', 'siply/edit', 'siply/reminder', 'siply/account', 'siply/language'],
  },

  'ai-chatbot-manager': {
    title: 'AI Chatbot Manager',
    cover: {desk: 'ai-chatbot-manager/tour'},
    shore: [211, 228, 225],
    card: 'Designed a SaaS dashboard in Figma for chatbot setup, performance monitoring, and human handoff.',
    lead: 'A web app concept for businesses that manage AI chatbots on their websites.',
    kind: 'Independent SaaS concept · Figma',
    figma: 'https://www.figma.com/design/uA8W9HnemP7QQ5plqMyt04/AI-Chatbot-Manager?node-id=0-1',
    siteMap: 'https://www.figma.com/board/xpk3A6BkOqRS70atwEVFx7/AICBM-Site-MAP?node-id=0-1',
    intro: ['Designing chatbot setup and human handoff', 'I researched competing tools, mapped the workspace and agent settings, and designed flows for configuring chatbots, tracking performance, and taking over conversations.'],
    facts: [['My role', 'Research, information architecture, and interface design'], ['Status', 'Design concept in Figma'], ['Tools', 'Figma, FigJam']],
    steps: [
      {h: 'A new product with no interface', p: 'The product is for business owners, so they should be able to run a chatbot without technical help.'},
      {h: 'The site map came first', p: 'I mapped every page and how the pages connect before drawing screens: the workspace with its team and billing, and each agent with its dashboard, chats, knowledge base and settings.', m: {map: 'ai-chatbot-manager/site-map'}},
      {h: 'Three-step agent setup', p: 'After sign-up, businesses name their workspace, add knowledge sources, and set the agent’s name, language, and tone.', m: {desk: 'ai-chatbot-manager/onboarding'}},
      {h: 'One dashboard per agent', p: 'Conversations, how many the AI resolved, handoffs to people, API cost and response time, each compared with the last period. Below sit resolution by date, user sentiment, top intents, channels and token usage.', m: {desk: 'ai-chatbot-manager/dashboard'}},
      {h: 'A person can take over', p: 'Live Desk lists the chats that need attention, like a requested handoff or a low-confidence answer. An operator takes over the chat and hands it back to the bot when done.', m: {desk: 'ai-chatbot-manager/live-desk'}},
      {h: 'The bot shows what it can’t answer', p: 'Sources come in as a link, a file or text. Content gaps list the questions the bot keeps failing, each with a link to fix it.', m: {desk: 'ai-chatbot-manager/knowledge'}},
      {h: 'Tune and test in one place', p: 'The system prompt, model and tone sit next to a test chat, so each change can be tried right away.', m: {desk: 'ai-chatbot-manager/persona'}},
    ],
    after: [],
    galleryTitle: 'More screens',
    gallery: [
      {desk: 'ai-chatbot-manager/g-signup', cap: 'Sign-up with email or Google'},
      {desk: 'ai-chatbot-manager/g-agents', cap: 'Agents in a workspace, filtered by status and channel'},
      {desk: 'ai-chatbot-manager/g-chats', cap: 'Chat history with the full conversation'},
      {desk: 'ai-chatbot-manager/g-team', cap: 'Team members and their roles'},
      {desk: 'ai-chatbot-manager/g-invite', cap: 'Inviting a member with a role'},
      {desk: 'ai-chatbot-manager/g-usage', cap: 'Usage by agent against the plan limits'},
      {desk: 'ai-chatbot-manager/g-plans', cap: 'Plans, monthly or yearly'},
      {desk: 'ai-chatbot-manager/g-billing', cap: 'Billing: plan, payment method and invoices'},
      {desk: 'ai-chatbot-manager/g-delete', cap: 'Deleting a workspace asks you to type its name'},
    ],
  },

  tile: {
    title: 'Tile',
    cover: {phone: 'tile/tour'},
    shore: [217, 231, 208],
    card: 'Client work. Screens, art and logic for a tile-matching game.',
    lead: 'A tile-matching mobile game with a flower theme.',
    kind: 'Client work, game design and art',
    figma: 'https://www.figma.com/design/BKJ8tK6QnKcQsgpxdrBQM8/Tile?node-id=0-1',
    intro: ['Screens, art and game logic', 'The client gave the theme and a few style references. I designed every screen in Figma and drew the tiles, coins and items, starting from ChatGPT drafts and vectorizing them by hand. I also worked out the game logic, including stages, boosters and their prices, rewards and ad placement.'],
    facts: [['My role', 'Game logic, screens and art'], ['Tools', 'Figma, ChatGPT']],
    after: [
      {h: 'One level, start to finish', p: 'Match three, keep the tray from filling up, and use a way out when you’re stuck.', m: {promo: 'tile'}},
    ],
    galleryTitle: 'More screens',
    gallery: ['tile/home', 'tile/play', 'tile/boosters', 'tile/moves', 'tile/complete', 'tile/coins', 'tile/howto', 'tile/gift', 'tile/lives', 'tile/settings', 'tile/offers'],
  },

  'water-match': {
    title: 'Water Match',
    cover: {phones: ['water-match/tour', 'water-match/reward']},
    shore: [227, 218, 239],
    card: 'Client work. Levels, mechanics and screens for a puzzle game.',
    lead: 'A water sorting puzzle game.',
    kind: 'Client work, game design and art',
    figma: 'https://www.figma.com/design/Zd0ROvFhvSUCE7J9Zmc5hi/Water-Match?node-id=0-1',
    intro: ['Levels, mechanics and rewards', 'I studied competing puzzle games and designed the levels, pouring interactions, and obstacles such as freezing bottles and locked boxes. Completing levels fills a jar on the home screen that unlocks rewards.'],
    facts: [['My role', 'Game mechanics, level design, and interface design'], ['Tools', 'Figma, ChatGPT']],
    after: [
      {h: 'From a new level to the reward', p: 'Sort the bottles, meet new obstacles, shuffle when you’re stuck, then open the reward.', m: {promo: 'water-match'}},
    ],
    galleryTitle: 'More screens',
    gallery: ['water-match/home', 'water-match/play', 'water-match/lockbox', 'water-match/reward', 'water-match/shop', 'water-match/welcome', 'water-match/curtain', 'water-match/clay', 'water-match/complete', 'water-match/lives'],
  },

  velotracker: {
    title: 'VeloTracker',
    cover: {phone: 'velotracker/tour'},
    shore: [234, 233, 207],
    card: 'University project. A cycling tracker for iOS and Android.',
    lead: 'A cycling tracker for iOS and Android, built as a university project.',
    kind: 'University project, development',
    figma: 'https://www.figma.com/design/3kJzjCgTP5Sm7QbzfaYa6r/VeloTracker?node-id=0-1',
    intro: ['Ride recording and route history', 'I built a cycling app that records rides and saves route history.'],
    galleryTitle: 'More screens',
    gallery: ['velotracker/s-welcome', 'velotracker/s-track', 'velotracker/s-save', 'velotracker/history', 'velotracker/route'],
  },
};

/* Before / after, step by step: each step says what the two recordings show at that moment.
   Videos come from video/capture/compare-record.js and compare-clips.py; step times are in cmp-chapters.json. */
const st = (t, was, now) => ({t, was, now});
export const COMPARE = {
  shoestore: {
    mobile: [
      st('Home', 'Product tabs, service icons and long blocks of text.', 'Large photos open each section.'),
      st('Catalog', 'Brand buttons fill the screen above the shoes.', 'A few chips, then the shoes.'),
      st('Add to cart', 'A side cart opens with other products in it.', 'A short sheet shows your size and the next step.'),
      st('Cart', 'The cart asks you to sign in and suggests more shoes.', 'Your size, the total and one button.'),
    ],
    desktop: [
      st('Home', 'Product tabs, service icons and long blocks of text.', 'Large photos open each section.'),
      st('Catalog', 'Brand logos and a dense filter column.', 'A lighter filter column and larger cards.'),
      st('Add to cart', 'A large cart window opens with other products.', 'A small panel opens under the cart icon.'),
      st('Checkout', 'Three buyer tabs and greyed-out fields.', 'Contacts, delivery and payment on one page.'),
    ],
  },
  'lady-di-bride': {
    mobile: [
      st('Find', 'A shop grid with a basket button on every dress.', 'Large photos, filters and an order counter.'),
      st('Sizes', 'A dropdown picks one size at a time.', 'Every size and quantity on one page.'),
      st('Add', 'Each tap adds one dress in one size.', 'One size run goes to several dresses at once.'),
      st('Order', 'One cart line per size, then a long checkout.', 'Dresses grouped by model, with what to pay now.'),
    ],
  },
};
