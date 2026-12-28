// 56 flagship template decks. Each is a named design concept (see designs.ts) with its own
// cover composition and purpose-built slide sequence, plus a look, transition and entrance.
import type { Deck } from './model';
import { designDeck, conceptOf as conceptByName, type Concept, type ExtraLike } from './designs';
import { catalogTemplates } from './catalog';
/** Concept for a template (catalog templates carry their own) or by flagship name. */
export const conceptOf = (t: Tpl | string): Concept => typeof t === 'string' ? conceptByName(t) : (t.concept ?? conceptByName(t.name));
import { ILLUSTRATIONS, ILL_STYLES } from './illustrations';
import { KITS } from './looks';

export interface Tpl { id: string; cat: string; name: string; blurb: string; theme: string; tx: string; an: string; size?: string; outline: string; concept?: Concept; extra?: ExtraLike[]; kw?: string; family?: string; hero?: string; kit?: number; style?: string }
export const TPL_CATS = ['All', 'Business', 'Startup', 'Marketing', 'Sales', 'Finance', 'Tech & SaaS', 'Education', 'Healthcare', 'Real Estate', 'HR & People', 'Legal', 'Nonprofit', 'Hospitality', 'Creative', 'Events', 'Sports & Fitness', 'Social', 'School', 'Life'];

