import type { Pack } from './packtypes';

export const PACKS_A: Pack[] = [
  {
    cat: "Business",
    name: "Investor update pack",
    blurb: "Quarterly progress, metrics and outlook for existing investors",
    kw: "investor update quarterly shareholders metrics runway board reporting",
    hero: "growth",
    outline: "# Investor Update — Q3 2026\n- Northwind Labs · Prepared for shareholders · October 2026\n# Headline results\n- Revenue: $4.2M in Q3, up 18% year on year and 6% on Q2\n- Gross margin: 71%, up 3 points after hosting renegotiation\n- Cash position: $9.6M, giving 21 months of runway at current burn\n- Headcount: 86 employees, with 7 roles open in product and sales\n# Customer and product progress\n- Enterprise clients: 42 accounts now represent 58% of revenue\n- Net revenue retention: 114%, driven by seat expansion in 19 accounts\n- Product: reporting suite shipped in August, adopted by 63% of accounts\n- Churn: 1.8% of revenue in the quarter, down from 2.6% in Q2\n# Where we fell short\n- Hiring: two senior engineering roles unfilled after 11 weeks\n- Pipeline: mid-market bookings 12% below plan for the quarter\n- Costs: support overtime rose 22% during the September migration\n- Response: revised hiring plan and a dedicated onboarding pod from November\n# Outlook and priorities\n- Q4 revenue target: $4.7M, with $3.9M already contracted\n- Priority one: launch integrations marketplace in late November\n- Priority two: close 6 enterprise deals currently in legal review\n- Guidance: full-year revenue of $16.5M to $17.1M, unchanged\n# Thank you\n- Questions welcome — finance@northwindlabs.example\n- Next update: January 2027, with audited full-year figures",
    extra: [
      {
        title: "Key metrics dashboard",
        kind: "dashboard",
        items: [
          "Revenue: $4.2M in Q3, up 18% year on year, margin at 71%",
          "ARR: $17.4M across 1,180 accounts, average contract $14,700",
          "Cash: $9.6M on hand, burn $455k monthly, 21 months runway",
          "NRR: 114% overall, 121% in enterprise, 103% in mid-market",
        ],
      },
      {
        title: "Use of capital next two quarters",
        kind: "ledger",
        items: [
          "Product: $1.1M for marketplace, mobile app and data platform",
          "Sales: $720k for 4 account executives and partner programme",
          "Support: $310k for onboarding pod and weekend coverage rota",
          "Reserve: $500k held for working capital and contingency",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Board meeting pack",
    blurb: "Agenda, performance review and decisions for the quarterly board",
    kw: "board meeting directors agenda governance quarterly decisions minutes",
    hero: "handshake",
    outline: "# Board Meeting — October 2026\n- Meridian Group · Quarterly board of directors · 14 October 2026\n# Agenda and matters arising\n- Minutes: September meeting actions, 9 of 11 completed\n- Finance: Q3 results, forecast and capital allocation proposal\n- Strategy: market entry options for Germany and the Netherlands\n- Governance: audit committee report and risk register update\n# Performance against plan\n- Revenue: $28.4M year to date, 2% ahead of the approved plan\n- Operating profit: $4.1M, margin of 14.4% against 13% planned\n- Working capital: debtor days improved from 47 to 41 days\n- Safety: zero lost-time incidents across 3 sites this quarter\n# Decisions requested today\n- Capital: approve $2.3M for the Leeds warehouse automation project\n- Market entry: approve phased launch in Germany from March 2027\n- Dividend: confirm interim dividend of 6.5p per share, payable December\n- Appointments: approve Sarah Linden as non-executive director\n# Risks and forward look\n- Supply chain: single-source component now dual-sourced from January\n- Regulation: new packaging rules add an estimated $380k annual cost\n- People: succession cover confirmed for 8 of 10 critical roles\n- Next meeting: 20 January 2027, with full-year results and budget\n# Questions?\n- Board pack and appendices circulated on 7 October\n- Please direct follow-ups to the company secretary",
    extra: [
      {
        title: "Decisions and owners",
        kind: "checklist",
        items: [
          "Warehouse automation: $2.3M capex, owner Priya Shah, start January",
          "Germany launch: phased entry, owner Mark Doyle, launch March 2027",
          "Interim dividend: 6.5p per share, payable 12 December 2026",
          "NED appointment: Sarah Linden, effective from 1 November 2026",
        ],
      },
      {
        title: "Quarterly performance trend",
        kind: "chart-bar",
        items: [
          "Q1 revenue: $8.6M with operating margin of 12.8% for the quarter",
          "Q2 revenue: $9.4M with operating margin of 13.9% for the quarter",
          "Q3 revenue: $10.4M with operating margin of 14.4% for the quarter",
          "Q4 forecast: $10.9M with operating margin of 15.0% planned",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Business proposal pack",
    blurb: "A clear proposal covering scope, approach, timeline and price",
    kw: "business proposal client scope pricing timeline deliverables bid",
    hero: "handshake",
    outline: "# Business Proposal\n- Prepared for Hartley Retail Group · Submitted by Clearline Consulting\n# Understanding your challenge\n- Current state: manual reporting takes your team 26 hours each week\n- Impact: store managers receive sales data 4 days after trading\n- Goal: same-day reporting across all 38 stores by March 2027\n- Constraint: no disruption to peak trading in November and December\n# Our proposed approach\n- Phase 1: audit data sources and reporting needs over 3 weeks\n- Phase 2: build automated dashboards for sales, stock and staffing\n- Phase 3: train 74 store and area managers in regional sessions\n- Governance: weekly steering meeting and a shared delivery tracker\n# Timeline and investment\n- Delivery: 14 weeks from contract signature to full rollout\n- Fixed fee: $86,500, split across 3 milestone payments\n- Included: licences for year one, training materials and support\n- Optional: ongoing support retainer at $2,400 per month\n# Why Clearline\n- Experience: 23 retail reporting projects delivered since 2019\n- Results: average reporting time reduced from days to under 2 hours\n- Team: named consultants with retail and data engineering backgrounds\n- Assurance: milestone payments only on accepted deliverables\n# Next steps\n- Proposal valid until 30 November 2026\n- We propose a 45-minute review call this week to agree scope",
    extra: [
      {
        title: "Scope and deliverables",
        kind: "checklist",
        items: [
          "Data audit: source map for POS, stock and HR systems in 3 weeks",
          "Dashboards: sales, stock and staffing views for 38 stores",
          "Training: 6 regional sessions covering 74 managers in total",
          "Handover: admin guide, data dictionary and support plan",
        ],
      },
      {
        title: "Investment summary",
        kind: "pricing",
        items: [
          "Phase 1 audit: $14,500 fixed, invoiced on report acceptance",
          "Phase 2 build: $52,000 fixed, invoiced at dashboard sign-off",
          "Phase 3 training: $20,000 fixed, invoiced after final session",
          "Support retainer: $2,400 monthly, optional, 3-month minimum",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Company overview pack",
    blurb: "Who you are, what you do and why customers choose you",
    kw: "company overview about us profile capabilities clients history",
    hero: "house",
    outline: "# Company Overview\n- Alder & Co. · Engineering consultancy · Est. 2009\n# Who we are\n- Founded: 2009 in Manchester, now 145 staff across 4 offices\n- Focus: structural and civil engineering for commercial buildings\n- Clients: developers, universities, NHS trusts and local authorities\n- Ownership: employee-owned since 2021, with 92% staff participation\n# What we do\n- Structural design: new build, refurbishment and heritage work\n- Civil engineering: drainage, highways and flood risk assessment\n- Building physics: energy modelling and net-zero retrofit plans\n- Digital: BIM coordination to ISO 19650 across all major projects\n# Track record\n- Projects: 640 completed, with a combined value above $2.1B\n- Repeat business: 78% of revenue comes from returning clients\n- Quality: 96% of projects delivered on or before programme date\n- Recognition: regional consultancy of the year, 2024 and 2025\n# How we work\n- Teams: a named director leads every commission from day one\n- Communication: weekly progress notes and a live project dashboard\n- Fees: fixed where scope allows, with no surprise variations\n- Sustainability: carbon assessed on every design option we present\n# Thank you\n- alderandco.example · New business enquiries welcome\n- Offices in Manchester, Leeds, London and Edinburgh",
    extra: [
      {
        title: "Company at a glance",
        kind: "stats",
        items: [
          "Staff: 145 people across 4 offices, 38% chartered engineers",
          "Revenue: $18.6M in 2025, growing 11% year on year",
          "Projects: 640 completed since 2009, 112 currently live",
          "Retention: 94% staff retention over the last 3 years",
        ],
      },
      {
        title: "Selected clients and sectors",
        kind: "columns",
        items: [
          "Education: 14 university frameworks, 61 projects delivered",
          "Healthcare: 9 NHS trusts, including 3 acute hospital schemes",
          "Commercial: office and mixed-use schemes up to 42 storeys",
          "Public sector: 22 local authorities on 4 regional frameworks",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "SWOT analysis pack",
    blurb: "Strengths, weaknesses, opportunities and threats with actions",
    kw: "swot analysis strategy strengths weaknesses opportunities threats planning",
    hero: "target",
    outline: "# SWOT Analysis\n- Brightpath Tutoring · Strategic review · 2026 planning cycle\n# Strengths and weaknesses\n- Strength: 4.9-star rating from 3,200 parent reviews\n- Strength: 71% of new students arrive through referrals\n- Weakness: reliance on 12 tutors for 40% of teaching hours\n- Weakness: no weekend or school-holiday programme at present\n# Opportunities and threats\n- Opportunity: exam-board changes create demand for new courses\n- Opportunity: partnerships with 30 local schools for after-school clubs\n- Threat: national chains entering the area with lower prices\n- Threat: tutor pay rising 8% a year in maths and science\n# What the analysis tells us\n- Position: trusted locally, but capacity limits growth\n- Priority: protect quality while adding teaching capacity\n- Risk: price competition matters less than proven results\n- Decision: expand through schools rather than discounting\n# Actions for the next 12 months\n- Recruit: 8 additional tutors, prioritising maths and physics\n- Launch: Saturday revision clubs from January, 120 places\n- Partner: sign after-school agreements with 10 schools by March\n- Measure: track referral rate and student progress each term\n# Questions?\n- Full analysis and evidence pack available on request\n- Next review scheduled for April 2027",
    extra: [
      {
        title: "SWOT matrix summary",
        kind: "matrix",
        items: [
          "Strengths: 4.9-star reviews, 71% referral rate, loyal tutors",
          "Weaknesses: tutor capacity, no weekend offer, dated booking system",
          "Opportunities: school partnerships, new exam courses, online groups",
          "Threats: national chains, rising tutor pay, cost-of-living pressure",
        ],
      },
      {
        title: "Priority actions by quarter",
        kind: "roadmap",
        items: [
          "Q1: recruit 4 tutors and launch Saturday revision clubs",
          "Q2: sign 10 school partnerships and pilot online small groups",
          "Q3: replace booking system and add parent progress reports",
          "Q4: review pricing, results data and 2027 expansion options",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "OKR planning pack",
    blurb: "Objectives and key results for the quarter, with owners",
    kw: "okr objectives key results goals quarterly planning alignment teams",
    hero: "target",
    outline: "# OKR Planning — Q1 2027\n- Company objectives and key results · Leadership team session\n# Objective 1: grow enterprise revenue\n- Key result: sign 12 new enterprise contracts worth $1.8M ARR\n- Key result: lift enterprise win rate from 24% to 32%\n- Key result: reduce average sales cycle from 74 to 58 days\n- Owner: VP Sales, supported by marketing and solutions teams\n# Objective 2: make onboarding effortless\n- Key result: cut time to first value from 19 days to 7 days\n- Key result: raise onboarding completion from 68% to 85%\n- Key result: achieve onboarding satisfaction score of 4.6 of 5\n- Owner: Head of Customer Success, with product and support\n# Objective 3: build a reliable platform\n- Key result: maintain 99.95% uptime across all production systems\n- Key result: reduce p95 page load time from 2.8s to 1.6s\n- Key result: close all critical security findings within 14 days\n- Owner: VP Engineering, with platform and security teams\n# How we will track progress\n- Cadence: fortnightly check-ins, confidence scored 1 to 10\n- Visibility: live dashboard shared with the whole company\n- Reviews: mid-quarter reset session in week 7 of the quarter\n- Scoring: honest end-of-quarter scoring, target average 0.7\n# Next steps\n- Teams to draft supporting OKRs by 12 December\n- Final company OKRs published on 19 December",
    extra: [
      {
        title: "OKR scorecard",
        kind: "dashboard",
        items: [
          "Enterprise revenue: 12 contracts, $1.8M ARR, owner VP Sales",
          "Onboarding: 7 days to first value, 85% completion target",
          "Platform: 99.95% uptime, p95 load time under 1.6 seconds",
          "People: hiring plan 14 roles, attrition held below 4%",
        ],
      },
      {
        title: "Quarterly cadence",
        kind: "calendar",
        items: [
          "Week 1: company kickoff and team OKR drafting workshops",
          "Weeks 2 to 12: fortnightly check-ins with confidence scores",
          "Week 7: mid-quarter review and target reset if needed",
          "Week 13: scoring, retrospective and next quarter planning",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Project status report pack",
    blurb: "Progress, milestones, risks and decisions for stakeholders",
    kw: "project status report progress milestones risks stakeholders delivery",
    hero: "checklist",
    outline: "# Project Status Report\n- Warehouse systems upgrade · Week 18 of 26 · Status: amber\n# Progress this period\n- Completed: inventory module live in 2 of 5 warehouses\n- Completed: staff training for 148 of 210 warehouse users\n- In progress: returns workflow build, 70% complete\n- Milestone: full rollout still planned for 9 February 2027\n# Schedule and budget\n- Schedule: 6 days behind plan due to scanner hardware delays\n- Budget: $412k spent of $560k approved, forecast $548k total\n- Scope: 2 change requests approved, adding $18k and 4 days\n- Quality: defect rate down to 3 open severity-2 issues\n# Risks and issues\n- Risk: remaining scanner delivery due 28 November, no buffer\n- Risk: peak-season freeze limits changes from 8 December\n- Issue: returns data quality needs cleansing for 11,000 records\n- Mitigation: overtime approved for data team over 2 weekends\n# Decisions needed\n- Decision: approve $24k for additional handheld scanners\n- Decision: confirm go-live sequence for warehouses 4 and 5\n- Decision: agree support cover for the first 2 live weekends\n- Next report: 2 December, with updated rollout plan\n# Questions?\n- Project board meets Thursday 10:00 in room 3.2\n- Full RAID log available in the shared project folder",
    extra: [
      {
        title: "Milestone tracker",
        kind: "timeline",
        items: [
          "Design sign-off: completed 12 September, 2 days early",
          "Pilot warehouse live: completed 21 October, on schedule",
          "Warehouses 2 and 3 live: completed 11 November, 6 days late",
          "Full rollout complete: planned 9 February 2027, at risk",
        ],
      },
      {
        title: "Budget breakdown",
        kind: "chart-hbar",
        items: [
          "Software licences: $186k spent of $200k approved budget",
          "Hardware: $142k spent of $210k, scanners still to arrive",
          "Implementation services: $64k spent of $110k approved",
          "Training and support: $20k spent of $40k approved budget",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Operations review pack",
    blurb: "Monthly operations performance, capacity and improvement plans",
    kw: "operations review performance capacity service levels improvement monthly",
    hero: "chart",
    outline: "# Operations Review\n- Monthly operations meeting · November 2026 · All regions\n# Service performance\n- On-time delivery: 96.2%, up from 94.8% in October\n- Order accuracy: 99.1%, with 214 errors in 23,800 orders\n- Customer complaints: 87, down 19% month on month\n- Backlog: 340 orders older than 48 hours, target below 150\n# Capacity and staffing\n- Volume: 23,800 orders, 9% above forecast for the month\n- Staffing: 96% of roster filled, agency use down to 6%\n- Overtime: 1,240 hours, concentrated in the northern depot\n- Absence: 3.1% across operations, against a 3.5% target\n# Cost and efficiency\n- Cost per order: $7.84, down from $8.21 in October\n- Fuel: $96k spend, route optimisation saved an estimated $11k\n- Damage rate: 0.4% of orders, flat month on month\n- Energy: depot usage down 7% after lighting replacement\n# Improvement priorities\n- Priority: clear aged backlog before peak week on 8 December\n- Priority: recruit 12 permanent drivers for the southern region\n- Priority: pilot evening delivery slots in 3 postcode areas\n- Review: peak readiness check scheduled for 28 November\n# Next steps\n- Regional actions to be confirmed by 24 November\n- Next operations review: 16 December 2026",
    extra: [
      {
        title: "Regional performance",
        kind: "table",
        items: [
          "North: 8,400 orders, 97.1% on time, cost per order $7.52",
          "South: 7,900 orders, 95.4% on time, cost per order $8.06",
          "Midlands: 4,600 orders, 96.8% on time, cost per order $7.71",
          "Scotland: 2,900 orders, 94.9% on time, cost per order $8.44",
        ],
      },
      {
        title: "Improvement actions",
        kind: "kanban",
        items: [
          "In progress: backlog clearance squad, 340 orders to clear",
          "In progress: driver recruitment, 12 roles, 5 offers made",
          "Planned: evening delivery pilot in 3 postcode areas",
          "Done: LED lighting across 4 depots, saving 7% energy",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Partnership proposal pack",
    blurb: "A structured proposal for a commercial partnership",
    kw: "partnership proposal collaboration revenue share alliance joint venture",
    hero: "handshake",
    outline: "# Partnership Proposal\n- Trailhead Outdoors × Summit Travel · Proposed 2027 partnership\n# Why partner, why now\n- Audience overlap: 62% of Summit customers buy outdoor gear yearly\n- Market: adventure travel bookings growing 13% a year in the UK\n- Gap: neither brand currently offers guided trip plus gear bundles\n- Timing: launch ahead of spring booking season in February\n# What each side brings\n- Trailhead: 28 stores, 410k loyalty members, gear expertise\n- Summit: 190k annual travellers, booking platform, tour guides\n- Shared: co-branded content studio and joint customer service\n- Investment: $180k each toward launch marketing and integration\n# Commercial model\n- Bundles: guided trip plus gear package from $899 per person\n- Revenue share: 70% to trip provider, 30% to gear provider\n- Referral fee: 8% on standalone bookings from partner channels\n- Term: 24 months initial, with a 6-month performance review\n# Expected outcomes\n- Year one: 6,500 bundle bookings, $5.8M combined revenue\n- Loyalty: target 40,000 new members across both programmes\n- Content: 24 co-branded guides and 6 short films in year one\n- Review: joint steering group meeting monthly for first 6 months\n# Next steps\n- Heads of terms for discussion by 5 December\n- Joint workshop proposed for the week of 8 December",
    extra: [
      {
        title: "Partnership economics",
        kind: "ledger",
        items: [
          "Bundle price: from $899, average expected basket $1,140",
          "Revenue share: 70% trip provider, 30% gear provider",
          "Launch investment: $180k per partner, $360k combined",
          "Year one target: 6,500 bookings, $5.8M combined revenue",
        ],
      },
      {
        title: "Launch roadmap",
        kind: "roadmap",
        items: [
          "December: heads of terms, legal review and brand guidelines",
          "January: booking integration and staff training in 28 stores",
          "February: public launch with spring campaign and press trip",
          "April: first performance review against booking targets",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Franchise pitch pack",
    blurb: "Franchise opportunity, economics and support for prospective owners",
    kw: "franchise pitch opportunity investment territory support business owner",
    hero: "house",
    outline: "# Franchise Opportunity\n- FreshBox Meal Prep · Franchise partner presentation 2026\n# The concept\n- Model: chef-prepared meal prep stores with subscription pickup\n- Market: UK meal prep market worth $1.4B, growing 16% a year\n- Network: 34 franchised stores open, average 2.3 years trading\n- Customer: busy professionals, 68% on weekly subscriptions\n# Investment and returns\n- Total investment: $145k to $185k including fit-out and fees\n- Franchise fee: $29,500 for a 10-year term, renewable once\n- Average store revenue: $612k in year two of trading\n- Payback: typical franchisees recover investment in 30 months\n# Support you receive\n- Training: 4-week programme for owners and head chefs\n- Marketing: national campaigns plus local launch budget of $12k\n- Supply chain: central kitchen delivers 3 times a week\n- Technology: ordering app, POS and subscription management included\n# Territory and next steps\n- Territories: 18 areas available, each covering 120k households\n- Process: discovery day, business plan review, finance check\n- Timeline: 10 to 14 weeks from signing to store opening\n- Finance: lending partners familiar with the FreshBox model\n# Thank you\n- franchise@freshbox.example · Discovery days monthly\n- Next discovery day: 17 January 2027 at head office",
    extra: [
      {
        title: "Store economics",
        kind: "table",
        items: [
          "Revenue year 2: $612k average across 34 franchised stores",
          "Gross margin: 64% after food and packaging costs",
          "Labour: 18% of revenue at typical staffing levels",
          "Store EBITDA: 16% average margin in year two of trading",
        ],
      },
      {
        title: "Opening journey",
        kind: "journey",
        items: [
          "Week 1 to 2: territory reservation and finance approval",
          "Week 3 to 6: site selection, lease and fit-out planning",
          "Week 7 to 10: store fit-out, hiring and owner training",
          "Week 11 to 14: launch marketing, opening and support visits",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Consulting proposal pack",
    blurb: "Consulting engagement scope, method, team and fees",
    kw: "consulting proposal engagement advisory scope fees methodology",
    hero: "bulb",
    outline: "# Consulting Proposal\n- Supply chain review for Corvid Manufacturing · November 2026\n# The brief\n- Challenge: lead times up from 18 to 31 days in 12 months\n- Cost: expedited freight spend reached $1.2M last year\n- Question: where should inventory sit across 4 plants and 2 hubs\n- Outcome: a costed plan to restore 95% on-time delivery\n# Our method\n- Diagnose: 3 weeks of data analysis and plant interviews\n- Model: network simulation across 14 scenario options\n- Design: recommended footprint, policies and service levels\n- Plan: phased implementation roadmap with owners and savings\n# Team and credentials\n- Lead partner: 18 years in manufacturing supply chains\n- Team: 2 consultants, 1 data analyst, 1 network modeller\n- Track record: 31 similar reviews, average saving 11% of logistics cost\n- References: available from 3 recent manufacturing clients\n# Fees and timeline\n- Duration: 9 weeks from kickoff to final board presentation\n- Fixed fee: $118,000 plus agreed travel expenses\n- Milestones: diagnostic at week 3, options at week 6, plan at week 9\n- Payment: 30% on signature, balance on milestone acceptance\n# Next steps\n- Proposal valid until 12 December 2026\n- Kickoff available from 5 January 2027 on signature",
    extra: [
      {
        title: "Engagement plan",
        kind: "steps",
        items: [
          "Step 1 diagnose: data analysis and 20 stakeholder interviews",
          "Step 2 model: simulate 14 network and inventory scenarios",
          "Step 3 design: recommend footprint, policies, service levels",
          "Step 4 plan: phased roadmap with savings and owners",
        ],
      },
      {
        title: "Expected value",
        kind: "stats",
        items: [
          "Logistics saving: 9% to 13% of $14M annual spend targeted",
          "Lead time: restore from 31 days to under 20 days",
          "Service: on-time delivery back to 95% within 2 quarters",
          "Payback: engagement fee recovered within first quarter",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Annual budget pack",
    blurb: "Annual budget presentation with assumptions and department plans",
    kw: "annual budget planning forecast departments assumptions approval finance",
    hero: "calendar",
    outline: "# Annual Budget 2027\n- Harbourview Hotels Group · Budget presentation to the board\n# Budget summary\n- Revenue: $64.8M planned, up 7% on 2026 forecast outturn\n- Operating profit: $9.7M, margin of 15% against 13.6% in 2026\n- Capital spend: $5.2M, including 2 property refurbishments\n- Cash: year-end balance forecast at $6.4M after debt service\n# Key assumptions\n- Occupancy: 74% average across 9 hotels, up 2 points on 2026\n- Room rate: average $168, up 4% with dynamic pricing rollout\n- Wage inflation: 4.5% assumed, including minimum wage uplift\n- Energy: unit costs flat, usage down 6% from efficiency projects\n# Department budgets\n- Rooms division: $21.4M cost base, 58% gross operating margin\n- Food and beverage: $12.9M revenue, 28% departmental margin\n- Sales and marketing: $3.1M, focused on direct booking growth\n- Central costs: $4.6M, held flat in real terms year on year\n# Risks and sensitivities\n- Sensitivity: 1 point of occupancy equals $620k of profit\n- Risk: corporate travel demand softening in two city locations\n- Risk: refurbishment overrun contingency held at $400k\n- Mitigation: monthly reforecast with trigger-based cost actions\n# Questions?\n- Detailed property budgets in the appendix pack\n- Board approval requested today for the 2027 budget",
    extra: [
      {
        title: "Budget by department",
        kind: "chart-bar",
        items: [
          "Rooms: $38.2M revenue, $21.4M costs, margin of 44% planned",
          "Food and beverage: $18.6M revenue, $13.4M costs planned",
          "Events and spa: $8.0M revenue, $5.1M costs planned for 2027",
          "Central overheads: $4.6M, flat in real terms year on year",
        ],
      },
      {
        title: "Capital programme 2027",
        kind: "ledger",
        items: [
          "Brighton refurbishment: $2.4M, 86 rooms, January to March",
          "York refurbishment: $1.8M, 64 rooms, September to November",
          "Systems: $520k for property management and booking engine",
          "Maintenance: $480k planned across the remaining 7 hotels",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Risk management pack",
    blurb: "Risk register review, heat map and mitigation plans",
    kw: "risk management register mitigation heat map governance compliance",
    hero: "shield",
    outline: "# Risk Management Review\n- Quarterly risk committee · November 2026 · 24 active risks\n# Risk profile at a glance\n- High risks: 3, unchanged from last quarter\n- Medium risks: 11, down from 13 after mitigations landed\n- New risks: 2 added, covering supplier failure and data retention\n- Closed risks: 4, including legacy system decommissioning\n# Top risks in focus\n- Cyber incident: impact high, likelihood medium, controls tested\n- Key supplier failure: single source for 2 critical components\n- Regulatory change: reporting rules effective April 2027\n- Key person dependency: 5 roles without trained deputies\n# Mitigations under way\n- Cyber: phishing simulations monthly, click rate down to 2.1%\n- Supply: second supplier qualified, first orders in January\n- Regulation: compliance project 70% complete, on schedule\n- People: deputy training programme covering 5 roles by March\n# Assurance and next steps\n- Audit: internal audit reviewed 6 controls, 1 finding raised\n- Insurance: renewal terms agreed, premium up 6% year on year\n- Reporting: risk dashboard now monthly to executive team\n- Next committee: February 2027, with annual risk appetite review\n# Questions?\n- Full risk register available in the committee pack\n- Risk owners available for questions on mitigations",
    extra: [
      {
        title: "Risk heat map summary",
        kind: "matrix",
        items: [
          "High impact, medium likelihood: cyber incident, supplier failure",
          "High impact, low likelihood: site fire, product recall event",
          "Medium impact, high likelihood: staff turnover, cost inflation",
          "Low impact, high likelihood: minor system outages, delays",
        ],
      },
      {
        title: "Mitigation tracker",
        kind: "checklist",
        items: [
          "Cyber controls: MFA complete, phishing click rate at 2.1%",
          "Second supplier: qualified, first production orders January",
          "Compliance project: 70% complete, deadline April 2027",
          "Deputy cover: 5 critical roles, training completes March",
        ],
      },
    ],
  },
  {
    cat: "Business",
    name: "Business continuity pack",
    blurb: "Continuity plans, recovery priorities and testing schedule",
    kw: "business continuity disaster recovery resilience crisis plan testing",
    hero: "umbrella",
    outline: "# Business Continuity Plan\n- Annual review · Operations and IT · November 2026\n# What we are protecting\n- Critical services: order processing, payments, customer support\n- People: 320 staff across 2 offices and remote working\n- Systems: 14 core applications, 6 classed as tier one\n- Reputation: customer communication within 2 hours of an incident\n# Recovery priorities\n- Tier one: payments and orders restored within 4 hours\n- Tier two: support and fulfilment systems within 24 hours\n- Tier three: reporting and analytics within 72 hours\n- Data: backups every hour, tested restore each quarter\n# Scenarios we plan for\n- Site loss: fire or flood closing the main office for 2 weeks\n- Cyber attack: ransomware taking core systems offline\n- Supplier failure: payment provider outage lasting 48 hours\n- People: 30% absence during a flu or transport disruption event\n# Testing and readiness\n- Exercise: tabletop scenario run in September with 18 managers\n- Restore test: tier-one systems recovered in 3 hours 20 minutes\n- Gaps found: contact lists outdated for 2 supplier teams\n- Actions: update call tree, add second payment provider by March\n# Next steps\n- Plan owners to confirm updates by 12 December\n- Next live exercise scheduled for May 2027",
    extra: [
      {
        title: "Recovery time objectives",
        kind: "table",
        items: [
          "Payments: restore within 4 hours, data loss under 1 hour",
          "Order processing: restore within 4 hours, manual fallback",
          "Customer support: restore within 24 hours, phone first",
          "Reporting: restore within 72 hours, no customer impact",
        ],
      },
      {
        title: "Incident response steps",
        kind: "steps",
        items: [
          "Step 1 declare: incident lead confirms severity within 30 minutes",
          "Step 2 communicate: staff and customer update within 2 hours",
          "Step 3 recover: tier-one systems restored within 4 hours",
          "Step 4 review: lessons learned session within 5 working days",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Pitch deck pack",
    blurb: "Problem, product, market, traction and the investment ask",
    kw: "pitch deck startup investors seed funding problem solution traction",
    hero: "rocket",
    outline: "# Loopwork\n- Scheduling for shift-based teams, without the spreadsheet chaos\n# The problem\n- Managers: spend 6 hours a week building rotas by hand\n- Staff: 41% say shift changes arrive too late to plan around\n- Cost: unfilled shifts cost a 50-person site about $38k a year\n- Tools: spreadsheets and group chats break beyond 20 staff\n# Our solution\n- Product: drag-and-drop rotas with automatic conflict checks\n- Mobile app: staff swap shifts with manager approval in 2 taps\n- Payroll: hours export directly to 4 major payroll providers\n- Setup: a new site goes live in under 1 day, no IT project\n# Market and traction\n- Market: 1.9M shift-based businesses in the UK and US combined\n- Customers: 640 paying sites, $58k monthly recurring revenue\n- Growth: revenue up 14% month on month for 7 straight months\n- Retention: 93% of sites still subscribed after 12 months\n# The ask\n- Raising: $1.2M seed round, $840k already committed\n- Use of funds: 55% product, 30% sales, 15% operations\n- Milestone: reach $180k MRR and 2,000 sites in 18 months\n- Team: founders from hospitality operations and scheduling software\n# Thank you\n- founders@loopwork.example · Data room available on request\n- Product demo available for interested investors this week",
    extra: [
      {
        title: "Market opportunity",
        kind: "bento",
        items: [
          "TAM: $6.8B across shift scheduling in the UK and US markets",
          "SAM: $1.9B from hospitality, retail and care businesses",
          "SOM: $84M from 140k sites with 20 to 200 staff members",
          "Growth: market expanding 11% a year as labour rules tighten",
        ],
      },
      {
        title: "Traction metrics",
        kind: "stats",
        items: [
          "Revenue: $58k MRR, up 14% month on month for 7 months",
          "Customers: 640 paying sites, average $91 per site monthly",
          "Retention: 93% of sites renew after their first 12 months",
          "Pipeline: 210 qualified trials currently in evaluation",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Product roadmap pack",
    blurb: "Roadmap themes, releases and priorities for the next year",
    kw: "product roadmap releases priorities features quarters planning",
    hero: "pin",
    outline: "# Product Roadmap 2027\n- Loopwork product team · Roadmap review · December 2026\n# Where we are\n- Today: 640 sites use core scheduling and shift swaps\n- Feedback: 312 customer requests logged in the last quarter\n- Top themes: reporting, integrations and multi-site controls\n- Constraint: team of 9 engineers, 2 designers, 1 product manager\n# Q1 to Q2 releases\n- Q1: manager reporting pack with labour cost by department\n- Q1: payroll integration with two additional providers\n- Q2: multi-site dashboard for groups with 5 or more locations\n- Q2: automated compliance checks for rest-break rules\n# Q3 to Q4 releases\n- Q3: demand forecasting using sales and weather data\n- Q3: staff availability and holiday planning in the mobile app\n- Q4: open API and marketplace listing for partner integrations\n- Q4: enterprise controls, SSO and audit logs for larger groups\n# How priorities are set\n- Scoring: customer impact, revenue potential and effort\n- Input: monthly customer council with 12 site managers\n- Guardrail: 20% of capacity reserved for reliability and debt\n- Review: roadmap revisited quarterly with sales and support\n# Questions?\n- Detailed release notes in the product wiki\n- Customer council nominations open until 20 December",
    extra: [
      {
        title: "Roadmap by quarter",
        kind: "roadmap",
        items: [
          "Q1: reporting pack and 2 payroll integrations shipped",
          "Q2: multi-site dashboard and compliance rule checks",
          "Q3: demand forecasting and holiday planning in app",
          "Q4: open API, SSO and enterprise audit controls",
        ],
      },
      {
        title: "Prioritisation scores",
        kind: "matrix",
        items: [
          "Reporting pack: impact 9, effort 4, score 2.25 overall",
          "Forecasting: impact 8, effort 7, score 1.14 overall",
          "Open API: impact 7, effort 6, score 1.17 overall",
          "SSO controls: impact 6, effort 3, score 2.00 overall",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Go-to-market plan pack",
    blurb: "Launch strategy, channels, pricing and first-year targets",
    kw: "go to market launch channels pricing acquisition strategy sales",
    hero: "megaphone",
    outline: "# Go-To-Market Plan\n- Loopwork launch plan · January to December 2027\n# Target customer\n- Segment: hospitality and retail sites with 20 to 200 staff\n- Buyer: operations manager or owner, decision within 30 days\n- Pain: rota chaos, unfilled shifts and payroll errors\n- Beachhead: independent restaurant groups with 3 to 15 sites\n# Channels and motion\n- Direct: outbound to 4,000 target groups in year one\n- Partners: payroll providers and hospitality associations\n- Content: rota templates and labour-cost guides for search traffic\n- Events: 6 trade shows with live demo stations\n# Pricing and packaging\n- Starter: $49 per site monthly, up to 30 staff included\n- Growth: $99 per site monthly, multi-site reporting included\n- Enterprise: custom pricing from $499 monthly per group\n- Trial: 14 days free, no card required, onboarding included\n# Year one targets\n- Customers: 2,000 paying sites by December 2027\n- Revenue: $180k monthly recurring revenue by year end\n- Acquisition cost: under $420 per site, payback in 5 months\n- Team: 4 sales hires and 1 partnerships manager by June\n# Next steps\n- Campaign assets and landing pages ready by 15 January\n- Partner agreements targeted for signature in February",
    extra: [
      {
        title: "Channel plan and budget",
        kind: "columns",
        items: [
          "Outbound sales: $240k budget, target 900 new sites in year",
          "Partnerships: $90k budget, target 600 sites via referrals",
          "Content and search: $70k budget, target 350 trial signups",
          "Events: $60k budget, 6 trade shows, target 150 sites",
        ],
      },
      {
        title: "Funnel targets",
        kind: "funnel",
        items: [
          "Visitors: 48,000 website visits targeted in year one",
          "Trials: 4,800 free trials at a 10% conversion rate",
          "Activated: 3,100 sites completing first published rota",
          "Paying: 2,000 sites converting at 65% of activated",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Competitor analysis pack",
    blurb: "Competitive landscape, positioning and differentiation",
    kw: "competitor analysis market positioning differentiation rivals comparison",
    hero: "target",
    outline: "# Competitor Analysis\n- Shift scheduling market · Prepared November 2026\n# The landscape\n- Incumbents: 3 large workforce platforms serving enterprise chains\n- Challengers: 5 venture-backed tools focused on hospitality\n- Substitutes: spreadsheets still used by an estimated 55% of sites\n- Pricing range: $2 to $9 per employee per month across rivals\n# How rivals position\n- Platform A: enterprise depth, slow setup, contracts from $15k\n- Tool B: hospitality focus, strong app, weak payroll links\n- Tool C: low price leader, limited support and reporting\n- Us: fast setup, payroll depth, priced per site not per head\n# Where we win and lose\n- Win: sites live in 1 day against a rival average of 3 weeks\n- Win: per-site pricing saves multi-site groups 31% on average\n- Lose: enterprise security reviews where SSO is mandatory\n- Lose: forecasting features that two rivals already ship\n# Strategic response\n- Build: SSO and audit logs scheduled for Q4 2027\n- Partner: payroll integrations as a switching-cost advantage\n- Message: lead with setup speed and per-site pricing\n- Watch: rival acquisition rumours and pricing changes monthly\n# Questions?\n- Full battlecards available to the sales team\n- Next competitor review scheduled for February 2027",
    extra: [
      {
        title: "Competitor comparison",
        kind: "compare",
        items: [
          "Setup time: Loopwork 1 day, rivals average 2 to 3 weeks",
          "Pricing: Loopwork per site, rivals $2 to $9 per employee",
          "Payroll links: Loopwork 6 providers, nearest rival has 3",
          "Support: Loopwork 4.8 stars, rival average 4.2 stars",
        ],
      },
      {
        title: "Win and loss reasons",
        kind: "chart-hbar",
        items: [
          "Setup speed: cited in 38% of wins over the last quarter",
          "Price: cited in 27% of wins, mainly multi-site groups",
          "Missing SSO: cited in 44% of enterprise losses to date",
          "Forecasting gap: cited in 19% of losses this quarter",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "User research findings pack",
    blurb: "Research methods, findings and product implications",
    kw: "user research findings interviews usability insights customers discovery",
    hero: "chat",
    outline: "# User Research Findings\n- Scheduling behaviour study · 42 interviews · October 2026\n# How we ran the study\n- Participants: 24 managers and 18 shift workers, 3 sectors\n- Methods: interviews, diary study and 12 usability sessions\n- Recruitment: customers plus prospects from partner panels\n- Analysis: themes coded independently by 2 researchers\n# What managers told us\n- Pain: chasing shift swaps takes 3.5 hours every week\n- Workaround: 17 of 24 managers keep a private backup spreadsheet\n- Trust: automation accepted only with a clear undo option\n- Reporting: labour cost needed daily, not at month end\n# What staff told us\n- Notice: shifts published 5 days ahead on average, want 14\n- Fairness: weekend allocation is the top source of complaints\n- Mobile: 16 of 18 staff check rotas only on their phone\n- Swaps: staff prefer arranging swaps directly with colleagues\n# Implications for product\n- Build: publish-ahead reminders and fairness indicators\n- Build: one-tap undo on every automated scheduling action\n- Design: mobile-first swap flow with manager approval\n- Measure: track swap resolution time as a core metric\n# Thank you\n- Full research report and recordings in the team drive\n- Next study: onboarding usability, recruiting in January",
    extra: [
      {
        title: "Key findings summary",
        kind: "spotlight",
        items: [
          "Swap chasing: 3.5 hours weekly per manager on average",
          "Notice period: staff want 14 days, currently get 5 days",
          "Fairness: weekend shifts drive most staff complaints",
          "Mobile: 89% of staff check rotas only on phones",
        ],
      },
      {
        title: "Research sample",
        kind: "table",
        items: [
          "Managers interviewed: 24 across hospitality, retail, care",
          "Shift workers: 18 participants, ages 19 to 54 years",
          "Usability sessions: 12 moderated, 45 minutes each",
          "Diary study: 15 participants over 2 full working weeks",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "MVP launch pack",
    blurb: "Minimum viable product scope, launch plan and success criteria",
    kw: "mvp launch minimum viable product scope beta release criteria",
    hero: "rocket",
    outline: "# MVP Launch Plan\n- Loopwork minimum viable product · Launching March 2027\n# The problem we solve first\n- Users: single-site hospitality managers with 20 to 60 staff\n- Pain: building weekly rotas takes 6 hours in spreadsheets\n- Promise: publish a fair rota in under 30 minutes\n- Out of scope: payroll, forecasting and multi-site controls\n# What ships in the MVP\n- Core: drag-and-drop rota builder with conflict warnings\n- Staff app: view shifts, request swaps, set availability\n- Notifications: email and push when rotas are published\n- Admin: roles, permissions and basic labour-cost totals\n# Beta and launch plan\n- Beta: 40 sites onboarded in February, weekly feedback calls\n- Launch: public release 16 March with waitlist of 1,900 sites\n- Support: extended hours for the first 4 launch weeks\n- Pricing: founding customers locked at $39 per site monthly\n# Success criteria\n- Activation: 70% of trials publish a first rota in week one\n- Retention: 85% of beta sites still active after 8 weeks\n- Satisfaction: average rating of 4.5 stars or higher\n- Decision: proceed to payroll integration if criteria are met\n# Next steps\n- Beta invitations sent on 26 January 2027\n- Launch checklist review every Friday from February",
    extra: [
      {
        title: "MVP scope checklist",
        kind: "checklist",
        items: [
          "Rota builder: drag-and-drop with conflict warnings included",
          "Staff app: shift view, swaps and availability included",
          "Notifications: email and push on rota publish included",
          "Excluded: payroll export, forecasting, multi-site controls",
        ],
      },
      {
        title: "Launch timeline",
        kind: "timeline",
        items: [
          "26 January: beta invitations to 40 selected sites",
          "February: beta feedback cycles and critical fixes only",
          "16 March: public launch to 1,900-site waitlist",
          "April: success criteria review and roadmap decision",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Fundraising update pack",
    blurb: "Round progress, investor pipeline and use of funds",
    kw: "fundraising update investors seed round pipeline term sheet capital",
    hero: "gem",
    outline: "# Fundraising Update\n- Seed round progress · Loopwork · December 2026\n# Round summary\n- Target: $1.2M seed at a $7.5M pre-money valuation\n- Committed: $840k from 6 investors, 70% of target\n- Lead investor: term sheet signed with Northgate Ventures\n- Close: final close targeted for 30 January 2027\n# Investor pipeline\n- In diligence: 4 funds reviewing metrics and customer calls\n- Meetings held: 23 investor meetings since October\n- Conversion: 6 of 23 meetings reached term discussions\n- Remaining: $360k allocation open for strategic angels\n# Use of funds\n- Product: 55% to hire 3 engineers and 1 designer\n- Go-to-market: 30% for sales team and partner programme\n- Operations: 15% for support coverage and compliance\n- Runway: 18 months to Series A metrics at planned burn\n# Milestones the round funds\n- Revenue: $180k monthly recurring revenue by end of 2027\n- Customers: 2,000 paying sites across 3 sectors\n- Product: forecasting and enterprise controls shipped\n- Team: grow from 14 to 26 people by December 2027\n# Thank you\n- Data room access available for qualified investors\n- Founder calls available throughout December",
    extra: [
      {
        title: "Round progress",
        kind: "funnel",
        items: [
          "Investor meetings: 23 held since the round opened in October",
          "Term discussions: 6 investors reached detailed discussions",
          "Committed: $840k signed from 6 investors to date",
          "Remaining allocation: $360k open until 30 January 2027",
        ],
      },
      {
        title: "Use of funds",
        kind: "chart-donut",
        items: [
          "Product and engineering: 55% of $1.2M, four new hires",
          "Go-to-market: 30% for sales team and partnerships",
          "Operations: 15% for support, compliance and tooling",
          "Runway: 18 months at planned burn of $92k monthly",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Startup financials pack",
    blurb: "Revenue model, unit economics and three-year forecast",
    kw: "startup financials forecast unit economics revenue model burn runway",
    hero: "chart",
    outline: "# Startup Financials\n- Loopwork financial plan · 2027 to 2029 forecast\n# Revenue model\n- Pricing: $49 to $99 per site monthly, average $91 today\n- Customers: 640 sites growing to 2,000 by end of 2027\n- Expansion: multi-site groups add 2.4 sites on average\n- Churn: 1.1% of sites monthly, improving with onboarding\n# Unit economics\n- Acquisition cost: $390 per site across all channels\n- Lifetime value: $4,150 per site at current retention\n- LTV to CAC ratio: 10.6 to 1, payback in 4.3 months\n- Gross margin: 81% after hosting and support costs\n# Three-year forecast\n- 2027: revenue $1.9M, operating loss of $640k planned\n- 2028: revenue $4.6M, approaching break-even by Q4\n- 2029: revenue $9.8M, operating margin of 14% forecast\n- Cash: seed round funds plan through to mid-2028\n# Key assumptions and risks\n- Assumption: win rate holds at 28% of qualified trials\n- Assumption: pricing increase of 6% in January 2028\n- Risk: payroll partner fees rising above 4% of revenue\n- Sensitivity: 20% slower growth extends burn by $310k\n# Questions?\n- Full model available in the investor data room\n- Finance lead available for detailed walkthrough calls",
    extra: [
      {
        title: "Forecast summary",
        kind: "chart-bar",
        items: [
          "2027 revenue: $1.9M with 2,000 sites by year end",
          "2028 revenue: $4.6M with break-even targeted in Q4",
          "2029 revenue: $9.8M with 14% operating margin forecast",
          "Gross margin: 81% today, rising to 84% by 2029",
        ],
      },
      {
        title: "Unit economics",
        kind: "stats",
        items: [
          "CAC: $390 per site blended across all channels",
          "LTV: $4,150 per site at 1.1% monthly churn",
          "Payback: 4.3 months of gross profit per new site",
          "LTV to CAC: 10.6 to 1 at current pricing levels",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Team hiring plan pack",
    blurb: "Hiring priorities, roles, process and onboarding plan",
    kw: "hiring plan recruitment roles team growth headcount interviews",
    hero: "handshake",
    outline: "# Team Hiring Plan 2027\n- Loopwork people plan · Growing from 14 to 26 staff\n# Why we are hiring\n- Growth: customer base tripling during 2027\n- Gaps: enterprise features need senior engineering depth\n- Support: ticket volume up 120% in 6 months\n- Sales: founder-led sales no longer scales beyond 1,000 sites\n# Roles and sequence\n- Q1: 2 engineers, 1 designer, 1 support specialist\n- Q2: 2 account executives, 1 partnerships manager\n- Q3: 1 data engineer, 1 customer success manager\n- Q4: 1 engineering manager, 1 content marketer\n# Hiring process\n- Sourcing: referrals first, then specialist job boards\n- Interviews: structured scorecards for every role\n- Work sample: paid half-day task for final candidates\n- Decision: offer within 5 working days of final interview\n# Budget and onboarding\n- Budget: $1.05M total payroll increase across 2027\n- Equity: option pool refreshed to 12% fully diluted\n- Onboarding: buddy system and 30-60-90 day plans\n- Retention: salary benchmarking reviewed every 6 months\n# Next steps\n- First 4 job descriptions published by 9 January\n- Hiring managers trained on structured interviewing",
    extra: [
      {
        title: "Hiring by quarter",
        kind: "kanban",
        items: [
          "Q1 hires: 2 engineers, 1 designer, 1 support specialist",
          "Q2 hires: 2 account executives, 1 partnerships manager",
          "Q3 hires: 1 data engineer, 1 customer success manager",
          "Q4 hires: 1 engineering manager, 1 content marketer",
        ],
      },
      {
        title: "Headcount and cost",
        kind: "table",
        items: [
          "Engineering: 9 to 14 people, largest team by end of 2027",
          "Sales and marketing: 2 to 6 people across the year",
          "Customer success: 2 to 4 people including support",
          "Total payroll: $2.4M planned for the 2027 financial year",
        ],
      },
    ],
  },
  {
    cat: "Startup",
    name: "Accelerator application pack",
    blurb: "Application narrative covering team, traction and programme fit",
    kw: "accelerator application startup programme cohort mentors demo day",
    hero: "sparkles",
    outline: "# Accelerator Application\n- Loopwork · Spring 2027 cohort application\n# What we are building\n- Product: scheduling software for shift-based teams\n- Problem: rotas built in spreadsheets cost managers 6 hours weekly\n- Solution: publish fair rotas in 30 minutes from any device\n- Vision: the operating system for hourly-work businesses\n# Traction so far\n- Customers: 640 paying sites, $58k monthly recurring revenue\n- Growth: 14% month on month for 7 consecutive months\n- Retention: 93% of sites renew after 12 months\n- Waitlist: 1,900 sites registered for new feature launches\n# The team\n- Founders: hospitality operator and scheduling software engineer\n- Team: 14 people across product, engineering and support\n- Advisors: former VP Sales at a workforce platform, payroll expert\n- Commitment: both founders full-time since January 2025\n# Why this programme\n- Goals: enterprise sales playbook and US market entry\n- Mentors: seeking guidance on pricing and partnerships\n- Network: introductions to hospitality groups and payroll partners\n- Demo day: raising seed extension conversations in autumn 2027\n# Thank you\n- founders@loopwork.example · Product demo on request\n- Customer references available for programme reviewers",
    extra: [
      {
        title: "Traction snapshot",
        kind: "stats",
        items: [
          "Revenue: $58k MRR growing 14% month on month",
          "Customers: 640 paying sites across 3 sectors",
          "Retention: 93% annual renewal rate among sites",
          "Team: 14 people, both founders full-time since 2025",
        ],
      },
      {
        title: "Programme goals",
        kind: "checklist",
        items: [
          "Enterprise sales: build repeatable playbook by June 2027",
          "US entry: first 50 US sites signed during programme",
          "Partnerships: 2 payroll integrations launched by autumn",
          "Fundraising: seed extension terms targeted by demo day",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Financial report pack",
    blurb: "Periodic financial results with commentary and outlook",
    kw: "financial report results revenue profit balance sheet commentary",
    hero: "chart",
    outline: "# Financial Report — Q3 2026\n- Meridian Group · Finance department · November 2026\n# Results summary\n- Revenue: $10.4M in Q3, up 9% year on year\n- Operating profit: $1.5M, margin of 14.4% for the quarter\n- Net profit: $1.1M after interest and tax charges\n- Cash generated from operations: $1.8M in the quarter\n# Revenue and margin analysis\n- Volume: units shipped up 6%, price contributed 3% growth\n- Mix: higher-margin services now 34% of total revenue\n- Gross margin: 38.2%, up 1.1 points on material savings\n- Overheads: $2.9M, held 2% below budget for the quarter\n# Balance sheet and cash\n- Cash: $5.7M at quarter end, net debt of $2.1M\n- Receivables: debtor days improved from 47 to 41 days\n- Inventory: $3.4M, down $400k after range rationalisation\n- Covenants: all bank covenants met with headroom above 30%\n# Outlook\n- Q4 forecast: revenue $10.9M, operating margin of 15%\n- Full year: revenue $39.3M, ahead of original $38M plan\n- Investment: $2.3M warehouse automation approved for 2027\n- Watch items: wage inflation and energy contract renewal\n# Questions?\n- Detailed management accounts in the appendix\n- Finance team available for follow-up sessions",
    extra: [
      {
        title: "Quarterly results trend",
        kind: "chart-line",
        items: [
          "Q1: revenue $8.6M, operating profit $1.1M, margin 12.8%",
          "Q2: revenue $9.4M, operating profit $1.3M, margin 13.9%",
          "Q3: revenue $10.4M, operating profit $1.5M, margin 14.4%",
          "Q4 forecast: revenue $10.9M, profit $1.6M, margin 15.0%",
        ],
      },
      {
        title: "Cash and debt position",
        kind: "ledger",
        items: [
          "Cash balance: $5.7M at 30 September 2026 quarter end",
          "Borrowings: $7.8M term loan, repayments $210k quarterly",
          "Net debt: $2.1M, down from $3.4M at the start of 2026",
          "Covenant headroom: above 30% on all bank measures",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Budget proposal pack",
    blurb: "Department budget request with justification and expected return",
    kw: "budget proposal department request justification return approval spending",
    hero: "calendar2",
    outline: "# Budget Proposal 2027\n- Customer support department · Submitted November 2026\n# What we are requesting\n- Total budget: $1.86M for 2027, up 8% on 2026 spend\n- Headcount: 3 additional support specialists from March\n- Tools: $96k for helpdesk automation and quality monitoring\n- Training: $42k for product certification across the team\n# Why the investment is needed\n- Volume: tickets up 34% year on year to 8,900 monthly\n- Service: first response time slipped from 2 to 5 hours\n- Quality: satisfaction score down from 94% to 89%\n- Risk: 2 enterprise renewals cite support responsiveness\n# Expected return\n- Response time: back under 2 hours within one quarter\n- Satisfaction: recover to 93% or higher by June 2027\n- Deflection: automation resolves 18% of tickets without agents\n- Retention: protect $2.4M of enterprise revenue at renewal\n# Alternatives considered\n- Option A: overtime only, saves $180k but burnout risk high\n- Option B: outsource overflow, quality control concerns remain\n- Option C: this proposal, phased hiring tied to volume triggers\n- Recommendation: approve option C with quarterly review points\n# Next steps\n- Decision requested at the December budget review\n- Recruitment to begin in January if approved",
    extra: [
      {
        title: "Budget breakdown",
        kind: "chart-hbar",
        items: [
          "Salaries: $1.42M for 21 staff including 3 new hires",
          "Tools and licences: $96k for automation and monitoring",
          "Training: $42k for certification and coaching programme",
          "Overheads: $302k allocated for space, IT and management",
        ],
      },
      {
        title: "Return on investment",
        kind: "stats",
        items: [
          "Tickets: 8,900 monthly, growing 34% year on year",
          "Response time: from 5 hours back to under 2 hours",
          "Automation: 18% of tickets resolved without an agent",
          "Revenue protected: $2.4M enterprise renewals in 2027",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Investment portfolio pack",
    blurb: "Portfolio performance, allocation and rebalancing recommendations",
    kw: "investment portfolio performance allocation returns rebalancing assets",
    hero: "gem",
    outline: "# Investment Portfolio Review\n- Client portfolio review · November 2026 · Prepared by Hartwell Wealth\n# Performance summary\n- Portfolio value: $842,000, up 7.4% over the last 12 months\n- Benchmark: balanced index returned 6.1% over the same period\n- Income: $21,400 of dividends and interest received this year\n- Contributions: $18,000 added, withdrawals of $6,000 taken\n# Current allocation\n- Equities: 58% across UK, US and global index funds\n- Bonds: 27% in government and investment-grade corporate bonds\n- Property: 8% in a diversified real estate fund\n- Cash: 7% held for planned spending and opportunities\n# What drove returns\n- Equities: US holdings up 12.3%, UK holdings up 4.8%\n- Bonds: steady 3.2% return as rates stabilised\n- Costs: total ongoing charges of 0.42% across the portfolio\n- Currency: sterling strength reduced overseas gains by 1.1%\n# Recommendations\n- Rebalance: trim equities back to the 55% target weight\n- Tax: use remaining ISA allowance of $9,200 before April\n- Cash: hold 12 months of planned withdrawals in reserve\n- Review: risk profile unchanged, next review in May 2027\n# Thank you\n- Your adviser is available for questions after the meeting\n- Full valuation and transaction history in the appendix",
    extra: [
      {
        title: "Asset allocation",
        kind: "chart-donut",
        items: [
          "Equities: 58% of portfolio across global index funds",
          "Bonds: 27% government and investment-grade corporate",
          "Property: 8% diversified real estate fund holdings",
          "Cash: 7% reserve for spending and opportunities",
        ],
      },
      {
        title: "Performance by holding",
        kind: "table",
        items: [
          "US equity fund: up 12.3% over 12 months, 24% weight",
          "UK equity fund: up 4.8% over 12 months, 18% weight",
          "Bond fund: up 3.2% over 12 months, 27% weight",
          "Property fund: up 2.6% over 12 months, 8% weight",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Quarterly earnings pack",
    blurb: "Earnings presentation for analysts and shareholders",
    kw: "quarterly earnings results analysts shareholders guidance revenue eps",
    hero: "growth",
    outline: "# Quarterly Earnings — Q3 2026\n- Northwind Labs · Earnings presentation · 5 November 2026\n# Headline numbers\n- Revenue: $4.2M, up 18% year on year, ahead of guidance\n- Adjusted EBITDA: $620k, margin of 14.8% for the quarter\n- Earnings per share: $0.09 diluted, against $0.04 last year\n- Operating cash flow: $710k, conversion of 115% of EBITDA\n# Segment performance\n- Enterprise: revenue $2.4M, up 26%, now 58% of total\n- Mid-market: revenue $1.3M, up 11% year on year\n- Small business: revenue $500k, flat as focus shifts upmarket\n- International: 22% of revenue, up from 17% a year ago\n# Costs and investment\n- Headcount: 86 employees, up 9 in the quarter\n- R&D spend: 19% of revenue, focused on reporting suite\n- Sales capacity: 4 enterprise account executives added\n- One-off costs: $140k office move, excluded from adjusted figures\n# Guidance and outlook\n- Q4 guidance: revenue $4.6M to $4.8M, EBITDA margin 15%\n- Full year: revenue guidance raised to $16.5M to $17.1M\n- 2027 priorities: marketplace launch and European expansion\n- Capital: no dividend planned, cash retained for growth\n# Questions?\n- Analyst Q and A follows this presentation\n- Replay and transcript available on the investor site",
    extra: [
      {
        title: "Revenue by segment",
        kind: "chart-bar",
        items: [
          "Enterprise: $2.4M in Q3, up 26% year on year growth",
          "Mid-market: $1.3M in Q3, up 11% year on year growth",
          "Small business: $0.5M in Q3, flat year on year overall",
          "International share: 22% of revenue, up 5 points yearly",
        ],
      },
      {
        title: "Guidance summary",
        kind: "ledger",
        items: [
          "Q4 revenue: $4.6M to $4.8M guided range for the quarter",
          "Q4 EBITDA margin: approximately 15% expected in Q4",
          "Full-year revenue: $16.5M to $17.1M, guidance raised",
          "Cash position: $9.6M, no debt drawn at quarter end",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Cost reduction plan pack",
    blurb: "Savings initiatives, targets and implementation timeline",
    kw: "cost reduction savings efficiency plan procurement overheads targets",
    hero: "target",
    outline: "# Cost Reduction Plan\n- Group efficiency programme · 2027 target: $2.8M savings\n# Why action is needed\n- Cost base: overheads grew 14% while revenue grew 7%\n- Margin: operating margin compressed from 16% to 13.6%\n- Benchmark: support costs 22% above peer group median\n- Goal: restore 15% margin without cutting customer-facing roles\n# Where savings will come from\n- Procurement: renegotiate top 20 supplier contracts, save $900k\n- Property: consolidate 2 offices into one site, save $640k yearly\n- Systems: retire 6 overlapping software tools, save $380k\n- Process: automate invoice processing, save $420k in staff time\n# Implementation timeline\n- Q1: supplier renegotiations and software consolidation\n- Q2: office move and invoice automation pilot in finance\n- Q3: automation rollout to all departments and regions\n- Q4: benefits audit and 2028 efficiency pipeline agreed\n# Guardrails and tracking\n- Service: customer response times monitored weekly\n- People: no compulsory redundancies in this programme\n- Tracking: savings validated by finance before being claimed\n- Reporting: monthly progress to the executive committee\n# Next steps\n- Department heads to confirm initiatives by 15 December\n- Programme office staffed from January 2027",
    extra: [
      {
        title: "Savings by initiative",
        kind: "chart-hbar",
        items: [
          "Procurement renegotiation: $900k annual saving targeted",
          "Property consolidation: $640k annual saving from 2027",
          "Invoice automation: $420k staff time saving targeted",
          "Software consolidation: $380k licence saving targeted",
        ],
      },
      {
        title: "Programme timeline",
        kind: "roadmap",
        items: [
          "Q1 2027: supplier deals signed, 6 tools retired",
          "Q2 2027: office consolidation and automation pilot",
          "Q3 2027: automation rollout across all departments",
          "Q4 2027: benefits audit, $2.8M run-rate confirmed",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Loan proposal pack",
    blurb: "Borrowing proposal with purpose, repayment and security",
    kw: "loan proposal borrowing bank finance repayment security credit",
    hero: "lock",
    outline: "# Loan Proposal\n- Corvid Manufacturing · $1.5M term loan application · 2026\n# Purpose of borrowing\n- Investment: new CNC machining centre costing $1.9M\n- Loan requested: $1.5M over 7 years, balance from cash reserves\n- Benefit: capacity up 35%, lead times cut from 31 to 19 days\n- Orders: $4.2M of contracted work requires the added capacity\n# Business performance\n- Revenue: $18.4M in 2025, growing 8% a year for 3 years\n- EBITDA: $2.6M, margin of 14.1% in the last financial year\n- Customers: top client is 18% of revenue, no single dependency\n- Order book: $6.8M confirmed, covering 4.5 months of sales\n# Repayment capacity\n- Debt service: annual repayments of $268k including interest\n- Coverage: EBITDA covers debt service 4.1 times over\n- Stress test: coverage stays above 2.5 times at 15% lower sales\n- Cash flow: operating cash generation averaged $2.2M yearly\n# Security and terms sought\n- Security: charge over the new machine and company assets\n- Term: 7 years, fixed rate preferred for budget certainty\n- Covenants: leverage and interest cover tested annually\n- Drawdown: February 2027 on machine delivery and installation\n# Thank you\n- Management accounts and forecasts in the appendix\n- Directors available for lender questions this week",
    extra: [
      {
        title: "Loan structure",
        kind: "ledger",
        items: [
          "Amount: $1.5M term loan toward $1.9M machine purchase",
          "Term: 7 years, monthly repayments from March 2027",
          "Repayments: $268k annually including interest charges",
          "Security: charge over machine and company assets",
        ],
      },
      {
        title: "Repayment capacity",
        kind: "stats",
        items: [
          "EBITDA: $2.6M last year, margin of 14.1% of revenue",
          "Coverage: debt service covered 4.1 times by EBITDA",
          "Stress case: coverage above 2.5 times at lower sales",
          "Order book: $6.8M confirmed, 4.5 months of revenue",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Tax planning pack",
    blurb: "Tax position, allowances and planning actions for the year",
    kw: "tax planning allowances relief deductions year end adviser",
    hero: "ruler",
    outline: "# Tax Planning Review\n- Prepared for the Patel family · November 2026 · Hartwell Wealth\n# Your current position\n- Income: combined household income of $148,000 this tax year\n- Tax paid: estimated $31,400 across income and capital gains\n- Pensions: contributions of $24,000 made so far this year\n- Investments: $86,000 held outside tax wrappers\n# Allowances still available\n- ISA allowance: $23,000 unused across both of you\n- Pension allowance: $36,000 of annual allowance remaining\n- Capital gains: $3,000 exemption each still unused this year\n- Gift allowance: $3,000 each available for family gifts\n# Planning actions recommended\n- Pension: add $18,000 before April to gain higher-rate relief\n- ISA: move $23,000 from taxable accounts into ISAs\n- Gains: realise $6,000 of gains within exemptions this year\n- Wills: review inheritance tax position, estate currently $1.1M\n# Deadlines and next steps\n- Deadline: pension and ISA actions before 5 April 2027\n- Records: gather P60s, interest certificates and gain reports\n- Meeting: confirm actions at our December review call\n- Note: rules can change, advice based on current legislation\n# Thank you\n- Your adviser will confirm agreed actions in writing\n- Next tax review scheduled for October 2027",
    extra: [
      {
        title: "Allowances tracker",
        kind: "checklist",
        items: [
          "ISA allowance: $23,000 unused, deadline 5 April 2027",
          "Pension allowance: $36,000 remaining this tax year",
          "Capital gains exemption: $3,000 each, $6,000 combined",
          "Gift allowance: $3,000 each available this tax year",
        ],
      },
      {
        title: "Estimated tax saving",
        kind: "ledger",
        items: [
          "Pension top-up: $18,000 contribution, relief worth $7,200",
          "ISA transfers: $23,000 sheltered from future tax charges",
          "Gain harvesting: $6,000 realised within exemptions",
          "Total estimated saving: approximately $9,800 this year",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Personal finance plan pack",
    blurb: "Household budget, savings goals and debt payoff plan",
    kw: "personal finance budget savings goals debt household money plan",
    hero: "checklist",
    outline: "# Personal Finance Plan\n- The Ahmed household · Plan for 2027 · Reviewed November 2026\n# Where you stand\n- Income: take-home pay of $5,850 monthly combined\n- Spending: average $5,210 monthly over the last 6 months\n- Savings: $9,400 across instant-access and ISA accounts\n- Debt: $6,800 credit card balance at 22.9% APR\n# Monthly budget reset\n- Housing and bills: $1,940, including mortgage and utilities\n- Food and transport: $1,180 after meal-planning changes\n- Subscriptions: cut from $214 to $96 monthly\n- Fun money: $400 protected so the plan stays sustainable\n# Goals for 2027\n- Emergency fund: build from $9,400 to $15,000 by October\n- Debt: clear the $6,800 card balance by June 2027\n- Holiday: save $3,600 for a family trip in August\n- Pension: increase contributions by 2% from April pay rise\n# How we will stay on track\n- Automation: savings move on payday, before spending starts\n- Check-in: 30-minute money review on the first Sunday monthly\n- Rules: purchases over $150 wait 48 hours before buying\n- Milestones: celebrate each $2,500 saved with a family treat\n# Thank you\n- Plan summary and budget sheet shared by email\n- Next review booked for February 2027",
    extra: [
      {
        title: "Monthly budget",
        kind: "chart-donut",
        items: [
          "Housing and bills: $1,940 monthly, 33% of take-home pay",
          "Food and transport: $1,180 monthly after planned changes",
          "Savings and debt: $940 monthly toward goals and card payoff",
          "Lifestyle: $1,150 monthly including fun money allowance",
        ],
      },
      {
        title: "Savings goals timeline",
        kind: "timeline",
        items: [
          "June 2027: credit card balance of $6,800 fully cleared",
          "August 2027: $3,600 holiday fund saved and spent",
          "October 2027: emergency fund reaches $15,000 target",
          "December 2027: review plan and set 2028 goals together",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Insurance proposal pack",
    blurb: "Cover recommendation with risks, options and premium comparison",
    kw: "insurance proposal cover premium risk protection policy broker",
    hero: "shield",
    outline: "# Insurance Proposal\n- Prepared for Brightpath Tutoring · Renewal January 2027\n# Risks we are covering\n- Public liability: students and parents on your premises\n- Professional indemnity: advice and exam preparation services\n- Property: equipment and contents across 3 centres\n- Business interruption: closure after fire or flood damage\n# Recommended cover\n- Public liability: $5M limit, required by school contracts\n- Professional indemnity: $2M limit including safeguarding claims\n- Property: $180k contents cover, new-for-old replacement\n- Interruption: 12 months cover for $420k gross profit\n# Premium comparison\n- Current insurer: $8,940 yearly with $1,000 excess\n- Option A: $8,210 yearly, same cover, $500 excess\n- Option B: $7,480 yearly, interruption cover reduced to 6 months\n- Recommendation: option A for cover quality and lower excess\n# What happens next\n- Confirm: option selection by 12 December 2026\n- Documents: policy schedule issued within 5 working days\n- Payment: monthly instalments available at no extra cost\n- Review: mid-term check if student numbers pass 900\n# Thank you\n- Your broker is available to talk through the options\n- Claims helpline details included in the policy pack",
    extra: [
      {
        title: "Cover summary",
        kind: "table",
        items: [
          "Public liability: $5M limit, school contract requirement",
          "Professional indemnity: $2M including safeguarding claims",
          "Property contents: $180k across 3 tutoring centres",
          "Business interruption: 12 months, $420k gross profit",
        ],
      },
      {
        title: "Premium options",
        kind: "pricing",
        items: [
          "Current renewal: $8,940 yearly with $1,000 policy excess",
          "Option A recommended: $8,210 yearly, $500 excess applies",
          "Option B budget: $7,480 yearly, 6 months interruption",
          "Monthly payment: instalments available at no extra cost",
        ],
      },
    ],
  },
  {
    cat: "Finance",
    name: "Audit findings pack",
    blurb: "Audit scope, findings, ratings and management actions",
    kw: "audit findings internal controls assurance recommendations actions",
    hero: "check",
    outline: "# Audit Findings Report\n- Internal audit · Procurement controls · November 2026\n# Scope and approach\n- Scope: purchase-to-pay process across 4 departments\n- Period: transactions from January to September 2026\n- Testing: 120 invoices sampled from 9,400 processed\n- Interviews: 14 staff across procurement and finance\n# Findings summary\n- High: 1 finding, purchase orders raised after invoices in 18% of cases\n- Medium: 3 findings, including supplier bank detail changes\n- Low: 4 findings, mostly documentation and filing gaps\n- Positive: three-way matching worked in 96% of sampled invoices\n# Root causes\n- Process: urgent orders bypass the approval workflow\n- Systems: no automated alert on supplier bank changes\n- Training: 9 new starters missed procurement induction\n- Ownership: unclear accountability for contract renewals\n# Management actions agreed\n- Action: system block on invoices without purchase orders, January\n- Action: call-back verification for bank changes, immediate\n- Action: procurement induction for all new starters, December\n- Follow-up: audit re-test scheduled for April 2027\n# Questions?\n- Full report issued to the audit committee\n- Action owners to update progress monthly",
    extra: [
      {
        title: "Findings by rating",
        kind: "chart-bar",
        items: [
          "High findings: 1 raised, purchase order compliance issue",
          "Medium findings: 3 raised, supplier controls included",
          "Low findings: 4 raised, documentation gaps mainly",
          "Total findings: 8 from 120 invoices sampled in audit",
        ],
      },
      {
        title: "Agreed actions tracker",
        kind: "checklist",
        items: [
          "Invoice block: system change live by 31 January 2027",
          "Bank verification: call-back process effective immediately",
          "Induction training: all new starters by December 2026",
          "Re-test audit: follow-up scheduled for April 2027",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Sales pitch pack",
    blurb: "Customer-focused pitch from problem to proposal and close",
    kw: "sales pitch customer proposal value proposition closing deal",
    hero: "megaphone",
    outline: "# Sales Pitch\n- Loopwork for Hartley Retail Group · Presented by Alex Morgan\n# The challenge you described\n- Rotas: store managers spend 6 hours weekly on scheduling\n- Cover: 9% of shifts unfilled across your 38 stores last quarter\n- Payroll: manual hours entry caused 214 pay queries in October\n- Cost: agency cover spend reached $310k in the last 12 months\n# How Loopwork helps\n- Build: publish a fair rota in 30 minutes per store weekly\n- Fill: staff claim open shifts in the app, cover rate up to 97%\n- Pay: hours flow to payroll automatically, errors down 80%\n- See: labour cost by store updated daily for area managers\n# Proof from similar retailers\n- Customer: 24-store fashion chain cut agency spend 42% in 6 months\n- Customer: grocery group reduced manager admin by 5 hours weekly\n- Results: average payback period of 4 months across retail clients\n- Reference: calls available with 2 retail operations directors\n# Proposal and next steps\n- Pilot: 6 stores for 8 weeks, success criteria agreed upfront\n- Price: $99 per store monthly, pilot stores free for month one\n- Rollout: remaining 32 stores over the following 6 weeks\n- Decision: pilot start date proposed for 12 January 2027\n# Thank you\n- Alex Morgan · alex@loopwork.example · Demo available today\n- Pilot proposal document shared after this meeting",
    extra: [
      {
        title: "Value summary",
        kind: "stats",
        items: [
          "Manager time: 6 hours weekly saved per store on rotas",
          "Shift cover: fill rate improved from 91% to 97% typical",
          "Agency spend: reduced 42% in comparable retail chain",
          "Payback: average 4 months across retail customers",
        ],
      },
      {
        title: "Pilot plan",
        kind: "steps",
        items: [
          "Step 1: agree success criteria and 6 pilot stores",
          "Step 2: onboard managers, live within 1 week",
          "Step 3: 8-week pilot with weekly results reviews",
          "Step 4: rollout decision and 32-store launch plan",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Product demo pack",
    blurb: "Structured demo flow with scenarios and customer outcomes",
    kw: "product demo walkthrough features scenario customer presentation software",
    hero: "laptop",
    outline: "# Product Demo\n- Loopwork live demonstration · 30 minutes plus questions\n# What we will cover\n- Scenario: a manager building next week rota for 42 staff\n- Scenario: a staff member swapping a shift from their phone\n- Scenario: an area manager checking labour cost across stores\n- Close: pricing, pilot options and your questions\n# Building the rota\n- Start: copy last week rota and adjust for holidays in 2 clicks\n- Checks: rest breaks, skills and availability flagged instantly\n- Publish: staff notified by app and email in one action\n- Time: full rota published in under 30 minutes\n# Staff experience\n- App: shifts, pay estimate and holiday balance in one view\n- Swaps: request a swap, manager approves in 2 taps\n- Availability: staff set recurring availability once\n- Result: swap requests resolved in 4 hours on average\n# Management visibility\n- Dashboard: labour cost percentage by store, updated daily\n- Alerts: unfilled shifts flagged 72 hours ahead\n- Reports: overtime, absence and agency use by region\n- Export: payroll file generated in 1 click each period\n# Questions?\n- Trial accounts available for your team today\n- Pilot proposal can be shared after this session",
    extra: [
      {
        title: "Demo agenda",
        kind: "agenda",
        items: [
          "Minutes 0 to 5: your current process and pain points",
          "Minutes 5 to 15: rota building scenario, 42 staff",
          "Minutes 15 to 22: staff app and shift swap flow",
          "Minutes 22 to 30: dashboards, pricing and next steps",
        ],
      },
      {
        title: "Outcomes to watch",
        kind: "checklist",
        items: [
          "Rota time: published in under 30 minutes per store",
          "Conflict checks: rest breaks and skills flagged instantly",
          "Swap resolution: 4 hours average from request to approval",
          "Labour cost: daily visibility by store and region",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Sales training pack",
    blurb: "Training session on discovery, objection handling and closing",
    kw: "sales training discovery objections closing skills coaching team",
    hero: "mic",
    outline: "# Sales Training Session\n- Discovery skills workshop · Sales team · November 2026\n# Why discovery matters\n- Data: deals with 3 discovery calls close at 34%, against 18%\n- Problem: reps pitch features before understanding cost of pain\n- Goal: every rep runs a structured 30-minute discovery call\n- Measure: discovery quality scored on call recordings monthly\n# The discovery framework\n- Situation: current process, team size, tools in use today\n- Pain: where it breaks, how often, who it affects\n- Impact: cost in time, money or risk, quantified together\n- Decision: who signs, what criteria, what timeline\n# Practice exercises\n- Exercise 1: paired role play, retail operations manager scenario\n- Exercise 2: question ladder drill, 10 minutes per rep\n- Exercise 3: call recording review, spot missed impact questions\n- Feedback: scorecards shared within 24 hours of the session\n# Commitments and follow-up\n- Commitment: discovery notes completed within 1 hour of calls\n- Commitment: no proposal sent without quantified impact\n- Coaching: managers join 2 discovery calls per rep monthly\n- Review: close rates and call scores reviewed in January\n# Thank you\n- Framework one-pager in the sales playbook\n- Next session: objection handling, 9 December",
    extra: [
      {
        title: "Discovery question bank",
        kind: "qa",
        items: [
          "Situation: how are rotas built across your stores today",
          "Pain: where does the process break down most often",
          "Impact: what does an unfilled shift cost the business",
          "Decision: who else needs to approve a change like this",
        ],
      },
      {
        title: "Close rate by discovery depth",
        kind: "chart-bar",
        items: [
          "No discovery call: 11% close rate across 214 deals",
          "One discovery call: 18% close rate across 386 deals",
          "Two discovery calls: 26% close rate across 298 deals",
          "Three or more calls: 34% close rate across 176 deals",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Territory plan pack",
    blurb: "Territory segmentation, targets and account priorities",
    kw: "territory plan accounts segmentation targets pipeline coverage quota",
    hero: "pin",
    outline: "# Territory Plan 2027\n- Northern territory · Account executive: Jordan Ellis\n# Territory snapshot\n- Accounts: 214 target accounts across retail and hospitality\n- Current customers: 38 sites generating $41k monthly revenue\n- Quota: $620k new annual recurring revenue for 2027\n- Pipeline: $890k open, coverage of 1.4 times quota\n# Segmentation and priorities\n- Tier 1: 24 groups with 10 or more sites, named account plans\n- Tier 2: 70 groups with 3 to 9 sites, quarterly campaigns\n- Tier 3: 120 single sites, partner and inbound led\n- Focus: tier 1 accounts represent 58% of quota potential\n# Activity plan\n- Outreach: 40 new account touches weekly, tier 1 first\n- Meetings: target 12 discovery meetings monthly\n- Events: 3 regional trade shows with speaking slots\n- Partners: 6 payroll and POS partners for referrals\n# Risks and support needed\n- Risk: 2 tier 1 accounts locked into rival contracts until June\n- Risk: travel time across territory averages 9 hours weekly\n- Support: solutions engineer time for tier 1 evaluations\n- Support: marketing campaign for northern retail groups in Q2\n# Next steps\n- Account plans for tier 1 complete by 19 December\n- Territory review with sales leadership in January",
    extra: [
      {
        title: "Territory segmentation",
        kind: "columns",
        items: [
          "Tier 1: 24 groups, 10 or more sites, named plans",
          "Tier 2: 70 groups, 3 to 9 sites, quarterly campaigns",
          "Tier 3: 120 single sites, partner and inbound led",
          "Customers: 38 sites, $41k monthly recurring revenue",
        ],
      },
      {
        title: "Pipeline coverage",
        kind: "funnel",
        items: [
          "Target accounts: 214 across retail and hospitality sectors",
          "Engaged accounts: 96 with meetings held or booked",
          "Qualified pipeline: $890k open, 1.4 times quota cover",
          "Quota: $620k new ARR targeted for the 2027 year",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Customer success review pack",
    blurb: "Quarterly business review with outcomes and renewal plan",
    kw: "customer success quarterly business review outcomes renewal adoption",
    hero: "heart",
    outline: "# Customer Success Review\n- Hartley Retail Group · Quarterly review · November 2026\n# Outcomes this quarter\n- Adoption: 36 of 38 stores publishing rotas in Loopwork weekly\n- Time saved: managers report 5.2 hours saved weekly per store\n- Shift fill rate: 96.8%, up from 91% before rollout\n- Agency spend: down 38% against the same quarter last year\n# Usage and health\n- Active users: 1,840 staff, 92% of invited employees\n- Swaps: 3,210 shift swaps approved through the app\n- Support: 46 tickets, average resolution 3.1 hours\n- Satisfaction: manager score of 4.7 out of 5 this quarter\n# Challenges and actions\n- Challenge: 2 stores still using spreadsheets for night shifts\n- Action: dedicated training session booked for December\n- Challenge: payroll export errors from outdated cost codes\n- Action: joint data cleanse completed, errors down 74%\n# Plan for next quarter\n- Expand: holiday planning module rollout in January\n- Integrate: connect new HR system launching in February\n- Review: annual contract renewal discussion in March\n- Goal: agency spend down a further 15% by end of Q1\n# Thank you\n- Your success manager remains your first point of contact\n- Next quarterly review proposed for February 2027",
    extra: [
      {
        title: "Quarterly outcomes",
        kind: "dashboard",
        items: [
          "Adoption: 36 of 38 stores active weekly in Loopwork",
          "Time saved: 5.2 hours weekly per store manager",
          "Shift fill rate: 96.8%, up from 91% pre-rollout",
          "Agency spend: down 38% year on year this quarter",
        ],
      },
      {
        title: "Health indicators",
        kind: "stats",
        items: [
          "Active users: 1,840 staff, 92% of those invited",
          "Shift swaps: 3,210 approved through the app in Q3",
          "Support resolution: 3.1 hours average per ticket",
          "Manager satisfaction: 4.7 out of 5 this quarter",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Pricing proposal pack",
    blurb: "Pricing options, inclusions and commercial terms for a client",
    kw: "pricing proposal quote packages tiers commercial terms discount",
    hero: "ticket2",
    outline: "# Pricing Proposal\n- Prepared for Hartley Retail Group · Valid until 31 January 2027\n# Understanding your needs\n- Scope: 38 stores, approximately 1,900 staff in total\n- Requirements: scheduling, swaps, payroll export, reporting\n- Timeline: pilot in January, full rollout by March 2027\n- Support: named account manager and priority support line\n# Recommended package\n- Growth plan: $99 per store monthly, all features included\n- Total: $3,762 monthly for 38 stores, billed annually\n- Onboarding: free for pilot stores, $250 per store thereafter\n- Price lock: rates fixed for 24 months on annual agreement\n# Alternative options\n- Starter plan: $49 per store monthly, core scheduling only\n- Enterprise plan: custom, adds SSO, audit logs, dedicated CSM\n- Monthly billing: available at a 10% premium to annual rates\n- Pilot: 6 stores free for the first month, no commitment\n# Commercial terms\n- Contract: 12-month initial term, auto-renewal with 60 days notice\n- Payment: annual invoice, 30-day payment terms as standard\n- Data: export your data at any time, no exit fees apply\n- Uptime: 99.9% service level with service credits included\n# Next steps\n- Confirm pilot stores and start date this week\n- Agreement sent for signature within 2 working days",
    extra: [
      {
        title: "Pricing tiers",
        kind: "pricing",
        items: [
          "Starter: $49 per store monthly, core scheduling features",
          "Growth: $99 per store monthly, reporting and payroll included",
          "Enterprise: from $499 monthly per group, SSO and audit logs",
          "Pilot: 6 stores free for month one, no commitment needed",
        ],
      },
      {
        title: "Total cost comparison",
        kind: "compare",
        items: [
          "Growth annual: $45,144 yearly for 38 stores combined",
          "Starter annual: $22,344 yearly, core features only",
          "Current agency spend: $310k yearly, target cut of 38%",
          "Estimated saving: $118k yearly against agency costs",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Sales kickoff pack",
    blurb: "Annual kickoff with targets, strategy and team priorities",
    kw: "sales kickoff annual targets strategy motivation team launch",
    hero: "trophy",
    outline: "# Sales Kickoff 2027\n- Loopwork sales team · 12 January 2027 · Manchester\n# Last year in review\n- Revenue: $1.9M new ARR, 104% of the 2026 team target\n- Customers: 640 sites added, churn held at 1.1% monthly\n- Highlights: 3 enterprise groups signed above $60k ARR each\n- Lessons: discovery depth was the biggest win-rate driver\n# 2027 targets\n- Team quota: $3.4M new annual recurring revenue\n- Customers: reach 2,000 paying sites by December 2027\n- Enterprise: 40% of new revenue from groups of 10 plus sites\n- Retention: net revenue retention target of 112%\n# Strategy shifts\n- Focus: multi-site groups before single-site acquisition\n- Partners: payroll referrals to deliver 30% of pipeline\n- Pricing: per-site model promoted against per-head rivals\n- Enablement: new battlecards and demo environment in February\n# Team and support\n- Hiring: 2 account executives and 1 partnerships manager\n- Coaching: weekly call reviews with every rep this year\n- Incentives: quarterly awards for discovery quality and wins\n- Kickoff close: territory plans due by 23 January\n# Thank you\n- Territory plan templates in the shared drive\n- Team dinner tonight at 19:00, venue details in chat",
    extra: [
      {
        title: "2027 targets",
        kind: "stats",
        items: [
          "New ARR quota: $3.4M across the full sales team",
          "Customers: 2,000 paying sites by December 2027",
          "Enterprise mix: 40% of new revenue from large groups",
          "Net revenue retention: 112% target for the year",
        ],
      },
      {
        title: "Kickoff agenda",
        kind: "agenda",
        items: [
          "09:00 welcome and 2026 results review with leadership",
          "10:30 product roadmap and new feature demonstrations",
          "13:00 territory planning workshops by region and segment",
          "16:00 awards, incentives and close from the CEO",
        ],
      },
    ],
  },
  {
    cat: "Sales",
    name: "Objection handling pack",
    blurb: "Common objections, responses and proof points for reps",
    kw: "objection handling sales responses price competitor timing closing",
    hero: "chat",
    outline: "# Objection Handling Guide\n- Sales enablement session · Common objections and responses\n# Price objections\n- Objection: your price is higher than the rival quote\n- Response: compare per-site against per-head at your staff count\n- Proof: 38-store group saved $1,140 monthly on per-site pricing\n- Close: offer pilot with success criteria before full commitment\n# Timing objections\n- Objection: we will look at this next quarter instead\n- Response: quantify cost of waiting, agency spend per month\n- Proof: delay of 3 months cost a similar group $29k in agency fees\n- Close: book the pilot start date now, pause clause included\n# Competitor and status quo\n- Objection: spreadsheets work fine for us at the moment\n- Response: ask about manager hours and unfilled shift rate\n- Proof: managers save 5.2 hours weekly after switching\n- Objection: rival has forecasting, response: roadmap and pilot scope\n# Trust and risk objections\n- Objection: staff will not use another app\n- Response: 92% staff adoption within 4 weeks at Hartley Retail\n- Objection: data security concerns, response: SOC 2 and SSO roadmap\n- Close: reference call with a similar customer this week\n# Thank you\n- Full talk tracks in the sales playbook\n- Role-play practice every Friday at 15:00",
    extra: [
      {
        title: "Objection playbook",
        kind: "qa",
        items: [
          "Price: compare per-site versus per-head total cost",
          "Timing: quantify monthly cost of delaying the decision",
          "Status quo: surface manager hours and unfilled shifts",
          "Trust: offer reference call and pilot success criteria",
        ],
      },
      {
        title: "Proof points bank",
        kind: "spotlight",
        items: [
          "Adoption: 92% of staff active within 4 weeks of launch",
          "Time saved: 5.2 hours weekly per store manager",
          "Agency spend: down 38% within one quarter of rollout",
          "Payback: average 4 months across retail customers",
        ],
      },
    ],
  },
];
