// Detailed ready-to-use deep-dive slides for every flagship template.
// Each template adds two or three of these before its closing slide, taking every
// deck to 7-8 fully designed pages. Kinds map to compositions in designs.ts.
export interface ExtraSlide { kind: string; title: string; items: string[] }
export const EXTRA_SLIDES: Record<string, ExtraSlide[]> = {
  "Startup pitch": [
    {
      "kind": "grid2",
      "title": "Market Opportunity",
      "items": [
        "Total addressable market: $48B globally, growing 14% per year as teams move manual workflows online",
        "Serviceable market: 2.1M small and mid-size companies in North America and Europe spending $6,000+ per year on tools like ours",
        "Beachhead segment: 180,000 operations teams with 20 to 200 staff, reachable through partnerships and app marketplaces",
        "Why now: remote work, AI automation, and rising labour costs have made the old spreadsheet process untenable"
      ]
    },
    {
      "kind": "ledger",
      "title": "Business Model",
      "items": [
        "Starter plan at $29 per user per month for teams up to 10, Pro at $59 with automation and integrations",
        "Enterprise tier from $1,499 per month with SSO, audit logs, dedicated support, and custom data retention",
        "Land and expand: average account grows from 8 seats to 34 seats within 12 months, lifting revenue per customer 3.8x",
        "Gross margin of 82% at current scale, with payment processing and cloud hosting as the main variable costs"
      ]
    }
  ],
  "Seed investor deck": [
    {
      "kind": "grid2",
      "title": "Traction So Far",
      "items": [
        "Launched 9 months ago and now at $42,000 monthly recurring revenue, growing 18% month over month for 6 straight months",
        "1,240 paying customers with 91% monthly retention and a net promoter score of 57 from 412 responses",
        "Waitlist of 8,600 signups from product launches, partnerships, and word of mouth with zero paid advertising so far",
        "Two enterprise pilots signed at $2,500 per month each, both scheduled to convert to annual contracts next quarter"
      ]
    },
    {
      "kind": "ledger",
      "title": "Use of Funds",
      "items": [
        "Raising $1.5M seed to fund 18 months of runway at a planned burn of $78,000 per month",
        "45% product and engineering: hire 3 engineers and 1 designer to ship the automation and mobile roadmap",
        "30% go-to-market: first growth hire, content and partnerships budget, and conference presence at 4 key events",
        "25% operations and buffer: customer support coverage, compliance work, and 3 months of contingency reserve"
      ]
    }
  ],
  "Product launch": [
    {
      "kind": "artstack",
      "title": "Who This Is For",
      "items": [
        "Built for busy team leads who lose 5+ hours a week chasing updates across email, chat, and spreadsheets",
        "Ideal first users: teams of 5 to 50 people running weekly projects with deadlines that slip quietly",
        "Not a fit yet for highly regulated workflows needing on-premise hosting, which arrives later this year",
        "Early access users reported saving an average of 3.2 hours per person in the first two weeks of use"
      ]
    },
    {
      "kind": "journey",
      "title": "Launch Timeline and Channels",
      "items": [
        "Week 1: waitlist opens with a 60-second demo video, founder posts, and outreach to 40 community partners",
        "Week 2: live launch event on Thursday at 11am ET with a walkthrough, customer story, and open Q and A",
        "Weeks 3 to 4: tutorial series, template gallery, and a referral offer giving both sides one month free",
        "Launch goal: 2,000 signups, 300 activated workspaces, and coverage in 5 industry newsletters"
      ]
    }
  ],
  "Demo day": [
    {
      "kind": "journey",
      "title": "Live Demo Flow",
      "items": [
        "Minute 0 to 1: show the painful before state, a messy inbox and a spreadsheet last updated 11 days ago",
        "Minute 1 to 3: create a project from a template, assign owners, and watch deadlines and reminders set themselves",
        "Minute 3 to 4: trigger the automation live and show the weekly summary landing in Slack without manual work",
        "Minute 4 to 5: close on the dashboard, where a manager sees every at-risk project in a single view"
      ]
    },
    {
      "kind": "spotlight",
      "title": "The Ask and Next Steps",
      "items": [
        "Raising a $750,000 pre-seed round to hire 2 engineers and reach public launch in 5 months",
        "Looking for introductions to operations leaders at companies with 50 to 500 employees for pilot programs",
        "Also hiring a founding designer who loves turning complex workflows into simple, calm interfaces",
        "Talk to us after the session or book a 20-minute call this week at the link on the final slide"
      ]
    }
  ],
  "Quarterly review": [
    {
      "kind": "compare",
      "title": "Wins and Misses",
      "items": [
        "Win: launched the new onboarding flow and activation rose from 34% to 47% of new signups",
        "Win: enterprise pipeline grew to 26 qualified opportunities worth $1.9M in potential annual revenue",
        "Miss: mobile app release slipped by 5 weeks after app store review and a late performance issue",
        "Miss: support response time rose to 9 hours at peak, above our 4-hour target, now fixed with 2 new hires"
      ]
    },
    {
      "kind": "ledger",
      "title": "Key Metrics vs Target",
      "items": [
        "Revenue: $1.24M for the quarter against a $1.15M target, up 22% on the previous quarter",
        "Customer retention: 94% logo retention and 108% net revenue retention, both ahead of plan",
        "New customers: 612 added against a target of 550, with paid channels delivering 38% of signups",
        "Burn and runway: net burn of $210,000 for the quarter, leaving 16 months of runway at current spend"
      ]
    }
  ],
  "Weekly update": [
    {
      "kind": "checklist",
      "title": "Shipped This Week",
      "items": [
        "Released saved filters and bulk edit for project lists, requested by 214 customers in feedback this year",
        "Fixed 17 bugs including the calendar sync issue affecting Outlook users since last Tuesday",
        "Published 2 help articles and a 3-minute video covering the new automation builder",
        "Completed security review for the Salesforce integration, now in final testing with 6 pilot accounts"
      ]
    },
    {
      "kind": "alert",
      "title": "Blockers and Help Needed",
      "items": [
        "Blocked on design approval for the new billing page, need a decision by Wednesday to hold the release date",
        "Waiting on legal review of the data processing agreement for 2 enterprise deals closing this month",
        "Need 5 customer volunteers for 30-minute interviews about reporting, especially teams over 50 people",
        "Hiring update: senior engineer role has 3 finalists, please share referrals before Friday if you know someone great"
      ]
    }
  ],
  "Project kickoff": [
    {
      "kind": "ledger",
      "title": "Scope and Deliverables",
      "items": [
        "In scope: redesign of the checkout flow across web and mobile, including payment, confirmation, and receipts",
        "Deliverables: research summary, clickable prototype, final designs, built pages, and an analytics dashboard",
        "Out of scope for this phase: loyalty program, gift cards, and changes to the underlying payment provider",
        "Success means checkout completion up from 61% to 72% and support tickets about payment down by a third"
      ]
    },
    {
      "kind": "grid2",
      "title": "Roles, Risks and Decisions",
      "items": [
        "Owner: product manager for scope and decisions, design lead for experience, tech lead for build and release",
        "Top risk: payment provider sandbox limits testing, mitigated by booking test windows in week 1",
        "Decision needed today: keep guest checkout as the default or push account creation earlier in the flow",
        "Weekly standup Mondays at 9:30am, async updates in the project channel, decisions logged in the shared doc"
      ]
    }
  ],
  "Company profile": [
    {
      "kind": "artstack",
      "title": "What We Do and Who We Serve",
      "items": [
        "We help mid-size retailers turn scattered customer data into campaigns that actually convert",
        "Core services: data cleanup and migration, email and SMS automation, and monthly performance reporting",
        "Typical clients: ecommerce and retail brands doing $2M to $50M in annual revenue with lean marketing teams",
        "Engagements start with a 2-week audit for $4,500, credited in full toward any project that follows"
      ]
    },
    {
      "kind": "grid2",
      "title": "Track Record in Numbers",
      "items": [
        "Founded in 2016, now a team of 38 specialists across strategy, design, engineering, and analytics",
        "Delivered 240+ projects for 130 clients in 14 countries, with 87% of clients returning for a second engagement",
        "Average client sees a 31% lift in repeat purchase revenue within 6 months of launch",
        "Recognised as a top partner by 3 major platforms, with certified specialists on every account team"
      ]
    },
    {
      "kind": "checklist",
      "title": "Why Clients Choose Us",
      "items": [
        "Senior people on every project, no hand-off to juniors after the sales call",
        "Fixed-fee proposals with clear milestones, so budgets never drift without approval",
        "Weekly reporting in plain language: what we did, what it earned, and what happens next",
        "References available from 5 current clients in retail, fashion, and home goods on request"
      ]
    }
  ],
  "Sales proposal": [
    {
      "kind": "ledger",
      "title": "Investment and Packages",
      "items": [
        "Essential package: $950 per month covering setup, 2 campaigns, and monthly reporting for small teams",
        "Growth package: $1,850 per month adding automation flows, A/B testing, and a dedicated strategist",
        "Scale package: $3,400 per month with unlimited campaign requests and same-day support response",
        "One-time onboarding fee of $750 waived if you sign by the end of this month, no long-term lock-in"
      ]
    },
    {
      "kind": "journey",
      "title": "Implementation Plan",
      "items": [
        "Week 1: kickoff call, access to your accounts, and audit of current performance and customer data",
        "Weeks 2 to 3: build the first campaigns and automation flows, reviewed with you before anything sends",
        "Week 4: launch, monitor daily, and fix anything that underperforms in the first sends",
        "Ongoing: fortnightly check-in calls and a monthly report tying spend directly to revenue earned"
      ]
    }
  ],
  "Business plan": [
    {
      "kind": "spotlight",
      "title": "Market and Competition",
      "items": [
        "Target market of 64,000 independent clinics in our launch region, spending an average of $9,600 per year on scheduling tools",
        "Main competitors are two legacy platforms with slow interfaces and a patchwork of spreadsheets and phone bookings",
        "Our edge: setup in under a day, pricing 40% below incumbents, and support from people who know clinic workflows",
        "Market growth of 11% per year driven by staff shortages and patient demand for online booking"
      ]
    },
    {
      "kind": "ledger",
      "title": "Revenue Forecast",
      "items": [
        "Year 1: 400 customers at $249 per month average, reaching $1.2M annual recurring revenue by month 12",
        "Year 2: 1,500 customers plus a payments add-on at 1.2% of processed volume, taking revenue to $5.1M",
        "Year 3: expansion into 2 adjacent segments and a premium tier lifting average revenue per customer to $380",
        "Break-even projected in month 20, assuming churn stays below 2.5% per month and hiring follows plan"
      ]
    }
  ],
  "Meeting agenda": [
    {
      "kind": "agenda",
      "title": "Decisions Needed Today",
      "items": [
        "Approve the Q3 budget of $420,000, including the $60,000 increase for customer support hiring",
        "Choose between launching the mobile app in August with fewer features or September with offline mode",
        "Confirm pricing for the new enterprise tier: $1,499 per month flat or per-seat with a 50-seat minimum",
        "Decide who owns the partnership outreach to the 12 accounts on the target list"
      ]
    },
    {
      "kind": "ledger",
      "title": "Pre-Read and Context",
      "items": [
        "Please skim the 4-page metrics pack before the meeting, especially retention and support response times",
        "Customer feedback summary from 38 interviews is in the shared doc, top theme is reporting flexibility",
        "Finance note: runway is 16 months at current burn, 13 months if the full hiring plan is approved",
        "Last meeting actions: 7 of 9 completed, the 2 open items are flagged on page 2 of the pack"
      ]
    },
    {
      "kind": "checklist",
      "title": "Owners and Follow-Ups",
      "items": [
        "Every decision gets a named owner and a date before we leave the room, no orphan action items",
        "Notes and decisions posted to the team channel within 2 hours of the meeting ending",
        "Progress check on today actions at the start of next week session, 10 minutes maximum",
        "Parking lot: topics that need a separate session get scheduled within 48 hours, not debated here"
      ]
    }
  ],
  "Annual report": [
    {
      "kind": "grid2",
      "title": "Year in Numbers",
      "items": [
        "Revenue grew 34% to $8.6M, with recurring revenue now making up 78% of the total",
        "Served 3,240 customers across 22 countries and processed 1.1M transactions on the platform",
        "Team grew from 41 to 63 people, with 52% of roles filled through employee referrals",
        "Customer satisfaction held at 96% and net promoter score rose from 48 to 59"
      ]
    },
    {
      "kind": "journey",
      "title": "Highlights by Quarter",
      "items": [
        "Q1: launched the automation suite, adopted by 61% of active accounts within 90 days",
        "Q2: opened a second office and signed our largest customer to date at $420,000 per year",
        "Q3: shipped mobile apps for iOS and Android, now 38% of daily active usage",
        "Q4: achieved SOC 2 Type II and carbon-neutral operations across all offices and cloud hosting"
      ]
    }
  ],
  "Training course": [
    {
      "kind": "artstack",
      "title": "Real-World Scenario",
      "items": [
        "Meet Priya, a support lead whose team handles 900 tickets a week with a 14-hour average first response",
        "Her challenge: repeat questions make up 45% of volume, but the help centre is outdated and hard to search",
        "In this exercise you will triage her queue, tag the top 5 repeat topics, and draft replies using the templates",
        "Success looks like first response under 4 hours and 30% of repeat questions answered by self-service"
      ]
    },
    {
      "kind": "checklist",
      "title": "Practice Checklist",
      "items": [
        "Before you start: open the sample workspace, the template library, and the scoring rubric in separate tabs",
        "Step 1: sort 30 sample tickets by urgency and topic, aiming for 90% agreement with the answer key",
        "Step 2: write replies for 5 tickets using the tone guide, each under 120 words with a clear next step",
        "Step 3: publish one help article from a repeat question and link it in your replies, then submit for review"
      ]
    }
  ],
  "Class project": [
    {
      "kind": "journey",
      "title": "Roles, timeline and ownership",
      "items": [
        "Research lead: Aarav gathered 12 sources by 4 March and checked every fact against two references",
        "Design lead: Meera built the model and slides, with a first draft ready for review on 7 March",
        "Presenter: Kabir rehearsed the 5 minute talk twice and timed each section to stay under 60 seconds",
        "Shared deadline: final file uploaded by 6 pm on 10 March, one day before the classroom presentation"
      ]
    },
    {
      "kind": "grid2",
      "title": "Evidence we collected",
      "items": [
        "Survey result: 68 of 90 students said they would use a refill station if it stood near the canteen",
        "Photo evidence: 6 labelled photos show litter hotspots before and after the clean-up drive",
        "Cost estimate: steel bottle station Rs 18,500, installation Rs 2,000 and monthly filter change Rs 450",
        "Expert input: school facility manager confirmed water pressure and drainage at the proposed site"
      ]
    },
    {
      "kind": "compare",
      "title": "What worked and what we would improve",
      "items": [
        "Worked well: dividing research, design and speaking roles kept every member accountable each week",
        "Challenge: our first survey had leading questions, so we rewrote it and collected responses again",
        "Improvement next time: start the prototype in week 1 instead of week 3 to leave time for testing",
        "Final reflection: small, measurable actions beat broad slogans when the goal is behaviour change"
      ]
    }
  ],
  "Science report": [
    {
      "kind": "table",
      "title": "Variables and controls",
      "items": [
        "Independent variable: amount of sunlight, set at 2, 4, 6 and 8 hours per day for four plant groups",
        "Dependent variable: stem height in centimetres, measured every Monday and Thursday for 3 weeks",
        "Controlled variables: same seed type, 200 ml water every second day, identical pots and soil mix",
        "Repeats: 5 plants per group, giving 20 plants in total and reducing the effect of one weak seedling"
      ]
    },
    {
      "kind": "ledger",
      "title": "Data table notes",
      "items": [
        "Average growth after 21 days: 4.2 cm at 2 hours, 7.8 cm at 4 hours, 11.5 cm at 6 hours, 10.9 cm at 8 hours",
        "Outlier: one plant in the 6 hour group reached 16 cm and was kept in the data with a footnote",
        "Pattern: growth rose steadily up to 6 hours, then levelled off, suggesting a saturation point",
        "Graph choice: line graph with sunlight hours on the x axis and mean height on the y axis, error bars shown"
      ]
    }
  ],
  "Book report": [
    {
      "kind": "chapters",
      "title": "Three scenes that drive the story",
      "items": [
        "Opening scene: the narrator finds a locked tin box under the floorboards and decides not to tell anyone",
        "Turning point: a letter inside the box reveals the family secret and changes how she sees her grandfather",
        "Climax: she returns the box during the village festival, choosing honesty over keeping the inheritance",
        "Closing image: the empty box sits on her desk as a reminder that truth can be carried lightly"
      ]
    },
    {
      "kind": "profile",
      "title": "Characters and how they change",
      "items": [
        "Protagonist: Anaya starts curious and secretive, then learns to ask direct questions and accept hard answers",
        "Grandfather: appears strict in early chapters, but his letters show fear, regret and quiet generosity",
        "Best friend Rohan: provides humour and loyalty, and challenges Anaya when she avoids the truth",
        "Relationship arc: trust between Anaya and her grandfather is rebuilt through conversation, not gifts"
      ]
    },
    {
      "kind": "ledger",
      "title": "Themes, style and recommendation",
      "items": [
        "Main theme: family secrets grow heavier the longer they stay hidden, even when intentions are kind",
        "Writing style: short chapters, diary entries and letters create pace and let two generations speak",
        "Favourite line to quote in class: page 142, the passage where Anaya decides to open the final letter",
        "Recommendation: ideal for readers aged 12 to 15 who enjoy mystery with emotional depth, 4.5 out of 5"
      ]
    }
  ],
  "History lesson": [
    {
      "kind": "journey",
      "title": "Timeline in context",
      "items": [
        "1757: Battle of Plassey gives the East India Company political control in Bengal",
        "1857: revolt spreads across northern India and leads to direct Crown rule in 1858",
        "1885: Indian National Congress founded in Bombay with 72 delegates at the first session",
        "1947: independence and Partition create India and Pakistan, with mass migration across new borders"
      ]
    },
    {
      "kind": "artstack",
      "title": "Reading primary sources",
      "items": [
        "Source A: a 1919 newspaper report - note the author, audience and words chosen to describe the crowd",
        "Source B: a freedom fighter memoir written in 1960 - valuable for memory, but shaped by hindsight",
        "Cross-check: compare dates, numbers and place names across at least two independent sources",
        "Class task: underline fact, circle opinion and write one question the source cannot answer"
      ]
    }
  ],
  "Study notes": [
    {
      "kind": "table",
      "title": "Core definitions to memorise",
      "items": [
        "Photosynthesis: process where green plants use sunlight, water and carbon dioxide to make glucose and oxygen",
        "Respiration: release of energy from glucose in cells, occurring in mitochondria in most organisms",
        "Transpiration: loss of water vapour from leaves through stomata, helping pull water up the stem",
        "Key contrast: photosynthesis stores energy; respiration releases energy for cell activities"
      ]
    },
    {
      "kind": "steps",
      "title": "Worked example, step by step",
      "items": [
        "Question: a leaf disc floats after 6 minutes in bright light but sinks in darkness - explain why",
        "Step 1: in light, photosynthesis produces oxygen bubbles that collect in the leaf tissue",
        "Step 2: oxygen increases buoyancy, so the disc rises; in darkness respiration uses oxygen instead",
        "Step 3: link back to the equation and state the limiting factor tested in the experiment"
      ]
    },
    {
      "kind": "alert",
      "title": "Common mistakes and revision checklist",
      "items": [
        "Mistake 1: writing that plants only respire at night - respiration happens all day and night",
        "Mistake 2: confusing transpiration with evaporation from soil; specify stomata in your answer",
        "Checklist: can you draw and label a leaf cross-section from memory in under 3 minutes?",
        "Self-test: 10 flashcards, 5 past-paper questions and one 25 minute timed summary before Friday"
      ]
    }
  ],
  "Language lesson": [
    {
      "kind": "table",
      "title": "Vocabulary in context",
      "items": [
        "Word 1: journey - noun, a long trip; example: The journey to Jaipur took six hours by train",
        "Word 2: arrive - verb, to reach a place; example: We arrive at school before 8 am every day",
        "Word 3: ticket - noun, proof of payment for travel; example: Keep your ticket until the journey ends",
        "Practice: match 8 new words to pictures, then write one personal sentence for each word"
      ]
    },
    {
      "kind": "spotlight",
      "title": "Grammar pattern: past simple",
      "items": [
        "Form: subject plus past verb - I visited, she watched, they travelled to Delhi last winter",
        "Regular verbs add ed: play becomes played, visit becomes visited, watch becomes watched",
        "Irregular verbs change form: go becomes went, see becomes saw, buy becomes bought",
        "Signal words: yesterday, last week, in 2024 and two days ago all point to past simple"
      ]
    },
    {
      "kind": "ledger",
      "title": "Practice dialogue and speaking task",
      "items": [
        "Partner A: Where did you go last holiday, and who did you travel with?",
        "Partner B: I went to Pune with my cousins. We visited a fort and ate misal pav",
        "Extension: add one detail about weather, one about food and one opinion using because",
        "Exit ticket: write 4 past simple sentences about your weekend before leaving class"
      ]
    }
  ],
  "Math concepts": [
    {
      "kind": "artstack",
      "title": "Visual model: balance method",
      "items": [
        "Think of the equation as a balance scale: whatever you do to one side, do to the other",
        "Removing 5 units from the left pan means removing 5 units from the right pan too",
        "Splitting 15 into 3 equal groups shows why division undoes multiplication by 3",
        "Drawing the model first helps when equations include brackets or fractions"
      ]
    },
    {
      "kind": "checklist",
      "title": "Practice questions with answers",
      "items": [
        "Q1: 2x plus 7 equals 19 - answer x equals 6; check by substitution before moving on",
        "Q2: 5x minus 10 equals 35 - answer x equals 9; add 10 first, then divide by 5",
        "Q3 challenge: 4 times bracket x plus 2 equals 36 - expand or divide first, answer x equals 7",
        "Common error: changing only one side of the equation; always write the operation on both sides"
      ]
    }
  ],
  "Thesis defence": [
    {
      "kind": "compare",
      "title": "Limitations and future work",
      "items": [
        "Limitation 1: cross-sectional data shows association, not causation, over time",
        "Limitation 2: self-reported income may be understated; future work could use verified records",
        "Future direction: longitudinal follow-up at 12 and 24 months to test whether effects persist",
        "Contribution: first dataset of this size for this population in the region, shared for replication"
      ]
    },
    {
      "kind": "qa",
      "title": "Anticipated committee questions",
      "items": [
        "Why this sample size? Power analysis indicated 196 responses for a medium effect at 80 percent power",
        "Why not a randomised trial? Cost, access and ethical constraints made it impractical in the timeframe",
        "What would you do differently? Pilot the questionnaire with 30 respondents instead of 12",
        "How does this extend prior work? It tests the model in a new cultural and income context"
      ]
    }
  ],
  "Career day": [
    {
      "kind": "calendar",
      "title": "A week in the role",
      "items": [
        "Monday: review client data, set priorities with the team and plan deliverables for the week",
        "Tuesday to Thursday: analysis, meetings and building models or designs with feedback rounds",
        "Friday: present findings to stakeholders, document decisions and hand over next steps",
        "Reality check: roughly 40 percent meetings, 40 percent focused work and 20 percent admin"
      ]
    },
    {
      "kind": "columns",
      "title": "Skills and qualifications that matter",
      "items": [
        "Technical: Excel and SQL for analyst roles, or Figma and prototyping for design roles",
        "Communication: explaining a complex result in 2 minutes to a non-specialist audience",
        "Qualifications: degree helps, but internships and a portfolio of 3 to 4 projects often decide interviews",
        "Certifications: useful when targeted, for example CFA Level 1 for finance or Google Data Analytics"
      ]
    },
    {
      "kind": "journey",
      "title": "Pathways and first next steps",
      "items": [
        "Entry routes: internships in year 2 or 3, graduate trainee programmes and freelance projects",
        "Salary range example: entry analyst roles in Mumbai commonly start around Rs 6 to 9 lakh per year",
        "This month: update your resume, message 2 professionals on LinkedIn and apply to 3 internships",
        "Long view: specialise after 2 years once you know which part of the work energises you most"
      ]
    }
  ],
  "Teacher welcome": [
    {
      "kind": "checklist",
      "title": "Classroom routines that help everyone",
      "items": [
        "Arrival: settle by 8:55 am, homework diary open on your desk and phones away in bags",
        "Questions: raise a hand or use the question parking lot board during independent work",
        "Group work: roles rotate weekly - facilitator, recorder, timekeeper and presenter",
        "End of lesson: 2 minute recap, pack up only after the summary slide is complete"
      ]
    },
    {
      "kind": "artstack",
      "title": "How to get help early",
      "items": [
        "Office hours: Tuesday and Thursday, 3:30 to 4:15 pm in Room 204, no appointment needed",
        "Email: expect a reply within one school day; include your class and the exact question",
        "Peer support: study buddies are assigned in week 2 and reviewed after the first test",
        "Rule of thumb: if you are stuck for more than 15 minutes, ask - that is part of learning"
      ]
    },
    {
      "kind": "ledger",
      "title": "Assessment and feedback",
      "items": [
        "Weighting: class tests 40 percent, project work 30 percent, homework and participation 30 percent",
        "Feedback turnaround: marked work returned within 7 days with one strength and one next step",
        "Redraft policy: one resubmission allowed per term if you act on feedback within a week",
        "First milestone: baseline quiz in week 1, ungraded, to plan support and extension groups"
      ]
    }
  ],
  "Weekend recap": [
    {
      "kind": "tracklist",
      "title": "Saturday, hour by hour",
      "items": [
        "9:00 AM — Slow coffee on the balcony, last slice of banana bread, and a playlist loud enough for the whole floor",
        "12:30 PM — Farmers market run: heirloom tomatoes, sourdough, sunflowers, and one very serious cheese tasting",
        "4:00 PM — Rooftop golden hour with Maya and Jordan, disposable camera already half finished",
        "8:45 PM — Homemade pasta night, garlic bread on round two, nobody checking their phone"
      ]
    },
    {
      "kind": "gallery",
      "title": "The little wins",
      "items": [
        "Finally fixed the squeaky bike brake and rode 14 km along the river without stopping",
        "Read 82 pages of the novel that has lived on the nightstand since October",
        "Meal prepped five lunches and labelled every container like a functioning adult",
        "Caught up with Mom for 40 minutes — wedding gossip, garden updates, and a new soup recipe"
      ]
    },
    {
      "kind": "checklist",
      "title": "Sunday reset list",
      "items": [
        "Laundry done, sheets changed, and the apartment finally smells like cedar and clean cotton",
        "Week ahead mapped: gym Monday and Thursday, dentist Wednesday, dinner with Priya Friday",
        "One thing to carry forward: morning walks before screens, even if only for ten minutes"
      ]
    }
  ],
  "Photo dump": [
    {
      "kind": "gallery",
      "title": "From the camera roll",
      "items": [
        "Frame 01 — Blurry train window, city lights smearing past at 11:47 PM",
        "Frame 02 — The cat asleep inside a shoebox that is clearly two sizes too small",
        "Frame 03 — Mirror selfie in the vintage denim jacket, price tag still attached",
        "Frame 04 — Sunset over the parking lot that somehow looked like a movie poster"
      ]
    },
    {
      "kind": "profile",
      "title": "People and places",
      "items": [
        "Brunch table chaos: three coffees, one shared pancake stack, zero regrets",
        "Beach day evidence — sandy feet, a crooked umbrella, and Sam mid-laugh",
        "The bookstore corner where we hid from the rain for a full hour"
      ]
    },
    {
      "kind": "spotlight",
      "title": "Details worth keeping",
      "items": [
        "Ticket stub from the rooftop cinema, seat H12, popcorn butter on the corner",
        "Handwritten note found in a library book: page 214 will make you cry",
        "First attempt at latte art — technically a heart, generously interpreted",
        "Screenshot of the group chat at 2:13 AM that needs no explanation"
      ]
    }
  ],
  "Get to know me": [
    {
      "kind": "profile",
      "title": "The basics, upgraded",
      "items": [
        "Based in Pune, originally from Indore, fluent in Hindi, English, and sarcasm",
        "Product designer by day, amateur film photographer on every free weekend",
        "Currently learning to make hand-pulled noodles and to say no to extra meetings"
      ]
    },
    {
      "kind": "gallery",
      "title": "Favourites and fixations",
      "items": [
        "Comfort film: a rainy-day rewatch with chai and a blanket, no phones allowed",
        "On repeat this month: lo-fi jazz playlists, old Kishore Kumar tracks, and one guilty pop anthem",
        "Dream trip: three weeks in Japan — Tokyo arcades, Kyoto temples, and every ramen counter in between",
        "Small joy: finding a perfect second-hand book with notes in the margins"
      ]
    },
    {
      "kind": "qa",
      "title": "Ask me about",
      "items": [
        "Why I collect metro cards from every city I visit — 17 cities and counting",
        "The great office bake-off victory of 2025 and the brown butter cookie recipe behind it",
        "My very strong opinions on airport layouts, window seats, and boarding queues"
      ]
    }
  ],
  "Playlist share": [
    {
      "kind": "artstack",
      "title": "The vibe in one line",
      "items": [
        "Golden-hour drive music: warm synths, soft drums, windows down, nowhere urgent to be",
        "Built for the 45-minute commute and the last stretch of a road trip home",
        "Best played in order — the transitions are half the point"
      ]
    },
    {
      "kind": "tracklist",
      "title": "Track highlights",
      "items": [
        "Opening track sets the tone: dreamy guitar, a bassline that walks instead of runs",
        "Mid-playlist peak at track 7 — the one everyone will ask about",
        "Deep cut at track 11: a 2014 indie gem with 40,000 streams and a perfect chorus",
        "Closer is a piano ballad that lands like the end credits of a good film"
      ]
    },
    {
      "kind": "grid2",
      "title": "When to press play",
      "items": [
        "Morning coffee and a slow start, volume at exactly 60 percent",
        "Cooking dinner for friends — it fills silences without stealing conversation",
        "Send me one song back and I will build volume two around it"
      ]
    }
  ],
  "Travel diary": [
    {
      "kind": "chapters",
      "title": "Day one — arrival",
      "items": [
        "Landed at 6:20 AM to sea air, sleepy streets, and the best airport coffee of my life",
        "Checked into a tiny guesthouse with a blue door and a rooftop view of the old town",
        "First meal: grilled fish, lemon rice, and a sunset that made everyone stop talking"
      ]
    },
    {
      "kind": "gallery",
      "title": "Places that stayed with me",
      "items": [
        "The cliffside lighthouse at dawn — 214 steps up, wind strong enough to lean on",
        "A family-run bakery where the owner insisted we try everything still warm",
        "Hidden cove reached by a goat path, water so clear the boats looked suspended",
        "Night market lane where lanterns, spice smoke, and buskers turned dinner into a festival"
      ]
    },
    {
      "kind": "ledger",
      "title": "Notes for next time",
      "items": [
        "Book the sunrise boat tour two days ahead — it sells out by breakfast",
        "Carry cash for the mountain villages; card machines fear altitude",
        "Stay one extra night in the old town and skip the rushed day trip"
      ]
    }
  ],
  "Friend group news": [
    {
      "kind": "spotlight",
      "title": "Big updates this month",
      "items": [
        "Aisha got the promotion — senior analyst, corner desk, and a very smug new mug",
        "Rohan and Sana adopted a rescue puppy named Biscuit, already ruling the house",
        "Dev finally booked the Iceland trip after two years of group chat debate"
      ]
    },
    {
      "kind": "calendar",
      "title": "Save the dates",
      "items": [
        "Saturday 14 June — rooftop barbecue at Kabir place, bring a side dish and your appetite",
        "Sunday 22 June — 10K fun run team photo at 7:00 AM sharp, matching socks mandatory",
        "Friday 4 July — movie marathon vote closes Wednesday, loser makes popcorn"
      ]
    },
    {
      "kind": "panels",
      "title": "Group chat highlights",
      "items": [
        "312 unread messages, 90 percent of them about where to eat on Friday",
        "New record: a plan made, agreed, and booked within one hour",
        "Quote of the month goes to Meera for the legendary auto-rickshaw negotiation"
      ]
    }
  ],
  "Birthday memories": [
    {
      "kind": "journey",
      "title": "How the day unfolded",
      "items": [
        "Woke up to a hallway of balloons and a breakfast tray with pancakes shaped like stars",
        "Surprise picnic at the lake — checkered blanket, lemonade jars, and a very competitive card game",
        "Evening dinner at the little Italian place where the staff sang off-key with full commitment"
      ]
    },
    {
      "kind": "gallery",
      "title": "Gifts and gratitude",
      "items": [
        "Handmade photo book with 40 pages of inside jokes — cried at page three",
        "Vinyl record I have hunted for two years, found by my brother in a flea market",
        "A jar of 30 notes, one for every day of the month ahead"
      ]
    },
    {
      "kind": "spotlight",
      "title": "Wishes for the year ahead",
      "items": [
        "More road trips with the windows down and the playlist too loud",
        "One big brave thing: sign up for the marathon, book the solo trip, say yes",
        "Keep the people who show up with cake, confetti, and zero notice"
      ]
    }
  ],
  "Gaming squad": [
    {
      "kind": "profile",
      "title": "Meet the squad and roles",
      "items": [
        "Vortex — shot-caller and IGL, calls rotations before the circle even thinks about it",
        "Pixel — entry fragger, first through every door, last to check the minimap",
        "Mango — support and medic, carries more heals than the whole lobby combined",
        "Echo — sniper and scout, pings everything, misses nothing"
      ]
    },
    {
      "kind": "matrix",
      "title": "Our strategy playbook",
      "items": [
        "Early game: loot fast, split two and two, regroup at the marked compound by minute four",
        "Mid game: play the edge, third-party only when both teams are already weak",
        "Endgame: hold high ground, save smokes for the final rotation, trust the call"
      ]
    },
    {
      "kind": "calendar",
      "title": "Schedule and rules",
      "items": [
        "Ranked nights: Tuesday and Friday, 9:00 PM to midnight, mics on, excuses off",
        "Sunday scrims against rival squads — VOD review with snacks afterwards",
        "Squad rule: tilt break after two bad games, water and fresh air, no exceptions"
      ]
    }
  ],
  "Club intro": [
    {
      "kind": "artstack",
      "title": "Who we are",
      "items": [
        "Founded in 2022 by six students who wanted a reason to meet every week",
        "Now 84 members across design, engineering, commerce, and one very lost law student",
        "We build, debate, prototype, and occasionally just eat pizza with purpose"
      ]
    },
    {
      "kind": "columns",
      "title": "What we actually do",
      "items": [
        "Weekly build nights every Thursday, 6:00 PM, Innovation Lab Room 204",
        "Monthly demo day where teams show working projects, not slideware",
        "Guest sessions with founders, designers, and alumni who tell the unfiltered version"
      ]
    },
    {
      "kind": "steps",
      "title": "Join us",
      "items": [
        "No experience needed — bring curiosity and one idea you cannot shake",
        "Applications open until 30 June, interviews are friendly 15-minute chats",
        "First session is free: meet the leads, see past projects, grab the welcome kit"
      ]
    }
  ],
  "Fan page": [
    {
      "kind": "spotlight",
      "title": "Why we stan",
      "items": [
        "Debut era to now: every comeback raised the bar and the fandom with it",
        "Live vocals, impossible choreography, and a discography with zero skips",
        "The kindness in fan interactions is the real headline, every single time"
      ]
    },
    {
      "kind": "timeline",
      "title": "Era by era",
      "items": [
        "2021 — The breakout single that turned a small stage into a stadium anthem",
        "2023 — World tour era: 42 cities, sold-out arenas, legendary encore moments",
        "2025 — The mature album critics called a career peak and fans called home"
      ]
    },
    {
      "kind": "gallery",
      "title": "Fan corner",
      "items": [
        "Streaming party every Friday 8:00 PM — bring your lightstick and your theories",
        "Fan art Friday: tag the page for a chance to be featured on the story",
        "Birthday project fund is open — billboard, charity drive, and a surprise video"
      ]
    }
  ],
  "Party invite": [
    {
      "kind": "ticket",
      "title": "The essentials",
      "items": [
        "Saturday 19 July, doors open 7:30 PM, music until the neighbours forgive us",
        "House party at 14 Rosewood Lane — look for the string lights and follow the bass",
        "Dress code: summer glam, comfortable shoes, bring a layer for the terrace"
      ]
    },
    {
      "kind": "gallery",
      "title": "What is on the menu",
      "items": [
        "Welcome spritz and a grazing table stacked with cheese, olives, and warm focaccia",
        "Taco bar from 9:00 PM with three salsas ranked by bravery level",
        "Midnight dessert run: mini tiramisu cups and a very serious chocolate fountain"
      ]
    },
    {
      "kind": "checklist",
      "title": "Good to know",
      "items": [
        "RSVP by 12 July so we can plan food, drinks, and the legendary playlist queue",
        "Parking on the side street, rideshare drop-off at the main gate",
        "Plus-ones welcome — just tell us their name for the door list"
      ]
    }
  ],
  "Wedding story": [
    {
      "kind": "chapters",
      "title": "How we met",
      "items": [
        "A delayed train, one shared umbrella, and a conversation that outlasted the rain",
        "First date was a bookshop crawl that ended with matching paperbacks",
        "Three years, two cities, and one very patient dog later — here we are"
      ]
    },
    {
      "kind": "artstack",
      "title": "Venue and ceremony",
      "items": [
        "Ceremony: Saturday 8 November, 4:00 PM, The Rosewood Courtyard, Udaipur",
        "Reception follows under the marigold canopy with dinner and dancing until late",
        "Shuttle buses run from Lakeview Hotel every 30 minutes from 3:00 PM"
      ]
    },
    {
      "kind": "checklist",
      "title": "Dress code and RSVP",
      "items": [
        "Dress code: festive formal — jewel tones welcome, heels beware the lawn",
        "Please RSVP by 1 October with meal preference and plus-one name",
        "Gifts: your presence is the present; a wishing well will be at the entrance"
      ]
    }
  ],
  "Conference talk": [
    {
      "kind": "spotlight",
      "title": "The problem we tackled",
      "items": [
        "Support tickets doubled in a year while the team stayed the same size",
        "Users waited 11 hours on average for a first reply — churn followed",
        "Legacy tooling hid the data we needed to fix any of it"
      ]
    },
    {
      "kind": "journey",
      "title": "What we built and learned",
      "items": [
        "A triage model that routes tickets by intent, urgency, and language in seconds",
        "First-response time fell from 11 hours to 38 minutes in one quarter",
        "Biggest lesson: agents trusted the system only after we showed its reasoning"
      ]
    }
  ],
  "Webinar": [
    {
      "kind": "profile",
      "title": "Meet your speaker",
      "items": [
        "Dr. Lena Hart — 12 years in data strategy, formerly head of analytics at two Fortune 500 firms",
        "Author of the bestselling field guide on dashboard design used by 300 plus teams",
        "Known for turning dense metrics into decisions executives actually act on"
      ]
    },
    {
      "kind": "checklist",
      "title": "What you will take away",
      "items": [
        "A five-step audit to find the three metrics that matter in any dashboard",
        "Templates for weekly reporting that cut preparation time by half",
        "Live teardown of two real dashboards submitted by attendees"
      ]
    },
    {
      "kind": "qa",
      "title": "Resources and Q&A",
      "items": [
        "Slide deck, audit checklist, and template pack land in your inbox within one hour",
        "Q&A runs for the final 20 minutes — drop questions in chat anytime",
        "Replay available for 14 days; certificate issued to live attendees"
      ]
    }
  ],
  "Festival plan": [
    {
      "kind": "gallery",
      "title": "The lineup we are chasing",
      "items": [
        "Friday headliner at the main stage — arrive by 6:00 PM for a spot near the sound desk",
        "Saturday afternoon: the indie tent trio everyone will claim they saw first",
        "Sunday sunset set at the lake stage, the unofficial closing ceremony"
      ]
    },
    {
      "kind": "checklist",
      "title": "Packing and survival kit",
      "items": [
        "Sunscreen, refillable bottle, portable charger, and a poncho for the inevitable shower",
        "Cash for food stalls, card for merch, earplugs for front-row bravery",
        "Meeting point pinned: the ferris wheel entrance if phones die"
      ]
    }
  ],
  "Award night": [
    {
      "kind": "gallery",
      "title": "Nominees in the spotlight",
      "items": [
        "Best Debut — four first-time nominees, one unforgettable acceptance speech loading",
        "Team of the Year — the underdogs who shipped three launches in one quarter",
        "Lifetime Achievement — honouring 25 years of mentorship and quiet brilliance"
      ]
    },
    {
      "kind": "agenda",
      "title": "How the evening runs",
      "items": [
        "Red carpet and photos from 6:30 PM, ceremony begins sharp at 7:30 PM",
        "Live performances between award blocks, dinner served during the interval",
        "After-party in the garden pavilion with the house band until midnight"
      ]
    },
    {
      "kind": "ticket",
      "title": "Dress code and details",
      "items": [
        "Black tie encouraged, statement accessories very welcome",
        "Seating plan at the entrance — table numbers match your invitation card",
        "Share your moments with the official hashtag for the live screen"
      ]
    }
  ],
  "Farewell": [
    {
      "kind": "artstack",
      "title": "What we will miss most",
      "items": [
        "The 4:00 PM chai rounds and the stories that came with them",
        "Your whiteboard sketches that somehow made every problem smaller",
        "The calm voice in every crisis and the first laugh after it passed"
      ]
    },
    {
      "kind": "journey",
      "title": "Greatest hits",
      "items": [
        "Led the migration that saved the team six weeks of manual work",
        "Mentored nine interns, three of whom now lead their own projects",
        "Undisputed champion of office trivia, two years running"
      ]
    },
    {
      "kind": "spotlight",
      "title": "Keep in touch",
      "items": [
        "New city, same group chat — expect memes at unreasonable hours",
        "Farewell dinner Friday 7:00 PM at Olive Terrace, speeches strictly under two minutes",
        "The door, the desk plant, and the good chair will be waiting if you visit"
      ]
    }
  ],
  "Portfolio": [
    {
      "kind": "ledger",
      "title": "Services I offer",
      "items": [
        "Brand identity design - logo suite, colour palette, typography system and a 12-page mini brand guide, from $650",
        "Social media design - 20-post monthly content kit with templates, covers and story frames, from $420 per month",
        "Presentation and pitch deck design - 10 to 15 slides, custom charts and icon set, delivered in 5 working days, from $380",
        "Web landing page design in Figma - desktop and mobile layouts, developer handoff notes included, from $540"
      ]
    },
    {
      "kind": "spotlight",
      "title": "What clients say",
      "items": [
        "Aarav Mehta, Founder at Brewline Coffee - The new packaging and menu design lifted weekend footfall by 18 percent in the first month",
        "Sarah Collins, Marketing Lead at Northwind Studio - Delivered the investor deck two days early and we closed our seed round that quarter",
        "Priya Nair, Owner of Bloom Yoga - My Instagram templates finally look consistent, and bookings from social media doubled in six weeks",
        "Rated 4.9 out of 5 across 64 client reviews, with 31 repeat clients and referrals making up 58 percent of new work"
      ]
    }
  ],
  "Moodboard": [
    {
      "kind": "swatches",
      "title": "Colour story in context",
      "items": [
        "Primary palette - warm terracotta #C96F4A, cream #F6EFE6 and deep olive #556B2F for a grounded, sunlit feel",
        "Accent pops - marigold #E9A13B and dusty rose #D9A5A0 used sparingly for highlights, buttons and small details",
        "Ratio guide - 60 percent cream backgrounds, 30 percent terracotta and olive, 10 percent marigold accents",
        "Mood words to keep in mind - warm, handcrafted, calm and a little nostalgic, never stark or corporate"
      ]
    },
    {
      "kind": "gallery",
      "title": "Textures, materials and type",
      "items": [
        "Natural textures - raw linen, handmade paper, matte ceramic and light oak photographed in soft window light",
        "Typography pairing - a characterful serif display font for headlines with a clean grotesque sans for body text",
        "Image treatment - warm colour grade, gentle grain and generous negative space so every frame can breathe",
        "Avoid - glossy plastic finishes, neon gradients, harsh flash photography and cluttered flat-lay compositions"
      ]
    },
    {
      "kind": "ledger",
      "title": "How this board will be used",
      "items": [
        "Direction A, Editorial calm - large serif headlines, cream space and one hero image per page for print and web",
        "Direction B, Playful craft - torn-paper edges, sticker-style badges and marigold highlights for social media",
        "Next step - pick one direction by Friday, then we build three sample layouts before rolling out the full set",
        "Reference links and source images are saved in the shared folder, each labelled with usage rights and credits"
      ]
    }
  ],
  "Brand guide": [
    {
      "kind": "swatches",
      "title": "Colour usage",
      "items": [
        "Primary - Deep Teal #0F4C4C for headlines, navigation and key buttons, covering roughly 60 percent of any layout",
        "Secondary - Coral #FF7A59 for calls to action and highlights only, never for body text or large background areas",
        "Neutrals - Warm Grey #6B7280 for body copy and Soft Sand #F3EDE4 for section backgrounds and cards",
        "Accessibility - white text on Deep Teal passes WCAG AA at 9.2 to 1, coral text is reserved for large bold headings"
      ]
    },
    {
      "kind": "columns",
      "title": "Typography system",
      "items": [
        "Headlines - Fraunces Bold, sentence case, tight line spacing at 1.05, sizes from 32px on mobile to 64px on desktop",
        "Body text - Inter Regular at 16 to 18px with 1.6 line height, maximum line length of 68 characters for readability",
        "Labels and captions - Inter SemiBold in uppercase with 0.08em letter spacing, used for eyebrows, tags and footers",
        "Fallback stack - Georgia for headlines and Arial for body when brand fonts cannot load, such as in email clients"
      ]
    },
    {
      "kind": "compare",
      "title": "Do and do not",
      "items": [
        "Do - leave clear space around the logo equal to the height of the letter M on all four sides, minimum width 96px",
        "Do - use approved photography with natural light and real people, cropped generously with the subject off centre",
        "Do not - stretch, rotate, recolour or add drop shadows to the logo, and never place it on busy or low-contrast images",
        "Do not - mix coral and marigold in one layout, set body copy in the display font, or use more than two typefaces per page"
      ]
    }
  ],
  "Short story": [
    {
      "kind": "artstack",
      "title": "The setting",
      "items": [
        "Marrow Lane, a narrow street of shuttered bookshops where the rain always smelled faintly of cinnamon and old paper",
        "Time - the last week of October 1998, when the town clock stopped at 6:17 and nobody bothered to wind it again",
        "The key place - Number 9, a lending library that only opened after dark and kept no record of who borrowed what",
        "Sensory anchors - brass keys, wet wool coats, a kettle that whistled in B flat and dust that glittered like salt"
      ]
    },
    {
      "kind": "chapters",
      "title": "The turning point",
      "items": [
        "Mira finds a book with her own name on the spine, dated three years in the future and written in her handwriting",
        "Page 47 describes a choice she has not made yet - sell the library, or stay and lose the job waiting in the city",
        "She confronts Mr. Ashworth, the librarian, who admits every reader eventually finds the book they are afraid to read",
        "The twist lands quietly - the final chapter is blank, because the ending has not been lived and cannot be borrowed"
      ]
    },
    {
      "kind": "spotlight",
      "title": "Ending and theme",
      "items": [
        "Mira chooses to stay for one winter, reopens the library by day and starts writing the blank final chapter herself",
        "The town clock is wound again on New Year morning, and it chimes seven times for the first time in a decade",
        "Central theme - a life cannot be read ahead, only written, and fear of the ending is what keeps the story stalled",
        "Author note - inspired by my grandfather, who ran a street library in Pune and never once charged a late fee"
      ]
    }
  ],
  "Comic style": [
    {
      "kind": "panels",
      "title": "Meet the characters",
      "items": [
        "Nova Reyes, 16 - a skateboarding courier with a photographic memory and a delivery bag that is bigger on the inside",
        "Professor Gizmo, 71 - retired inventor, builds gadgets from kitchen appliances and names every one after a sandwich",
        "Captain Static - the villain, a former radio host who can hijack any speaker in the city and loves an audience",
        "Pip the pigeon - Nova sidekick and unwilling messenger, communicates only by dropping suspiciously helpful objects"
      ]
    },
    {
      "kind": "spotlight",
      "title": "The big plot twist",
      "items": [
        "Issue climax - Captain Static broadcasts a signal that makes every screen in the city show the same countdown timer",
        "Nova races to the old radio tower, only to find Professor Gizmo already there, calmly unplugging the master cable",
        "The reveal - Gizmo built the signal decades ago as a citywide alarm, and Static is a recording, not a real person",
        "Final panel - the countdown hits zero, every speaker plays a lullaby, and Nova asks who pressed record in 1962"
      ]
    },
    {
      "kind": "gallery",
      "title": "Next issue teaser",
      "items": [
        "Issue 8, The Tower Tapes - Nova and Gizmo dig through 40 years of recordings to find the voice behind Captain Static",
        "New character alert - DJ Echo, a night-bus driver who hears broadcasts from tomorrow and charges one secret per ride",
        "Reader vote - should Pip get a tiny helmet or a tiny cape in the next issue, cast your vote by the last page QR code",
        "Out on the first Friday of next month in print and digital, with a bonus 4-page sketchbook section from the artist"
      ]
    }
  ],
  "Study plan": [
    {
      "kind": "calendar",
      "title": "Weekly timetable that fits real life",
      "items": [
        "Weekdays: 90 minutes after dinner, split into two 40 minute blocks with a 10 minute break",
        "Monday and Wednesday: maths problem sets; Tuesday and Thursday: science notes and diagrams",
        "Friday: language practice and vocabulary review; Saturday morning: one full mock test",
        "Sunday: 45 minute weekly review, plan the next week and keep the evening free"
      ]
    },
    {
      "kind": "artstack",
      "title": "Active recall methods that work",
      "items": [
        "Flashcards: 20 cards per subject, reviewed at 1 day, 3 days and 7 day intervals",
        "Blurting: close the book, write everything you remember for 10 minutes, then check gaps",
        "Past papers: one timed paper per week, mark strictly and log every lost mark by topic",
        "Teach-back: explain one concept aloud in 3 minutes as if teaching a younger student"
      ]
    },
    {
      "kind": "ledger",
      "title": "Review, adjust and stay on track",
      "items": [
        "Weekly scoreboard: sessions completed out of 10, mock test score and top 3 weak topics",
        "If a session is missed, move it within 48 hours rather than doubling the next day",
        "Every 4 weeks: compare mock scores; a rise of 5 to 8 percent shows the plan is working",
        "Protect sleep: lights out by 11 pm, because memory consolidation happens overnight"
      ]
    }
  ],
  "Goal setting": [
    {
      "kind": "journey",
      "title": "Break the goal into measurable steps",
      "items": [
        "Goal example: run 5 km without stopping within 10 weeks, starting from a 2 km base",
        "Milestone 1: week 3, run 3 km continuously; milestone 2: week 6, run 4 km at steady pace",
        "Weekly actions: 3 runs, 1 strength session and 1 full rest day, logged in a simple tracker",
        "Measure: distance, time and effort rating out of 10 after every session"
      ]
    },
    {
      "kind": "compare",
      "title": "Obstacles and if-then plans",
      "items": [
        "Obstacle: rain or late work - if the evening run is missed, then run at 7 am next morning",
        "Obstacle: motivation dip in week 4 - if energy is low, then do a 15 minute easy run instead of skipping",
        "Obstacle: minor soreness - if pain lasts over 48 hours, then rest and seek advice before continuing",
        "Support: tell one friend the plan and send a weekly progress screenshot every Sunday"
      ]
    }
  ],
  "Fitness plan": [
    {
      "kind": "calendar",
      "title": "Weekly split: strength, cardio, mobility",
      "items": [
        "Monday: upper body strength - push-ups, rows and shoulder press, 3 sets of 8 to 12 reps",
        "Tuesday: zone 2 cardio, 35 minutes brisk walk or cycle at a pace where speech is possible",
        "Thursday: lower body - squats, Romanian deadlifts and calf raises, 3 sets of 10 reps",
        "Saturday: full body circuit plus 15 minutes mobility; Wednesday, Friday and Sunday are rest or light walks"
      ]
    },
    {
      "kind": "checklist",
      "title": "Form cues that prevent injury",
      "items": [
        "Squat: feet shoulder width, knees track over toes, chest up and hips back as if sitting down",
        "Push-up: straight line from head to heels, elbows at 45 degrees, full lockout at the top",
        "Deadlift hinge: push hips back, keep the bar or dumbbells close to legs, flat back throughout",
        "Breathing: inhale on the way down, exhale on effort; stop a set if form breaks down"
      ]
    },
    {
      "kind": "chart-line",
      "title": "Tracking progress week to week",
      "items": [
        "Log every session: exercise, weight, reps and effort rating from 1 to 10",
        "Progressive overload: add 1 to 2 reps or 2.5 kg when the top rep range feels controlled",
        "Benchmarks every 4 weeks: max push-ups, 5 km time and waist measurement, same conditions each time",
        "Recovery markers: sleep 7 to 8 hours, protein around 1.6 g per kg bodyweight, deload every 6th week"
      ]
    }
  ],
  "Recipe deck": [
    {
      "kind": "journey",
      "title": "Timings and prep order",
      "items": [
        "Total time: 45 minutes - 15 minutes prep, 25 minutes cooking and 5 minutes resting before serving",
        "First: chop onions, garlic and vegetables; marinate protein for at least 10 minutes while you prep",
        "Order: heat oil, bloom whole spices for 30 seconds, then onions until golden, about 8 minutes",
        "Finish: simmer sauce 12 minutes, add cream or coconut milk last and rest off heat for 5 minutes"
      ]
    },
    {
      "kind": "compare",
      "title": "Swaps and variations",
      "items": [
        "Protein swap: paneer, chickpeas or tofu replace chicken; reduce simmer time to 8 minutes for paneer",
        "Dairy-free: coconut milk instead of cream, plus 1 teaspoon lemon juice for brightness",
        "Spice control: halve the chilli for mild, or add 1 extra green chilli and black pepper for hot",
        "Vegetable add-ins: spinach in the last 2 minutes, or peas and carrots with the sauce base"
      ]
    },
    {
      "kind": "checklist",
      "title": "Storage, reheating and serving",
      "items": [
        "Fridge: store in an airtight container for up to 3 days; keep rice separate to avoid drying out",
        "Freezer: freeze sauce without cream for up to 1 month; add fresh cream after reheating",
        "Reheat: gentle heat on the stove with 2 tablespoons water, stirring until steaming throughout",
        "Serve with: jeera rice or naan, a cucumber raita and lemon wedges; serves 4 generously"
      ]
    }
  ],
  "Home move": [
    {
      "kind": "kanban",
      "title": "Packing timeline, room by room",
      "items": [
        "4 weeks out: declutter and donate; book movers and confirm the date with building management",
        "2 weeks out: pack books, decor and off-season clothes; label boxes by room and priority",
        "1 week out: kitchen non-essentials, spare bedding and a first-night box with chargers and toiletries",
        "Moving day: valuables and documents travel with you, not in the truck; photograph meter readings"
      ]
    },
    {
      "kind": "table",
      "title": "Budget and services checklist",
      "items": [
        "Movers quote example: Rs 18,000 for a 2BHK within the city, including packing materials",
        "Deposits and fees: new home deposit, society transfer charges and utility connection fees",
        "Services to transfer: electricity, broadband, gas, water purifier service and housekeeping",
        "Buffer: keep 10 percent of the moving budget aside for repairs, curtains or extra storage"
      ]
    },
    {
      "kind": "checklist",
      "title": "First week setup in the new home",
      "items": [
        "Day 1: beds, bathroom basics, kettle and one cooking pan - comfort before perfection",
        "Day 2 to 3: kitchen zones, wardrobe essentials and a workspace with reliable internet",
        "Within the week: change locks if needed, meet neighbours and locate the nearest pharmacy and store",
        "Admin: update address on bank, Aadhaar, subscriptions and delivery apps within 7 days"
      ]
    }
  ],
  "Marketing plan": [
    {
      "kind": "grid2",
      "title": "Audience and Channels",
      "items": [
        "Primary audience: operations managers at companies with 50 to 500 staff, active on LinkedIn and industry podcasts",
        "Secondary audience: founders of early-stage startups who find us through templates, tools, and community posts",
        "Channel mix: content and SEO 40%, partnerships 25%, paid search 20%, events and webinars 15%",
        "Message that tests best: save 5 hours a week on status updates, backed by customer proof not feature lists"
      ]
    },
    {
      "kind": "journey",
      "title": "Campaign Calendar",
      "items": [
        "Month 1: launch the benchmark report with data from 2,000 teams, promoted through partners and press outreach",
        "Month 2: webinar series with 3 customer speakers, each session repurposed into clips, posts, and a guide",
        "Month 3: product launch campaign with early access list, demo videos, and a referral push to existing users",
        "Always on: 2 blog posts per week, weekly newsletter to 24,000 subscribers, and retargeting to pricing page visitors"
      ]
    }
  ],
  "Social media report": [
    {
      "kind": "gallery",
      "title": "Top Performing Content",
      "items": [
        "Best post: customer story video with 84,000 views, 6,200 likes, and 412 profile visits in 7 days",
        "Best carousel: 5 templates for weekly updates, saved 3,900 times and shared by 28 industry accounts",
        "Best short-form clip: 30-second product tip reaching 121,000 accounts, 68% of them non-followers",
        "Pattern to repeat: real customer numbers and before-and-after visuals outperformed feature announcements 3 to 1"
      ]
    },
    {
      "kind": "chart-line",
      "title": "Audience Growth and Engagement",
      "items": [
        "Followers grew from 18,400 to 21,900 this month, up 19% with the strongest growth on short-form video",
        "Average engagement rate of 4.6%, above the 3.1% benchmark for accounts our size in this niche",
        "Profile link clicks rose to 2,840, driving 612 website sessions and 94 trial signups attributed to social",
        "Audience is most active Tuesday to Thursday between 8am and 10am, so posting shifts to that window"
      ]
    },
    {
      "kind": "checklist",
      "title": "Recommendations for Next Month",
      "items": [
        "Double down on customer story videos: publish 2 per week and repurpose each into a carousel and a quote post",
        "Cut static announcement posts from 8 to 3 per month and replace with tutorials and behind-the-scenes clips",
        "Test a weekly live Q and A on Thursdays to lift comments, our weakest engagement metric at 0.8%",
        "Goal for next month: 25,000 followers, 5% engagement rate, and 130 trial signups from social channels"
      ]
    }
  ],
  "Case study": [
    {
      "kind": "compare",
      "title": "The Challenge",
      "items": [
        "Northwind Logistics ran dispatch updates through phone calls and a shared spreadsheet updated twice a day",
        "Missed handoffs caused an average of 23 delayed deliveries per week and constant customer complaints",
        "Managers spent 9 hours a week compiling status reports that were outdated before they were sent",
        "Previous tools failed because drivers found them slow and complicated to use on the road"
      ]
    },
    {
      "kind": "journey",
      "title": "The Solution in Action",
      "items": [
        "Rolled out to 140 drivers and 18 dispatchers in 3 weeks, starting with one depot as a pilot",
        "Drivers update delivery status in 2 taps, and dispatch sees every route live on a single map view",
        "Automatic customer notifications replaced manual calls for delays, arrivals, and proof of delivery",
        "Weekly reports now generate themselves every Monday at 7am with on-time rates by route and driver"
      ]
    }
  ],
  "Pricing page": [
    {
      "kind": "ledger",
      "title": "Compare Plans Side by Side",
      "items": [
        "Starter $12 per user per month: 3 projects, basic reports, email support, and 5GB storage per user",
        "Pro $29 per user per month: unlimited projects, automations, integrations, priority support, and 100GB storage",
        "Enterprise custom pricing: SSO, audit logs, dedicated manager, 99.9% uptime SLA, and unlimited storage",
        "All plans include unlimited guests, bank-level encryption, and free onboarding resources and templates"
      ]
    },
    {
      "kind": "qa",
      "title": "Frequently Asked Questions",
      "items": [
        "Can I change plans later? Yes, upgrade or downgrade anytime and we prorate the difference automatically",
        "What payment methods do you accept? All major cards, plus invoicing and bank transfer on annual Enterprise plans",
        "Is there a discount for nonprofits or education? Yes, 50% off Pro for registered nonprofits and schools",
        "What happens when my trial ends? Nothing is deleted, you simply choose a plan or continue on the free tier"
      ]
    },
    {
      "kind": "checklist",
      "title": "Guarantee and Support",
      "items": [
        "30-day money-back guarantee on every paid plan, no questions and no retention call required",
        "Support from real product specialists, median first response of 38 minutes on Pro and Enterprise plans",
        "Free migration help on annual plans, including import from spreadsheets and 6 competing tools",
        "Cancel anytime in two clicks from billing settings and export all your data in standard formats"
      ]
    }
  ],
  "Newsletter": [
    {
      "kind": "spotlight",
      "title": "Top Story This Week",
      "items": [
        "We analysed 2,000 teams and found the top performers share one habit: a written weekly update under 200 words",
        "Teams with that habit reported 31% fewer status meetings and noticeably fewer surprise deadline slips",
        "The full benchmark report is free this week, including templates from 5 high-performing operations teams",
        "Read the 4-minute summary and steal the exact update format used by the top 10% of teams"
      ]
    },
    {
      "kind": "checklist",
      "title": "Quick Wins and Resources",
      "items": [
        "Try this today: end every project update with one clear ask, it doubles response rates in our data",
        "New template: a one-page project kickoff doc that replaces a 60-minute meeting, free to copy",
        "Tool we love: a free meeting cost calculator that shows the real price of a recurring 1-hour meeting",
        "Reading list: 3 short articles on async communication, each under 6 minutes, linked in the email version"
      ]
    },
    {
      "kind": "calendar",
      "title": "Community Spotlight and Dates",
      "items": [
        "Shout-out to the 340 readers who joined the template swap last week and shared 92 working documents",
        "Reader win: a 12-person agency cut client reporting from 6 hours to 45 minutes using last issue workflow",
        "Save the date: live workshop on running calmer weekly updates, Thursday 23rd at 4pm, free for subscribers",
        "Reply to this email with your biggest reporting headache and we may feature the fix in the next issue"
      ]
    }
  ],
  "Event promo": [
    {
      "kind": "agenda",
      "title": "Agenda and Speakers",
      "items": [
        "9:00am doors and coffee, 9:30am opening keynote on the future of calm, async teamwork",
        "10:30am panel with operations leaders from 3 fast-growing companies sharing what actually worked",
        "1:00pm hands-on workshops: choose automation basics, reporting that executives read, or meeting detox",
        "4:30pm closing session with live demos, audience awards, and drinks until 6:30pm"
      ]
    },
    {
      "kind": "columns",
      "title": "Who Should Attend",
      "items": [
        "Operations and team leads who run weekly projects and feel buried in status meetings and updates",
        "Founders and managers scaling from 10 to 100 people who need systems before chaos sets in",
        "Anyone evaluating tools in this space who wants honest comparisons, not sales pitches",
        "Past attendees rated the event 4.8 out of 5, with 92% saying they would bring a colleague next time"
      ]
    },
    {
      "kind": "ticket",
      "title": "Tickets, Venue and FAQs",
      "items": [
        "Early bird tickets $149 until the end of the month, standard $229, team of 4 passes at $499 total",
        "Held at the Innovation Hub, 200 Market Street, 5 minutes from Central Station with parking on site",
        "Ticket includes all sessions, workshop materials, lunch, coffee, and recordings of every talk",
        "Refunds available up to 14 days before the event, and tickets transfer to a colleague free anytime"
      ]
    }
  ]
};