// [category, name, blurb, theme, transition, title effect, outline with "~" between lines]
type Row = [string, string, string, string, string, string, string];
const R: Row[] = [
  ['Startup', 'Startup pitch', 'Problem, fix, proof, ask', 'aurora', 'dissolve', 'rise', '# Your startup~- One line that makes people lean in~# The problem~- People waste hours on this~- Nothing good exists yet~- It keeps getting worse~# Our fix~- Simple to start~- Fast to use~- Fun to share~# Traction~- 12k users~- 3.4x growth~- 82% come back~# Where we go next~- Launch in new cities~- Hire two builders~- Reach 100k users~# Thank you~- hello@example.com'],
  ['Startup', 'Seed investor deck', 'Raise your first round', 'cosmos', 'fade', 'blurin', '# Seed round~- Raising 1.5M to reach 10k paying users~# Market~- 40M small teams~- Spend 8B a year on this~- Growing 22% a year~# Product~- Set up in five minutes~- Works on phone and laptop~- Saves four hours a week~# Business model~- 12 per seat each month~- 90% gross margin~- Payback in two months~# Team~- Two founders, ten years in the field~- Advisors from three big firms~# The ask~- 1.5M for 18 months of runway~- Hire four, ship v2, win 10k teams'],
  ['Startup', 'Product launch', 'Reveal something new', 'neon', 'zoom', 'pop', '# Meet the new thing~- Out today~# Why we built it~- Old tools felt slow~- Nobody liked the setup~- So we started over~# What is new~- Instant start~- Works offline~- Share with one tap~# Early numbers~- 98% happy~- 4x faster~- 0 setup steps~# Get it now~- Free to try~# Thank you~- launch@example.com'],
  ['Startup', 'Demo day', 'Three minutes to wow', 'terminal', 'glitch', 'glitchin', '# Demo day~- Three minutes, one big idea~# The pain~- Teams lose a day each week to busywork~# The demo~- Drop in your files~- Watch it sort itself~- Share the result~# Proof~- 300 teams~- 6x retention~- 1.2k waiting~# Ask~- Intros to ten buyers~# Thank you~- demo@example.com'],
  ['Business', 'Quarterly review', 'Wins, numbers, next steps', 'slate', 'push', 'rise', '# Q3 review~- Team Orion~# Highlights~- Shipped the new onboarding~- Closed two big customers~- Cut support wait by half~# Numbers~- 4.2M revenue~- 18% growth~- 96% retention~# What slipped~- Mobile app delay~- Hiring two roles behind~# Next quarter~- Launch mobile~- Fill open roles~- Enter two new regions~# Thank you~- Questions welcome'],
  ['Business', 'Weekly update', 'Team status in five slides', 'ocean', 'fade', 'fade', '# Weekly update~- Week 52~# Wins~- Fixed the login bug~- Onboarded three clients~# In progress~- New dashboard at 70%~- Contract review~# Blocked~- Waiting on legal sign-off~# Next week~- Ship the dashboard~- Plan January~# Thank you~- Ping me with questions'],
  ['Business', 'Project kickoff', 'Align the team on day one', 'matcha', 'cover', 'fromleft', '# Project kickoff~- Why we are here~# Goal~- Launch the new site by March~# Scope~- Home, pricing, blog~- Checkout and account~- Leave mobile app for later~# Timeline~- 2 weeks design~- 4 weeks build~- 2 weeks test~# Who does what~- Maya leads design~- Dev builds~- Sam runs tests~# Thank you~- First sync is Monday'],
  ['Business', 'Company profile', 'Who you are in five slides', 'sand', 'fade', 'rise', '# About us~- Building better tools since 2015~# What we do~- Software for small teams~- Support that answers fast~- Plans that stay fair~# By the numbers~- 9 years~- 40 people~- 12k customers~# What we believe~> Good tools get out of your way.~# Thank you~- hello@example.com'],
  ['Business', 'Sales proposal', 'Win the deal', 'ink', 'push', 'fromright', '# Proposal for Acme~- Prepared for the Acme team~# Where you are today~- Reports take two days~- Data sits in five tools~- Nobody trusts the numbers~# What we propose~- One shared workspace~- Live dashboards~- Weekly check-ins~# Results you can expect~- 60% faster reports~- 30 hours saved a week~- 1 source of truth~# Investment~- 3 phases over 12 weeks~# Thank you~- Let us talk Tuesday'],
  ['Business', 'Business plan', 'Idea to numbers', 'sunset', 'cards', 'rise', '# Business plan~- Fresh Bowl Cafe~# The idea~- Healthy lunch in ten minutes~- Made in front of you~# Customers~- Office workers~- Students~- Gym crowd~# Money~- 9 average bill~- 220 bowls a day~- 18 months to break even~# Plan~- Month 1 open~- Month 6 second counter~- Year 2 first franchise~# Thank you~- Questions?'],
  ['Business', 'Meeting agenda', 'Keep it on time', 'cotton', 'fade', 'fade', '# Team meeting~- Thursday, 10 am~# Agenda~- Last week recap~- Project updates~- Decisions needed~- Open floor~# Decisions~- Pick the launch date~- Approve the budget~# Actions~- Owner and date for each~# Thank you~- Notes go out today'],
  ['Business', 'Annual report', 'A year in review', 'blackgold', 'dissolve', 'blurin', '# Year in review~- 2026~# The year~- Our biggest year yet~- Three new offices~- Two awards~# Results~- 12M revenue~- 35% growth~- 4.8 rating~# People~- 40 became 72~- Zero regretted exits~# 2027~- Go global~- Make it greener~- Keep it fun~# Thank you~- See you next year'],
  ['Business', 'Training course', 'Teach a skill step by step', 'forest', 'push', 'rise', '# Intro to safety~- Training for new staff~# Why it matters~- Most accidents are avoidable~- Five minutes of care saves weeks~# Three rules~- Look before you move~- Report what looks wrong~- Ask when unsure~# Quick check~- Which exit is closest?~- Who do you call first?~# Remember~> Safe is the only way to finish the job.~# Thank you~- Quiz is on the next page'],
  ['School', 'Class project', 'Explain a topic clearly', 'bubblegum', 'pop', 'pop', '# My topic~- A project by me~# Why it matters~- It affects everyday life~- People often get it wrong~# Key facts~- Fact one in plain words~- Fact two with an example~- Fact three to remember~# What I learned~- The big idea~- One surprise~# Thank you~- Any questions?'],
  ['School', 'Science report', 'Question, test, result', 'mint', 'push', 'rise', '# Does light change how plants grow?~- Science fair project~# Question~- Do plants grow taller with more light?~# Plan~- Three plants, three light levels~- Water the same each day~- Measure every Monday~# Results~- 12 cm~- 8 cm~- 3 cm~# What it means~- More light, more growth~- Too little light stunts plants~# Thank you~- Questions?'],
  ['School', 'Book report', 'Tell people why to read it', 'sakura', 'fade', 'fade', '# The book I read~- By a great author~# Story in short~- A kid finds a map~- The map leads somewhere unexpected~- Friends make it harder and better~# Favourite part~> The moment the door finally opened.~# Why read it~- Fast and funny~- Makes you think~- Great ending~# Thank you~- Rating five stars'],
  ['School', 'History lesson', 'Timeline and big ideas', 'retro', 'cover', 'fromleft', '# The Industrial Revolution~- 1760 to 1840~# Before~- Farms and small workshops~- Goods made by hand~# What changed~- Steam engines~- Factories~- Railways~# Impact~- 1760 first mills~- 1830 first railway~- 1840 cities doubled~# Why it still matters~> Everything we make today started here.~# Thank you~- Questions?'],
  ['School', 'Study notes', 'Revise one chapter', 'sand', 'fade', 'fade', '# Chapter notes~- Revision deck~# Big ideas~- Idea one in my own words~- Idea two with a diagram~# Remember this~> The one line that explains it all.~# Practice~- Three questions to try~- Check your answers~# Thank you~- Good luck'],
  ['School', 'Language lesson', 'Words and phrases', 'lemon', 'flip', 'pop', '# Spanish basics~- Lesson one~# Greetings~- Hola, hello~- Buenos dias, good morning~- Adios, goodbye~# Numbers~- 1 uno~- 2 dos~- 3 tres~# Try it~- Say hello to a friend~- Count to ten~# Thank you~- Hasta luego'],
  ['School', 'Math concepts', 'Make numbers click', 'denim', 'zoom', 'zoom', '# Fractions made easy~- A quick guide~# What is a fraction~- A part of a whole~- Top is how many~- Bottom is how many in total~# Examples~- 1/2 half a pizza~- 1/4 one slice of four~- 3/4 most of it~# Try this~- Which is bigger, 1/2 or 1/3?~# Remember~> Same pieces, same size.~# Thank you~- Practice sheet next'],
  ['School', 'Thesis defence', 'Present your research', 'plum', 'fade', 'blurin', '# Thesis title~- Name, degree, advisor~# Research question~- What problem does this solve?~# Method~- Collected 400 responses~- Compared two models~- Tested on new data~# Findings~- 86% accuracy~- 2.1x faster~- 3 limits found~# Contribution~- A clearer way to measure it~- Open data for others~# Thank you~- Questions welcome'],
  ['School', 'Career day', 'What I want to be', 'bubblegum', 'pop', 'jelly', '# When I grow up~- A job I would love~# The job~- Game designer~- Builds worlds people play in~# What it takes~- Art and code~- Teamwork~- Never giving up~# My plan~- Learn to draw~- Learn to code~- Make a tiny game~# Thank you~- Want to play?'],
  ['School', 'Teacher welcome', 'First day of class', 'cotton', 'fade', 'rise', '# Welcome back~- Room 12~# This year~- Learn new things~- Be kind~- Ask lots of questions~# How we work~- Daily reading~- Weekly project~- Friday games~# Rules~> Be kind, be curious, be on time.~# Thank you~- Glad you are here'],
  ['Social', 'Weekend recap', 'Three moments, one swipe each', 'vapor', 'swipeup', 'rise', '# Weekend recap~- Three moments~# Saturday~- Beach, sun and snacks~# Sunday~- Movie night with friends~# Thank you~- See you next time'],
  ['Social', 'Photo dump', 'Memories, one slide each', 'y2k', 'swipeup', 'pop', '# Photo dump~- Summer edit~# Beach day~- Sun, waves, sandy shoes~# Night out~- Lights, music, dancing~# Road trip~- Snacks and sing alongs~# Thank you~- More soon'],
  ['Social', 'Get to know me', 'Share your vibe', 'bubblegum', 'pop', 'jelly', '# Hi, I am Alex~- Nice to meet you~# Things I love~- Music at full volume~- Pizza on Fridays~- Long walks with friends~# Fun facts~- 3 pets~- 12 countries~- 1 hidden talent~# My goals~- Learn guitar~- Run a 10k~- Travel more~# Thank you~- Say hi anytime'],
  ['Social', 'Playlist share', 'Songs for every mood', 'cosmos', 'glitch', 'glowfx', '# My playlist~- Songs on repeat~# Morning~- Soft pop to wake up~- Coffee and sunshine~# Gym~- Fast beats~- No skips~# Late night~- Slow, dreamy, a bit sad~# Thank you~- Add yours'],
  ['Social', 'Travel diary', 'Places, food, moments', 'forest', 'cover', 'fromleft', '# Trip to Goa~- Five days~# Day one~- Sunrise at the beach~- Fish thali for lunch~# Day three~- Old town walk~- Sunset boat ride~# Best bits~- 5 days~- 12 meals~- 400 photos~# Thank you~- Where next?'],
  ['Social', 'Friend group news', 'Announce something fun', 'mango', 'pop', 'tada', '# Big news~- You heard it here first~# What is happening~- A group trip~- Next month~- Everyone is in~# Plan~- Pick the place~- Book the stay~- Make a playlist~# Thank you~- Vote in the chat'],
  ['Social', 'Birthday memories', 'Celebrate someone special', 'bubblegum', 'heart', 'tada', '# Happy birthday~- To the one and only~# Why you are great~- Kind to everyone~- Always up for fun~- Best snack sharer~# Memories~- 10 years of friends~- 100 laughs~- 1 great party~# Thank you~- Here is to more'],
  ['Social', 'Gaming squad', 'Rank, loadouts, plans', 'terminal', 'glitch', 'glitchin', '# Squad stats~- Season 4~# Roster~- Ace on lead~- Maya on support~- Rohan on snipe~# Stats~- 312 wins~- 2.4 KD~- 14 streak~# Plan~- Practice at 8~- Scrim on Friday~- Tourney on Sunday~# Thank you~- GG'],
  ['Social', 'Club intro', 'Get people to join', 'y2k', 'pop', 'pop', '# Join our club~- Open to everyone~# What we do~- Meet every Friday~- Make cool stuff~- Go on trips~# Why join~- New friends~- New skills~- Zero stress~# How~- Fill the form~- Show up~# Thank you~- See you Friday'],
  ['Social', 'Fan page', 'Celebrate what you love', 'plum', 'dissolve', 'floaty', '# All about my favourite show~- Fan deck~# The story~- A team saves the world~- Friends become family~# Best characters~- The funny one~- The clever one~- The brave one~# Best moments~- Season finale~- The big reveal~# Thank you~- Watch it with me'],
  ['Events', 'Party invite', 'Animated invite for friends', 'mango', 'pop', 'tada', '# You are invited!~- Saturday, 7 pm~# The plan~- Music and snacks~- Games after dark~- Bring a friend~# Where~- My place, the green door~# Thank you~- RSVP by Thursday'],
  ['Events', 'Wedding story', 'Our day, our way', 'sakura', 'fade', 'fade', '# Anna and Dev~- Saturday, 14 March~# Our story~- Met at a bookshop~- Three years later, a yes~# The day~- 4 pm Ceremony~- 6 pm Dinner~- 8 pm Dance~# Details~> Come as you are, bring joy.~# Thank you~- Reply by 1 February'],
  ['Events', 'Conference talk', 'One big idea, clear slides', 'cosmos', 'dissolve', 'blurin', '# The talk title~- Name, role, company~# Why now~- Everything is changing~- Tools got faster~- Users got pickier~# The idea~- Do less, better~- Show the point first~- End with one action~# Results~- 3x engagement~- 40% faster~- 90% happier~# Takeaway~> One idea, told well, beats ten told fast.~# Thank you~- Find me after the talk'],
  ['Events', 'Webinar', 'Teach live', 'ocean', 'push', 'rise', '# Webinar welcome~- Today we learn something useful~# Agenda~- 5 min intro~- 20 min demo~- 10 min questions~# Key point~- Start small~- Measure~- Improve~# Offer~- 20% off for attendees~# Thank you~- Slides sent after'],
  ['Events', 'Festival plan', 'Run a campus fest', 'sunset', 'cube', 'pop', '# Fest 2027~- Three days of fun~# Day one~- Opening and music~- Food stalls~# Day two~- Contests and talent show~- Robot battle~# Day three~- Finals and prizes~- Closing concert~# Numbers~- 3 days~- 40 stalls~- 5k guests~# Thank you~- Volunteers needed'],
  ['Events', 'Award night', 'Celebrate winners', 'blackgold', 'curtain', 'tada', '# Award night~- Honouring our best~# This year~- 40 nominees~- 6 categories~- 1 great room~# Categories~- Best team~- Best idea~- Best newcomer~# Thank you~- Congratulations all'],
  ['Events', 'Farewell', 'Say thanks and goodbye', 'ice', 'fade', 'fade', '# Thank you, Sam~- Your last day~# What you gave us~- Great ideas~- Endless patience~- Terrible puns~# Memories~> We will miss the Friday cake.~# Thank you~- Stay in touch'],
  ['Creative', 'Portfolio', 'Show your best work', 'ink', 'cube', 'rise', '# Maya Rao~- Designer and illustrator~# About~- Ten years of bold, playful work~# Selected work~- Brand for a coffee shop~- App for a bank~- Posters for a festival~# Process~- Listen~- Sketch~- Refine~# Results~- 40 projects~- 25 clients~- 8 awards~# Thank you~- maya@example.com'],
  ['Creative', 'Moodboard', 'Colours, vibes, feelings', 'plum', 'dissolve', 'floaty', '# Mood board~- Spring collection~# Feeling~- Soft, dreamy, bright~# Colours~- Peach and pink~- Sea blue~- Warm cream~# Textures~- Silk~- Paper~- Glass~# Thank you~- More ideas soon'],
  ['Creative', 'Brand guide', 'Logo, colours, voice', 'brutal', 'wipe', 'pop', '# Brand guide~- Bold, simple, friendly~# Logo~- Keep clear space~- Do not stretch~- Use on light or dark~# Voice~- Short sentences~- Plain words~- Friendly tone~# Rules~> If it feels like us, it is right.~# Thank you~- brand@example.com'],
  ['Creative', 'Short story', 'Tell a tale', 'sand', 'fade', 'fade', '# The lighthouse~- A short story~# Chapter one~- A girl lived by the sea~- Every night she kept a light~# Chapter two~- One night, a boat came~- It had no lights at all~# Ending~> Her light brought them home.~# Thank you~- The end'],
  ['Creative', 'Comic style', 'Loud, bright, fun', 'brutal', 'pop', 'pop', '# Super idea!~- A comic deck~# The hero~- Fast and funny~- Always hungry~# The trouble~- A villain with bad jokes~# The finish~- Good wins, snacks for all~# Thank you~- To be continued'],
  ['Life', 'Study plan', 'Plan your week', 'matcha', 'push', 'rise', '# My study plan~- Exam week~# Daily~- 2 hours maths~- 1 hour reading~- 30 minutes revision~# Breaks~- Walk~- Snack~- Sleep~# Goals~- 90% in maths~- Finish all notes~- Rest well~# Thank you~- I can do this'],
  ['Life', 'Goal setting', 'Plan the year', 'aurora', 'dissolve', 'rise', '# My goals~- Next 12 months~# Health~- Move daily~- Sleep early~# Money~- Save every month~- Pay off one debt~# Learning~- Read 24 books~- Learn one new skill~# Habits~- 7 am wake up~- 10 minutes of quiet~- 1 hour of focus~# Thank you~- Start today'],
  ['Life', 'Fitness plan', 'Train with a schedule', 'lemon', 'zoom', 'pulse', '# 12 week plan~- Get stronger~# Week by week~- Weeks 1-4 build the habit~- Weeks 5-8 add weight~- Weeks 9-12 push~# Food~- Protein at each meal~- Water all day~- Treats on Sundays~# Targets~- 4 days a week~- 5 kg stronger~- 1 big goal~# Thank you~- Keep going'],
  ['Life', 'Recipe deck', 'Cook along', 'sunset', 'cover', 'fromleft', '# Tomato pasta~- 20 minutes~# You need~- Pasta~- Tomatoes~- Garlic and basil~# Steps~- Boil the pasta~- Cook the sauce~- Mix and serve~# Tip~> Save a cup of pasta water.~# Thank you~- Enjoy'],
  ['Life', 'Home move', 'Plan the big move', 'mint', 'push', 'rise', '# Moving day~- New home, new start~# Before~- Pack by room~- Label every box~- Book movers~# On the day~- Keys and bags first~- Check the truck~# After~- Unpack the kitchen first~- Meet the neighbours~# Thank you~- Housewarming soon'],
  ['Marketing', 'Marketing plan', 'Goals, channels, budget', 'slate', 'push', 'rise', '# Marketing plan~- Next quarter~# Goal~- Reach 50k new people~# Channels~- Short videos~- Email~- Partners~# Budget~- 40% video~- 30% email~- 30% partners~# Results to track~- 50k reach~- 4% sign up~- 2k customers~# Thank you~- Review monthly'],
  ['Marketing', 'Social media report', 'What worked this month', 'y2k', 'pop', 'pop', '# Social report~- May~# Best posts~- Behind the scenes reel~- Customer story~- Quick tips~# Growth~- 12k followers~- 6.8% engagement~- 340 comments~# Next month~- More video~- More replies~# Thank you~- Questions?'],
  ['Marketing', 'Case study', 'Prove it worked', 'ocean', 'fade', 'rise', '# Case study~- How Acme grew 3x~# Challenge~- Slow sales~- Low trust~# What we did~- Clear pricing~- Fast demos~- Real stories~# Result~- 3x sales~- 40% lower cost~- 90 day payback~# Quote~> It changed how we sell.~# Thank you~- Want the same?'],
  ['Marketing', 'Pricing page', 'Plans in a clear table', 'aurora', 'cards', 'pop', '# Plans~- Simple pricing~# Free~- 3 projects~- Basic tools~# Pro~- Unlimited projects~- Priority help~- 9 a month~# Team~- Shared space~- Admin tools~- 6 a seat~# Thank you~- Start free'],
  ['Marketing', 'Newsletter', 'Share news with style', 'ice', 'fade', 'fade', '# This month~- News and notes~# Big news~- We launched a new tool~- We hired three people~# Tips~- Work in short bursts~- Write it down~# Next~- Free workshop~- Big sale~# Thank you~- See you next month'],
  ['Marketing', 'Event promo', 'Make people show up', 'neon', 'zoom', 'tada', '# Live this Friday~- Do not miss it~# Why come~- Big announcements~- Free gifts~- Meet the team~# When and where~- Friday, 6 pm~- City Hall~# Thank you~- Bring a friend'],
];
export const FLAGSHIP: Tpl[] = R.map(([cat, name, blurb, theme, tx, an, o], i) => ({ id: 't' + i, cat, name, blurb, theme, tx, an, outline: o.split('~').join('\n') }));
/** 56 flagship decks + the big professional catalog (3 design variants per content pack). */
export const TEMPLATES: Tpl[] = [...FLAGSHIP, ...catalogTemplates()];


