# Past Grok / xAI hackathons: what won, and what judges rewarded

Research date: 2026-12-06. Scope: xAI / SpaceXAI / SpaceXSI Grok hackathons, plus a few one-day agent hackathons from 2026.

Tags: **[verified]** = I opened the cited URL and the claim is on it (a secondary source still counts as verified for what it says). **[unverified]** = search snippet only, the cited page could not be opened, or sources conflict. Blocked pages are listed in section 6.

## Key facts for the hackathon

- **Vienna is a one-day, 6-hour build.** Build runs 12:00 to 18:00, judging 18:00 to 19:30, winners and demos at 20:00. Solo or teams of up to 4; teams lock when the build starts at 12:00. [luma Vienna](https://luma.com/spacexai-vienna) [verified]
- **Vienna's stated rules are minimal.** "No pitch decks. No slideware. Just agents that work." Judges, judging criteria, prizes and pre-built-code rules are all "coming soon" or unstated. [luma Vienna](https://luma.com/spacexai-vienna) [verified]
- **On-site credits cover Grok Build and Grok Bot as well as Grok models.** Credits are for all Grok models, Grok Build, Grok Bot and Mazed, handed out on-site. [luma Vienna](https://luma.com/spacexai-vienna) [verified]
- **The one 2026 event with published rules requires Grok to be central.** Austin (Cursor + Grok 4.6) said "Grok 4.6 has to be load-bearing in what you ship", banned pre-built repos ("A finished repo you restyle is not"), and had judges pick a top three who present live. [luma Austin](https://luma.com/cursor-austin-grok-hack-001) [verified]
- **The most-cited 2026 winner is a deep-technical project, not a chatbot.** SpaceXAI Grokathon 2026 (12 hours, San Francisco): first place Nova (Grok turns compiled binaries into readable C). Both top projects used Grok "as a reasoning component inside a larger system rather than as a chatbot". [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]
- **No xAI judges have been named in any event I found.** Formal judging criteria turned up only for the Dec 2025 hackathon, and only via a secondary encyclopedia page (innovation, technical execution, alignment with xAI tech, production readiness, measurable outcomes, effective API use). [Grokipedia](https://grokipedia.com/page/Grokathon) [unverified]
- **xAI's own 2025 highlight was a multimodal consumer demo.** xAI highlighted Halftime, which places AI-generated ads into video scenes; its thread said it "dynamically weaves AI-generated ads into the scenes you're watching". [Notebookcheck](https://www.notebookcheck.net/xAI-hackathon-winners-develop-app-that-integrates-AI-generated-product-placement-into-video-scenes.1181456.0.html) [verified]
- **The product surfaces to build on are now Grok Build and Grok Bot.** Grok Build (terminal coding agent) launched in early beta 25 May 2026, with headless mode and ACP for building your own bots. Grok Bot entered beta 11 Aug 2026 and, per TNW, is accessed through interfaces "rather than APIs". [xAI Grok Build](https://grok.com/news/grok-build-cli) [verified]; [TNW](https://thenextweb.com/news/spacexai-grok-bot-ai-agents-cursor) [verified]

## 1. Events and winners (table)

| Event | Date / format | Rules and judging (as published) | Winners and what they built | Grok / xAI features used | Source |
|---|---|---|---|---|---|
| xAI Hackathon, Dec 2025 | 6–7 Dec 2025, 24 h, in person. City conflicts (SF per Habr; Palo Alto HQ per Grokipedia). 352 vs ~420 participants (conflict). | 8 tracks, max one xAI track per team. Judging on Slack. Criteria per Grokipedia (see section 4). Judges not named. | **Halftime** (Univ. of Waterloo: Pravin Lohani, Yuvraj Dwivedi, Krish Garg). xAI highlighted it; placement unconfirmed. **RecruiterX** (Grok Recruiter track, 3 people). **Grok Interview** (Grok Voice track, 3 people, "earned recognition"). **Chorus** (2 people, multimodal LLM canvas, called "the winning project"). | Grok (multimodal video analysis for Halftime); realtime voice API for Grok Interview; X API track required "authentic endpoints without mock data" (track rule per Grokipedia) | [Habr](https://habr.com/ru/companies/bothub/news/965124/) [verified]; [Notebookcheck](https://www.notebookcheck.net/xAI-hackathon-winners-develop-app-that-integrates-AI-generated-product-placement-into-video-scenes.1181456.0.html) [verified]; [Grokipedia](https://grokipedia.com/page/Grokathon) [unverified] |
| Vercel x xAI evening, 11 Sep 2025, SF | Listed as 3 hours, evening meetup | Not stated | Not found | Not stated | [Vercel](https://community.vercel.com/meetups/xai-vercel-hackathon/18688.md) [verified] |
| Grokathon London, 17 Jan 2026 | 12 h in person at xAI London office (11:00 to 23:00 GMT) | Not listed on page. Judges, criteria, prizes not stated. | Reported winner: **"Grok for Mayor" (@grokformayor)**, 1st prize. Pulls 20+ government APIs (crime, transport, MP votes) and generates campaign videos aimed at X. Musk reportedly responded to the project on X, and the team was reportedly invited to SpaceX in March. | Grok + public-data APIs + video generation | [createwith](https://www.createwith.com/event/london-xai-grokathon-london-2026-jan-2026) [verified] (format only); [X post via search snippet](https://x.com/MariosKaratzias/status/2013246751122071596) [unverified]; [X post via search snippet](https://x.com/etnshow/status/2030294384650895653) [unverified] |
| Cursor Austin Grok Hackathon (SpaceXSI presents) | Saturday, 9:00 to 17:00, in person. Date not on page. 212 "went". | Build in Cursor with Grok 4.6 "load-bearing". Solo or team of four. Pre-built code not allowed. Judges pick top three, who present. No judges named. | Winners not listed. Prizes per team member: $1,500 / $1,000 / $500. Suggested paths: cool factor, business use case, agentic orchestration. | Grok 4.6 (required), Cursor | [luma Austin](https://luma.com/cursor-austin-grok-hack-001) [verified] |
| SpaceXAI Grokathon 2026, San Francisco | 12 h. Event date conflicting: Aug 8 (application page snippet) vs results published 13 Aug. | Judging criteria and judges not stated in any source found. Access to "latest Grok models and X APIs". | 1st **Nova** (Theo C, Supratik Panuganti, Henry Zhang): Grok converts a compiled binary into readable C, from 262 KB Game Boy ROMs to a 1995 car ECU; Grok acted as an "active reverse-engineering system". 3rd **ThinkVoice** (Dan Farina per RuntimeWire): Grok Voice plus brain-sensing hardware; Grok suggests replies, user picks one with minimal movement. 2nd **Signal** (social graph of followers, bios and engagement). | Grok (code/reasoning), Grok Voice, X APIs. Voice model named by the article only as a guess. | [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]; [Digg](https://digg.com/tech/ul7ogqrl) [verified] (headline only); [RuntimeWire via search snippet](https://runtimewire.com/article/spacexai-grokathon-nova-binary-decompiler) [unverified]; [SpaceXAI X post](https://x.com/SpaceXSI/status/2088015995810238827) [unverified] (blocked, snippet only) |
| Grok Hack (global, online) | "Thirty days in November", no dates given | Build with Grok, improve one partner platform's workflow. Judges, criteria not stated. | No winners (page says prize TBA). | Grok generates an artefact from a partner platform's live data | [grokhack.com](https://grokhack.com/) [verified] |
| Grok Imagine 1.0 Game Day ad contest, Feb 2026 | 48 h window, ads of 30 s or less | Ranking partly by home-timeline impressions and engagement | Top prize $1M reported (winner name unconfirmed) | Grok Imagine 1.0 | [nofilmschool](https://nofilmschool.com/grok-ai-ad-contest) [unverified] (snippet only) |
| Grok Build Vienna, Fri 18 Dec 2026 (our event) | 10:00 doors, build 12:00 to 18:00, judging 18:00 to 19:30, winners 20:00. 300 seats. | "No pitch decks. No slideware. Just agents that work." Judges "coming soon". Prizes "to be revealed soon". | Not yet | Credits: all Grok models, Grok Build, Grok Bot, Mazed | [luma Vienna](https://luma.com/spacexai-vienna) [verified] |
| Grok Build Bali, Sun 17 Jan (year not on page) | 12:00 build, judging 16:00, demos and winners 17:30. 100 spots. | "No pitch decks. No slides. Just products that work." Solo or up to 4. Judging criteria not stated. | Not yet | Credits: Grok Build, Grok Bot, Wispr Flow, Exa, Firecrawl | [luma Bali](https://luma.com/1yjq4b5a) [verified] |
| Grok Build Dallas | Date not on page. Search snippet says 9 Jan 2027. | Rules, prizes not stated. Build "around specific themes" and demo to the room. | Not yet | "Grok Build (formerly Cursor)" | [luma Dallas](https://luma.com/spacexai-4piy) [verified] (date from [search snippet](https://luma.com/spacexai-4piy) [unverified]) |
| Other Grok Bot / Grok Build community events (Monterrey, Port of Spain, Tokyo, Cotonou) | Various, 2026 | Monterrey listing: judged on scalability, responsible AI, presentation quality | No winners found | Grok Bot | [luma Monterrey](https://luma.com/5ohq71b3) [unverified] (snippet only); [Cursor forum](https://forum.cursor.com/c/events/15.md) [unverified] (snippet only) |

Not found: winners for Boston (Grok Build, "chief of staff" theme, Oct 2026), Milan (Nov 2026), Tokyo, Monterrey, Port of Spain. Searches returned no results for these (search results only, no source page). [unverified]

## 2. Rules and judging detail (per event)

**xAI Hackathon, Dec 2025**
- Dates 6 to 7 Dec 2025, 24 h, non-stop, with food and workspace provided. Applications due 22 Nov 2025. Five best projects to be published on xAI's page; top three teams get special awards (no details). [Habr](https://habr.com/ru/companies/bothub/news/965124/) [verified]
- Grokipedia (secondary) lists 8 tracks (Grok Voice, Grok Recruiter, Grok Ads Studio, Grok Jarvis, Grok x X API, Grok Code, Grokipedia, General), each team limited to one xAI track; 1st place a trip to a SpaceX launch, 2nd swag. [Grokipedia](https://grokipedia.com/page/Grokathon) [unverified]
- Devpost was not openable (HTTP 402 and 403, see section 6), so the track list and prizes rest on Grokipedia alone.
- A personal blog says the author built "Grok Interviewer" at the event with about 420 engineers and that the project used the realtime API. No prize is mentioned. [ashikshafi blog](https://ashikshafi08.github.io/blog/2025/xai-hackathon-exp) [verified]

**SpaceXAI Grokathon 2026 (SF)**
- Judging criteria and judges: not stated in any source I could open.
- Second-place project name (Signal) and the ThinkVoice builder come from search snippets. The basenor article names only first and third and says second was "Not mentioned". [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]
- The official X announcement and the x.ai/grokathon page were blocked (403), so the winners rest on secondary coverage. [Digg](https://digg.com/tech/ul7ogqrl) [verified] (headline only)

**Grokathon London, 17 Jan 2026**
- In person, xAI London office, 12 h. [createwith](https://www.createwith.com/event/london-xai-grokathon-london-2026-jan-2026) [verified]
- Winner (Grok for Mayor) and Musk's response come only from X snippets and one aggregator. [X snippet](https://x.com/etnshow/status/2030294384650895653) [unverified]

**Austin (Cursor + Grok 4.6)**
- Rules and prize amounts are on the page as listed in the table. Judging: top three present, no formal criteria beyond "recommended paths" and a "working product" expectation. [luma Austin](https://luma.com/cursor-austin-grok-hack-001) [verified]

**Vienna (our event)**
- Solo or up to 4; teams lock at 12:00. Sponsors: SpaceXSI, Mazed, Imploa, Apify, ABC Research, Daytona, Langfuse, WU Ignite Ventures. Organisers: Muhlis Olcay, Abdul Basit Banbhan, Daria Rybakova. [luma Vienna](https://luma.com/spacexai-vienna) [verified]
- Not published: pre-built code rule, judges, judging criteria, prize list. [luma Vienna](https://luma.com/spacexai-vienna) [verified]

## 3. Commonalities among winners (what xAI seems to reward)

Caveat: the sample is small (about 10 named winners), the judging criteria are secondary-only, and no xAI judge's view is on record. Read these as patterns, not rules.

1. **Grok as the reasoning core of a larger system.** Both 2026 SF winners used Grok inside a pipeline (binary to C; voice plus brain signals), not as a chatbot wrapper. [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]
2. **Unusual input or output modality.** Voice (ThinkVoice, Grok Interview), video (Halftime), raw binaries (Nova), brain signals (ThinkVoice). Common to the 2025 and 2026 winners. [Notebookcheck](https://www.notebookcheck.net/xAI-hackathon-winners-develop-app-that-integrates-AI-generated-product-placement-into-video-scenes.1181456.0.html) [verified]; [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]
3. **A visible, demo-able moment.** Halftime's demo showed soft-drink cans placed into character scenes. Grok for Mayor generated campaign videos that were posted to X. [Notebookcheck](https://www.notebookcheck.net/xAI-hackathon-winners-develop-app-that-integrates-AI-generated-product-placement-into-video-scenes.1181456.0.html) [verified]; [X snippet](https://x.com/MariosKaratzias/status/2013246751122071596) [unverified]
4. **Real data, not mocks.** The 2025 X API track required real endpoints "without mock data"; the Grok Recruiter track asked teams to measure precision and recall against hiring benchmarks. Secondary source only. [Grokipedia](https://grokipedia.com/page/Grokathon) [unverified]
5. **Small teams.** Named 2025 winners were teams of 2 or 3. The 2026 Nova team was 3. Team limits at current events are 4. [Grokipedia](https://grokipedia.com/page/Grokathon) [unverified]; [basenor](https://www.basenor.com/blogs/news/xai-grokathon-2026-4-standout-moments-that-reveal-groks-range) [verified]
6. **No slides.** Vienna and Bali say so directly. Winners were chosen on running software. [luma Vienna](https://luma.com/spacexai-vienna) [verified]

## 4. xAI / SpaceXAI public statements and developer-relations focus (late 2026)

- **Grok Build (25 May 2026).** Positioned for "professional software engineering and complex coding work." Suggests developers use ACP "to build your own bots and agent orchestration apps", and says the team is "excited to see what you create". [xAI Grok Build](https://grok.com/news/grok-build-cli) [verified]
- **Grok Bot design (xAI blog).** "Agents are treated as delegates, not tools to operate." Test for each feature: "Did this help someone delegate, or did it give them one more thing to manage?" Also: "As agents take on more responsibility, the interface should ask less of the person." [xAI Grok Bot design](https://grok.com/news/designing-grok-bot) [verified]
- **Grok Bot beta (11 Aug 2026).** Access limited to SuperGrok Heavy, Cursor Ultra and Cursor Teams Premium, with enterprise waitlist. The article mentions no API or SDK. [TNW](https://thenextweb.com/news/spacexai-grok-bot-ai-agents-cursor) [verified]
- **Grok Voice Agent API (Dec 2025).** Real-time voice agents that call tools and search X and the web; OpenAI Realtime-compatible. [dig.watch](https://dig.watch/updates/xai-launches-grok-voice-agent-api-for-developers) [unverified] (x.ai page returned 403)
- **Grok for Startups.** One credit balance covering Grok, Grok Build, Grok Bot and the Grok API. [x.ai/startups](https://x.ai/startups) [unverified] (snippet only; 403 on fetch)
- **Developer ecosystem.** AIGazine reads the xAI hackathon as a signal that xAI wants a developer ecosystem around Grok. [AIGazine](https://aigazine.com/llms/xai-hackathon-opens-access-to-new-grok-models--ms) [unverified]
- **Stated focus, late 2026.** Cursor's team is joining SpaceXAI to work on Grok, Grok Build, Grok Bot and the Grok API. [Latent Space wiki](https://latent.space/wiki/spacexai-99065a8c/) [unverified]
- **Public statements on what to build at hackathons.** None found. No xAI staff quote on hackathon judging or "what we want built" in any source I could open.

## 5. One-day and short agent hackathons (2026, any sponsor)

- **Self-Improving Agents Hackathon, USC ISI / LA Tech Week (13 Oct 2026, 6 h).** About 75 people. Panel, roughly 2.5 h build, 5-minute team presentations. Judged on "originality, ambition, usefulness and technical depth". Winner: **Momentum**, an AI accountability partner (goal-tracking agent that refines its advice), built by a team of five. Work split not described. [ISI](https://www.isi.edu/news/89492/hackathon-gives-ai-agents-room-to-grow/) [verified]
- **OpenAI Build Week (8 days, not one-day).** Judged on "technical implementation, design and user experience, potential impact, and the quality of the idea". Most winners built solo or in very small teams. Winners used a constrained-AI pattern: deterministic code does the core work and the model handles the interface. [OpenAI](https://developers.openai.com/blog/build-week-winners) [verified]
- **Agent-Native hackathon (27 Oct to 9 Nov 2026, two weeks, not one-day).** 221 entries, 163 scored. Weights: usefulness and execution 40%, creativity and design 20%, innovation 20%, use of the framework 20%. Demos were short videos. [Builder.io](https://www.builder.io/blog/agent-native-hackathon-winners) [verified]
- **12-hour WhatsApp-agent winner (Closer AI).** Single company-affiliated LinkedIn post; URL not retained, so not scored. [unverified]
- **No write-up found** of a 6 to 8 h agent hackathon with a team-of-4 work split or a demo structure. Search returned only multi-day events (search results only, no source page). [unverified]

## 6. Blocked, conflicting, or not verified

**Blocked (fetch refused):**
- x.ai/grokathon (403). Would have the official 2026 SF rules and judges.
- x.ai/hackathon (403). Would have the London rules.
- xai2025.devpost.com (402) and its project-gallery (403). Would have the official 2025 winners and criteria.
- x.com/SpaceXSI/status/2088015995810238827 (403). Official 2026 winners post.
- x.com/xai/status/1845793230773686545 (402). Undated xAI "winners" post, snippet only.
- x.com/undefinedKi/status/2089054747898618255 (402). Yarchi post, snippet only.
- x.com/MariosKaratzias/status/2013246751122071596 (403). London winners post, snippet only.
- x.ai/news/grok-build-cli and x.ai/news/designing-grok-bot redirect to grok.com, which I did open.
- x.ai/blog/grok-voice-agent-api and x.ai/blog/introducing-grok-bot (403).
- A third-party mirror of the 2025 Devpost page was denied by the permission policy, so I did not open it.

**Conflicting:**
- Grokathon 2026 date: 8 Aug (snippet) vs 13 Aug (basenor publication date, Digg results date). The event date is likely 8 Aug.
- Grokathon 2026 second place: Signal (snippet) vs not mentioned (basenor).
- Dec 2025 location: SF (Habr) vs Palo Alto (Grokipedia). Participant count: 352 (Grokipedia) vs ~420 (personal blog).
- xAI rename to SpaceXAI: July 2026 (snippet) vs May 2026 (one source) vs 6 July (another). Naming used interchangeably in 2026 sources.
- Grok Bot launch timing: 11 Aug 2026 (TNW) vs "Grok Bot 1.0" around 11 Nov (cryptobriefing). Treat the August date as more reliable.
- Grok Build "formerly Cursor" (Dallas listing) vs Grok Build as a separate CLI product (xAI blog). Probably the same product lineage.

**Not verified:**
- Vienna judges, prize amounts, judging criteria, pre-built-code rule (none published as of today).
- Winner identities for London beyond the X snippet.
- All 2025 prize details beyond Grokipedia and Habr.

## Method

WebSearch (about 25 queries, including "xAI hackathon winners", "Grok Build hackathon", "SpaceXSI hackathon", "Grokathon 2026 winners", "Grok Bot hackathon winners", "one day agent hackathon 2026") and WebFetch on about 40 URLs. Grokipedia and aggregators were used only where no primary source opened. Nothing was invented: where no winner was found, the table says "Not yet" or "not found".