/** Curated hero illustration per template: relevant, and unique across the gallery. */
const HEROES: Record<string, string> = {
  'Startup pitch': 'rocket', 'Seed investor deck': 'gem', 'Product launch': 'sparkles', 'Demo day': 'laptop',
  'Quarterly review': 'growth', 'Weekly update': 'clock', 'Project kickoff': 'target', 'Company profile': 'globe2',
  'Sales proposal': 'handshake', 'Business plan': 'bulb', 'Meeting agenda': 'calendar2', 'Annual report': 'crown',
  'Training course': 'shield', 'Class project': 'book', 'Science report': 'microscope', 'Book report': 'bookopen',
  'History lesson': 'globe', 'Study notes': 'pencil', 'Language lesson': 'chat', 'Math concepts': 'puzzle',
  'Thesis defence': 'ruler', 'Career day': 'star', 'Teacher welcome': 'sun', 'Weekend recap': 'coffee',
  'Photo dump': 'camera2', 'Get to know me': 'ghost', 'Playlist share': 'dj', 'Travel diary': 'plane',
  'Friend group news': 'megaphone', 'Birthday memories': 'cake', 'Gaming squad': 'gamepad', 'Club intro': 'balloon',
  'Fan page': 'tv', 'Party invite': 'ticket2', 'Wedding story': 'rings', 'Conference talk': 'mic',
  'Webinar': 'camera', 'Festival plan': 'headphones', 'Award night': 'trophy', 'Farewell': 'heart',
  'Portfolio': 'paint', 'Moodboard': 'flower', 'Brand guide': 'check', 'Short story': 'moon',
  'Comic style': 'fire', 'Study plan': 'checklist', 'Goal setting': 'mountain', 'Fitness plan': 'dumbbell',
  'Recipe deck': 'pizza', 'Home move': 'house', 'Marketing plan': 'funnel2', 'Social media report': 'chart',
  'Case study': 'medal', 'Pricing page': 'gift', 'Newsletter': 'mail', 'Event promo': 'stage2',
};

export interface Look { title: number; kit: number; style: string; hero: string; flavor: number }
/** Every template gets its own mix: curated hero, unique theme/decoration pairing, own illustration style. */
export const LOOKS: Look[] = (() => {
  const usedKit = new Set<string>(), usedHero = new Set<string>();
  return TEMPLATES.map((t, i) => {
    if (t.hero) return { title: i % 5, kit: t.kit ?? 0, style: t.style ?? 'line', hero: t.hero, flavor: i % 4 };
    let kit = (i * 7) % KITS.length; while (usedKit.has(t.theme + kit)) kit = (kit + 1) % KITS.length; usedKit.add(t.theme + kit);
    const words = new Set((t.name + ' ' + t.blurb + ' ' + t.cat + ' ' + t.outline.slice(0, 160)).toLowerCase().match(/[a-z]{3,}/g) ?? []);
    let best = HEROES[t.name] && !usedHero.has(HEROES[t.name]) ? HEROES[t.name]! : '', bs = -1;
    if (!best) for (const il of ILLUSTRATIONS) { if (usedHero.has(il.id)) continue; const tags = (il.tags + ' ' + il.name.toLowerCase()).split(' '); let sc = 0; for (const w of words) if (tags.includes(w)) sc++; if (sc > bs) { bs = sc; best = il.id; } }
    usedHero.add(best);
    return { title: (i * 3 + Math.floor(i / 5)) % 5, kit, style: ILL_STYLES[(i * 5) % ILL_STYLES.length]!.id, hero: best, flavor: i % 4 };
  });
})();

/** The three inside slides a gallery card shows. They vary, so lookalike templates do not show the same insides. */
export const cardSlides = (t: Tpl, count: number) => { const seed = [...t.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3; return [1 + seed, 3 + seed, count - 2 === 3 + seed ? 4 : count - 2]; };
/** The ready-made picture of a card (cover on top, the three inside slides below), made by scripts/template-pictures.mjs. */
export const cardPicture = (t: Tpl) => `/tpl/${t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`;

/** Builds a template deck from its flagship design concept: unique cover, purpose-built
 *  slide types, layered illustration scene, staggered entrances, theme-token colours. */
export function deckFromTemplate(t: Tpl): Deck {
  const look = LOOKS[TEMPLATES.indexOf(t)]!;
  return designDeck(t, look);
}
