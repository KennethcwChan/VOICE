
(function(){
const root=document.getElementById('vcs'); if(!root){return}

/* ===== DEFINITIONS (source: Channel Switching - Asia - Business Requirement Document_v0.1.xlsx; SG feedback email 23 Oct) =====
   s: 'red'   = section: business confirms "are these the metrics you want to track?"
      'kpi'   = metric definition (formula, counting unit, technical points for ADO / AI)
      'amber' = technical / rule point for ADO / AI, or register housekeeping
      'ok'    = defined                                                                                                      */
const DEFS = {};
const D = (id, o) => { DEFS[id] = Object.assign({ id }, o); };
const CH = c => `<span class="ch">${c}</span>`;

const EPISODE_EX = `
<h5>Three rules</h5>
<ol class="rules">
 <li><b>An episode is counted in people.</b> It is the number of people who went through the same journey for the same topic / intention.</li>
 <li><b>Topic is not the episode.</b> It is what the episode is about. The same topic on a different journey is a separate episode, and the same journey for a different topic is a separate episode.</li>
 <li><b>A switching episode is one whose journey spans more than one channel</b>, for example ${CH('CWS')}\u2192${CH('Call')}.</li>
</ol>
<h5>What does not make an episode a switching episode</h5>
<ul class="rules"><li>Repeating the same channel (Call, Call)</li><li>Moving between pages within CWS</li><li>Interactions outside the 7-day follow-up window</li></ul>
<h5>Worked example (illustrative, not live data)</h5>
<table>
 <tr><th>Journey</th><th>Topic / intention</th><th>Episodes<br><span class="mut">(people)</span></th><th>Switching?</th></tr>
 <tr><td>${CH('CWS')}\u2192${CH('Call')}</td><td>Authentication</td><td><b>4</b></td><td><span class="yes">Yes</span></td></tr>
 <tr><td>${CH('CWS')}</td><td>Authentication</td><td><b>3</b></td><td><span class="no">No</span></td></tr>
 <tr><td>${CH('CWS')}\u2192${CH('Email')}</td><td>Payment</td><td><b>2</b></td><td><span class="yes">Yes</span></td></tr>
 <tr><td>${CH('CWS')}</td><td>Policy servicing</td><td><b>1</b></td><td><span class="no">No</span></td></tr>
 <tr class="sum"><td colspan="4"><b>10 episodes \u00b7 6 switching episodes</b><br>Switch Rate = 6 \u00f7 10 = <b>60%</b>.<br><span class="mut">Authentication appears twice because the journeys differ. Topic alone does not define an episode.</span></td></tr>
</table>
<h5>Register example</h5>
<table>
 <tr><th>Journey</th><th>Topic / Intention</th><th>Episode</th></tr>
 <tr><td rowspan="3">Channel switching<br>(Call &gt; Email &gt; CWS &gt; Call)</td><td>Claim submission</td><td>3</td></tr>
 <tr><td>Claim processing</td><td>2</td></tr>
 <tr><td>Authentication</td><td>1</td></tr>
</table>
<div class="note">Read as: 3 people went through this journey for claim submission, 2 for claim processing and 1 for authentication. That is 6 episodes, all switching, because the journey spans Call, Email and CWS.</div>`;

const GROUP_EX = `
<h5>Display rules (every journey is stored in full)</h5>
<table>
 <tr><th>Rule</th><th>What it does</th></tr>
 <tr><td><b>Journey</b></td><td>Starts at the first CWS interaction. Later interactions within 7 days attach to it, per the existing unique-case rule.</td></tr>
 <tr><td><b>Compression</b></td><td>Consecutive same-channel events collapse, and CWS page events are not switches.</td></tr>
 <tr><td><b>Path group</b></td><td>The distinct channels up to and including the first Call, for example CWS \u2192 Chat \u2192 Call. Everything after the first Call becomes an attribute, not a new path.</td></tr>
 <tr><td><b>Cap</b></td><td>More than 3 transitions before the first Call goes into a "4+ switches" bucket. This matches the recommendation already in DEC-14.</td></tr>
 <tr><td><b>Sentiment movement</b></td><td>Improved, Unchanged, Worsened or Not scored, based on the Before and After bands. Net sentiment is % Promoter minus % Detractor, and the change is shown in percentage points.</td></tr>
</table>
<h5>Example</h5>
<table>
 <tr><th>Raw sequence (stored in full)</th><th>Shown as</th></tr>
 <tr><td>CWS &gt; Call &gt; CWS &gt; Call &gt; Call</td><td><b>CWS \u2192 Call</b><br><span class="mut">Flag: Repeat contact, returned to digital</span></td></tr>
 <tr><td>CWS &gt; Chat &gt; Email &gt; Call</td><td><b>CWS \u2192 Chat \u2192 Email \u2192 Call</b><br><span class="mut">3 transitions, inside the cap</span></td></tr>
 <tr><td>CWS &gt; Chat &gt; Email &gt; Chat &gt; Survey &gt; Call</td><td><b>4+ switches</b><br><span class="mut">5 transitions before the first Call, over the cap of 3</span></td></tr>
</table>`;

/* ---------- GLOBAL ---------- */
D('switch', { t: 'Channel switch (core definition)', where: 'All tiles', s: 'amber', ids: ['CS-CORE-001', 'BR-01', 'DEC-01', 'DEC-02'], own: 'AI / ADO', reg: 'Implementation WIP',
  def: 'A channel switch is when a customer moves from one distinct channel to another while pursuing the same or common intent. Page-to-page movement within CWS is not a switch.',
  f: 'Channel A \u2260 Channel B, and the linked interactions satisfy the approved intent-matching and follow-up-window rules',
  excl: 'Same-channel navigation; page-to-page movement within CWS; interactions outside the follow-up window',
  src: 'Party ID (or equivalent); channel taxonomy; intent output',
  note: 'Singapore MVP (KC): the journey population starts with an identifiable CWS interaction; later interactions within 7 calendar days are linked; the next interaction must be in a different approved channel. Interactions before CWS are not part of the MVP journey (20 Oct decision). This is an MVP scope decision, not the permanent enterprise definition.',
  ask: 'Confirm switch start / end, de-duplication and follow-up window rules.',
  tech: ['Follow-up window: 7 days vs same day / 30 days (DEC-01)', 'Same / common-intent rule and confidence threshold: exact intent vs intent family vs semantic similarity (DEC-02)', 'Switch start, end and de-duplication rules', 'Does "CWS" cover both Web and App? (see Monday callout Q5)'] });

D('journey', { t: 'Journey and stitching', where: 'All tiles', s: 'amber', ids: ['CS-CORE-002', 'CS-CORE-003', 'BR-11'], own: 'ADO / AI', reg: 'ADO/AI Validation',
  def: 'Candidate journeys are created deterministically from the customer identifier, ordered interaction timestamps and the 7-day window (ADO). AI then classifies interaction-level intent and whether intent is consistent, changed or Unknown. AI does not create or split journeys in MVP1.',
  f: 'Journey = first eligible CWS interaction + later eligible interactions for the same customer within the 7-day window; a new journey starts after the window ends',
  src: 'Party Data Model; CAR; Adobe/CWS; call; email; chat; survey',
  ask: 'Confirm the configurable 7-day window and source coverage.',
  tech: ['7-day window as a configurable parameter (see Monday callout Q6)', 'Source coverage and match-quality thresholds (record unmatched and duplicate rates)', 'Interaction records without a CRM Case have no customer number, which affects customer-level metrics (AI team)', 'Wording: this prototype says topics are "AI-stitched". The register has ADO stitching journeys deterministically and AI classifying intent / topic. Confirm the wording.'] });

D('episode', { t: 'Episode: what constitutes an episode', where: 'Tile 2 Switch Rate; Tile 3; Tile 4', s: 'amber', ids: ['BL feedback #9 (Benita)', 'Register "Sheet1" example'], own: 'ADO / AI', reg: 'Not yet in technical register',
  def: 'An episode is the number of people who went through the same journey for the same topic / intention. Topic is what the episode is about, not the episode itself: the same journey with a different topic is a separate episode, and the same topic on a different journey is a separate episode. Episodes are the counting unit for Switch Rate and for the Episodes columns in Tiles 3 and 4.',
  f: 'Episodes (journey + topic / intention) = number of people who went through that same journey for that same topic / intention<br>Switching episode = an episode whose journey spans more than one channel',
  unit: 'Episode (people on the same journey for the same topic / intention)', ex: EPISODE_EX, techBottom: true,
  ask: 'Confirm the episode counting unit and how a topic is attached to a journey.',
  tech: ['Confirm the unit: one person on one journey for one topic / intention is one episode. A person who takes two journeys, or raises two topics, counts in two episodes.', 'How a topic / intention is attached to a journey (AI classification), and what happens when a journey raises more than one topic (BL feedback #6).', 'CS-CORE-003 defers intent-based journey splitting to 2027. Confirm how MVP1 assigns a topic / intention to a journey.', 'The register counts unique case / journey elsewhere (CS-T04-002). Confirm which unit each tile uses.'] });

D('refresh', { t: 'Data window and last refresh', where: 'Header', s: 'ok', ids: ['CS-CORE-007'], own: 'ADO', reg: 'Implementation WIP',
  def: 'The dashboard shows the reporting window and the latest successful data refresh timestamp, sourced from pipeline metadata, not manually entered.',
  src: 'Pipeline metadata', note: 'Open point (ADO): confirm the expected refresh cadence.' });

D('filters', { t: 'Global filters', where: 'Header', s: 'amber', ids: ['CS-CORE-006', 'BR-19', 'BR-23'], own: 'ADO', reg: 'Implementation WIP',
  def: 'All visuals respond consistently to the global filters, and the filter state is preserved through drill-through. Minimum: market and reporting period. Where available: channel, journey stage, intent, product, segment and source signal.',
  ask: 'Confirm the MVP filter list.', tech: ['MVP filter list, including the additional filters requested by Jes (BR-23: customer profile, digital maturity, product)'] });

/* ---------- TILE 2 ---------- */
D('t2', { t: 'Channel Switching Overview: comparison rules', where: 'Tile 2', s: 'ok', ids: ['CS-T02-006'], own: 'ADO', reg: 'Implementation WIP',
  def: 'Each overview metric shows change versus the approved comparison period. Rates use percentage-point (pp) change; volumes use percentage (%) change. Labels distinguish pp from % and use the same comparison period.',
  src: 'Historical snapshots', note: 'Open point: the current visual uses the prior 7 days; confirm the cadence. Register housekeeping: CS-T02-004 / KPI-04 (% Switching into Call) was removed from Tile 2 because it overlaps Tile 5. Update the register.' });

D('t2k1', { t: 'Total Customers on CWS', where: 'Tile 2 \u00b7 Metric 1', s: 'kpi', ids: ['CS-T02-001', 'KPI-01', 'BR-10'], own: 'ADO', reg: 'Changed to a count; register not yet updated',
  why: 'How many customers log in to CWS, i.e. the size of the self-service base that switching starts from.',
  def: 'The total number of customers who logged in to CWS during the period. It is shown as a count, with no percentage and no total-customer denominator. The card shows the count and its change vs the prior period.',
  f: 'Total Customers on CWS = Distinct customers who logged in to CWS in the period', calc: 'Illustrative on this page: 24,150 customers',
  num: 'Distinct identifiable customers with \u22651 CWS login in the period', unit: 'Unique customer', excl: 'Test / internal traffic; invalid IDs', src: 'CWS login events; CAR',
  note: 'Wording follows SG feedback: "logged in to CWS during the period" instead of "used CWS in the period". CS-T02-001 / KPI-01 in the register is defined on CWS interactions and as a share ("distinct identifiable SG customers with \u22651 eligible interaction in the customer interaction pool (Call, Email)" as the denominator). Update the register to a count of logged-in customers. Change vs prior period is shown as % because this is a volume (CS-T02-006).',
  tech: ['Login as the qualifying event: confirm that a successful login (not any CWS page view) is what counts, and that login events carry a customer ID.', 'Identifiability: interactions without a CRM Case carry no customer number (AI team), which lowers the CWS customer count.', 'CWS definition: does it cover both Web and App? (see Monday callout Q5)'] });

D('t2k2', { t: 'Switch Rate', where: 'Tile 2 \u00b7 Metric 2', s: 'kpi', ids: ['BL feedback #9 (Benita)', 'CS-T02-002 (to update)', 'KPI-02 (to update)'], own: 'ADO', reg: 'Updated definition; register not yet updated',
  why: 'How often an episode (people on the same journey for the same topic) spans more than one channel, i.e. how much self-service demand ends up elsewhere.',
  def: 'Share of episodes that involve more than one channel. An episode is the number of people who went through the same journey for the same topic / intention (see the explainer below). This replaces the earlier customer-based definition.',
  f: 'Switch Rate = Episodes involving more than one channel \u00f7 Total episodes', calc: 'Illustrative on this page: 10,500 switching episodes \u00f7 43,750 total episodes = 24%',
  num: 'Episodes involving more than one channel (switching episodes)', den: 'Total episodes in the selected period and filters',
  unit: 'Episode (people on the same journey for the same topic / intention; previously unique customer)', excl: 'Same-channel repeats; page-to-page movement within CWS; interactions outside the 7-day window', src: 'Journey table; episode table; CWS base',
  note: 'Supersedes CS-T02-002 / KPI-02, which still read "Distinct CWS customers with \u22651 qualifying subsequent channel switch \u00f7 distinct customers on CWS". The feasibility row "Switch Rate" says "Total customers who switched \u00f7 total customers on CWS". Update all three. Change is shown in pp vs the prior period (CS-T02-006).',
  ex: EPISODE_EX,
  tech: ['Denominator scope: all episodes, or only episodes starting with a CWS interaction (MVP population). The register draft shows CWS: 400 switched out of 1,000 episodes, and CWS > Hotline > CWS: 200 switching back into CWS, 400 / 800.', 'Episode unit and how a topic / intention is attached to a journey (see Episode).', '7-day follow-up window (DEC-01) and treatment of repeated switches (open point in CS-T02-002).'] });

D('t2k3', { t: 'Top Assisted Destination', where: 'Tile 2 \u00b7 Metric 3', s: 'kpi', ids: ['CS-T02-003', 'KPI-03', 'DEC-10'], own: 'ADO', reg: 'ADO/AI Validation',
  why: 'Which assisted channel absorbs most of the switched demand.',
  def: 'The assisted channel receiving the most qualifying switched cases, with its volume. Updates dynamically with filters.',
  f: 'Rank assisted destination channels by unique switched case volume within the current filters; return rank 1 and its volume', unit: 'Unique case', excl: 'Non-assisted destinations', src: 'Journey path fact; assisted-channel taxonomy',
  note: 'Non-assisted: CWS; Chatbot if no human agent participates. Assisted: Inbound Call; Outbound Call (shown separately until Singapore decides); Live Chat where available; Email servicing if handled by a servicing team; Adviser / agent, Branch / service centre if data becomes available. Ties follow a documented deterministic rule.',
  tech: ['Assisted vs non-assisted channel mapping (open item "Channel type")', 'Call direction: inbound only, outbound only or both (DEC-10)', 'Counting unit and tie-break rule', 'Service centre / walk-in data availability (Felicia, TM exploring)'] });

D('t2k4', { t: 'Repeat Caller Rate', where: 'Tile 2 \u00b7 Metric 4', s: 'kpi', ids: ['Proposed', 'Value Proposition tab', 'CS-T02-005 (alternative)'], own: 'ADO', reg: 'Not yet in technical register',
  why: 'How much of the call demand is repeat (unresolved) demand. This is Singapore\u2019s top ask.',
  def: 'Share of Call-bound journeys with two or more Calls. It sizes unresolved demand and is Singapore\'s top ask. Replaces "% Switching into Call", which overlapped Tile 5.',
  f: 'Call-bound journeys with \u22652 Calls \u00f7 all journeys that reach Call', num: 'Journeys reaching Call with \u22652 Calls within the 7-day window', den: 'All journeys that reach Call', unit: 'Journey (to be confirmed)',
  note: 'Earlier drafts of this metric used customers with 2+ calls within 7 days \u00f7 customers who reached Call. The Value Proposition tab says journeys. CS-T02-005 already lists "Repeated callers instead?" as an alternative. The 20 Oct meeting left the repeated-caller metric to be finalised.',
  tech: ['Counting unit: journey (Value Proposition tab) or customer', 'Window: 2+ Calls within the 7-day journey window', 'Does a Call before CWS count? (KPI-04 excludes Call before CWS)', 'ADO to add this as a technical requirement (none exists yet)'] });

D('t2k5', { t: 'Into Call Breakdown', where: 'Tile 2 \u00b7 Metric 5', s: 'kpi', ids: ['CS-T02-005', 'KPI-05', 'DEC-04', 'DEC-11'], own: 'ADO', reg: 'Business Validation',
  why: 'How much switched demand ends in Call, and how much goes straight from CWS to Call.',
  def: 'Of the qualifying switched cases, how many ultimately reach Call and how many go directly from CWS to Call. Both counts and percentages display; the direct population is a subset of the ultimately-Call population.',
  f: 'Ultimately into Call: Call occurs after CWS anywhere in the qualifying journey. Directly after CWS: the first subsequent channel after CWS is Call',
  den: 'Open (DEC-04): all CWS switchers (recommended default) / ultimately-Call cases / all CWS customers', unit: 'Unique case', src: 'Ordered journey sequence',
  note: 'Proposed MECE alternative: (1) Directly CWS \u2192 Call; (2) Reached Call through intermediate channel(s), e.g. Email.',
  tech: ['Denominator for the direct %: all CWS switchers, ultimately-Call cases or all CWS customers (DEC-04)', '"Directly after CWS" and "Ultimately into Call": test on sample records; confirm treatment of journeys that continue after Call (DEC-11)', 'Keep the overlapping view, or switch to the MECE split (direct vs via intermediate)?'] });

/* ---------- TILE 3 ---------- */
D('t3', { t: 'Top Topics Associated with Channel Switching', where: 'Tile 3', s: 'amber', ids: ['BL feedback #6 (Benita)', 'CS-T03-001', 'SG feedback (23 Oct)'], own: 'AI', reg: 'ADO/AI Validation',
  def: 'The topics most associated with switching episodes, across all sentiment outcomes (negative, neutral and positive). Sentiment is an analytical column, not a filter. Described as "associated with" rather than "drivers".',
  src: 'Stitched call / email / chat content; topic model (topic modelling output)',
  note: 'Each episode carries one topic / intention. The table shows the top 5 topics plus an "Other topics" row; "View all topics" expands the table in place to the full list, and every topic row still drills through to the Journey Explorer. "Unknown / Unclassified" stays at the bottom, separate from the ranked topics (SG feedback), is not ranked, and stays in the denominators. The Impact column was removed; % of Switches is colour-coded instead. Register housekeeping: CS-T03-001, -003 and -004 still describe negative-sentiment-only drivers and High / Medium / Low Impact. They are superseded by BL feedback #6. Update the register.',
  comment: 'The full list of topics ("View all topics") should tie back to the topic modelling already completed for VOICE, so that topic names and hierarchy are consistent with the topic model (for example the Level 1 / Level 2 categories). ADO / AI to confirm the mapping from the topic model output to the topics shown here: names, hierarchy level, and the minimum volume for a topic to be listed.',
  ask: 'AI to confirm topic derivation and the topic-model mapping.',
  tech: ['Topic derivation from topic modelling: feasibility and accuracy (AI).', 'Mapping of the topic model output to the full topic list, including hierarchy level and minimum volume to list a topic (see the comment above).', 'Unknown / unclassified treatment in rankings and denominators (DEC-05).', 'Register update for the superseded rows.'] });

D('t3pct', { t: '% of Switches', where: 'Tile 3 \u00b7 column', s: 'kpi', ids: ['BL feedback #6', 'CS-T03-002'], own: 'ADO / AI', reg: 'ADO/AI Validation',
  why: 'How big each topic is within channel switching.',
  def: 'Share of all switching episodes that contain the topic. The bar is colour-coded in place of the removed Impact column.',
  f: '% of Switches = Switching episodes containing the topic \u00f7 all switching episodes', unit: 'Episode',
  note: 'Each episode has one topic / intention, so % of Switches totals 100% across all topics, including Unknown. The table shows the top 5 topics and an Other topics row; View all topics lists every topic. CS-T03-002 assumes one primary driver per switch event (no double counting).',
  tech: ['Whether a journey that raises several topics creates one episode per topic, or one primary topic with secondary tags (BL feedback #6 vs CS-T03-002).', 'Counting unit: episode (people on the same journey for the same topic).', 'Reconciliation: percentages reconcile to the eligible population and the selected filters.'] });

D('t3sr', { t: 'Switch Rate (by topic)', where: 'Tile 3 \u00b7 column', s: 'kpi', ids: ['BL feedback #6'], own: 'ADO / AI', reg: 'Not yet in technical register',
  why: 'How strongly a topic pushes customers to switch channels.',
  def: 'How strongly the topic is associated with switching behaviour.',
  f: 'Switch Rate = Switching episodes containing the topic \u00f7 all episodes containing the topic', unit: 'Episode', note: 'Uses the same episode definition as the Tile 2 Switch Rate. For CWS this equals "Switched Out %" in Tile 4.',
  tech: ['Episode definition (see "Episode")', '7-day window (DEC-01)'] });

D('t3nss', { t: 'Net Sentiment Score (NSS)', where: 'Tile 3 \u00b7 column (NSS view)', s: 'kpi', ids: ['CS-T05-004', 'CS-DT05-001', 'CS-DT05-002', 'SG feedback (23 Oct)'], own: 'AI', reg: 'Need definition',
  why: 'How customers feel about the topics associated with switching, from AI-derived sentiment on call, chat and email.',
  def: 'Net sentiment of the customers in the episodes containing the topic, using AI-derived sentiment on call, chat and email interactions. Shown when the toggle is set to NSS.',
  f: 'NSS = (% positive \u2212 % negative) \u00d7 100, range \u2212100 to +100', excl: 'CWS and App (no sentiment data). Episodes with no scored interaction show as "Not scored".', src: 'AI interaction-level sentiment (call, chat and email transcripts)',
  note: 'SG asked for a toggle between NSS and NPS where both measures are available. The toggle keeps the two sources separate, as the register requires: never combine survey promoter labels and AI sentiment without showing the source (CS-DT05-001). The NSS formula follows the Irritant IQ definition used for call and chat. The register has no Tile 3 sentiment requirement. Add one.',
  tech: ['Authoritative sentiment source and classification rule (CS-DT05-001, "Need definition").', 'Overall vs latest vs trajectory when there are several interactions in the episode (AI team).', 'Whether email is scored on the same basis as call and chat.'] });

D('t3nps', { t: 'Net Promoter Score (NPS)', where: 'Tile 3 \u00b7 column (NPS view)', s: 'kpi', ids: ['CS-T03-003 (survey sentiment)', 'CS-DT05-001', 'SG feedback (23 Oct)'], own: 'ADO / AI', reg: 'Not yet in technical register',
  why: 'How customers who answered the survey feel about the topics associated with switching.',
  def: 'Net promoter score of survey responses linked to the episodes containing the topic. Shown when the toggle is set to NPS. Topics without enough linked survey responses show n/a.',
  f: 'NPS = (% Promoter \u2212 % Detractor) \u00d7 100, range \u2212100 to +100. Promoter 9\u201310, Passive 7\u20138, Detractor 0\u20136', excl: 'Episodes with no linked survey response; topics below the minimum response base (n/a).', src: 'Survey (tNPS) responses linked to the customer / interaction',
  note: 'NPS covers only customers who answered a survey, so coverage is lower than NSS. Do not read NSS and NPS as interchangeable: the toggle keeps the source visible (CS-DT05-001). The register lists "whether survey sentiment is included" as an open point (CS-T03-003).',
  tech: ['Survey-to-episode linkage: which survey touchpoints can be tied to an interaction or customer, and the resulting coverage (CS-T03-003).', 'Minimum response base before a topic shows an NPS (otherwise n/a).', 'Survey channels in scope for Singapore and refresh cadence.'] });

D('t3vol', { t: 'Episodes (volume)', where: 'Tile 3 \u00b7 column', s: 'kpi', ids: ['BL feedback #6'], own: 'ADO', reg: 'Not yet in technical register',
  why: 'How often a topic comes up, with or without a switch.',
  def: 'Number of people (episodes) who went through a journey for the topic, whether or not it involved a switch. It is the denominator of the topic Switch Rate.',
  f: 'People who went through a journey for the topic / intention (episodes)', unit: 'Episode', tech: ['Episode definition (see "Episode")'] });

D('t3drill', { t: 'Drill-through to Journey Explorer', where: 'Tile 3 \u00b7 row action', s: 'amber', ids: ['CS-T03-005', 'CS-NAV-001', 'CS-DT05-001', 'BR-09'], own: 'ADO', reg: 'Implementation WIP',
  def: 'Selecting a topic opens the Journey Sentiment Explorer for that topic. Global filters (market, period) are preserved together with the selected topic, and the selection can be cleared.',
  note: 'CS-T03-005 currently reads "cross-filter Tile 4 to journey paths". Tile 4 is now Top Topics Within A Channel, so the drill-through opens the explorer instead. Update the register. The Unknown / unclassified row does not drill through.',
  ask: 'Update CS-T03-005 from a Tile 4 cross-filter to a drill-through.', tech: ['Register wording for CS-T03-005 and CS-NAV-001'] });

/* ---------- TILE 4 ---------- */
D('t4', { t: 'Top Topics Within A Channel', where: 'Tile 4', s: 'amber', ids: ['BL feedback #12', '#8', '#14'], own: 'ADO / AI', reg: 'Not yet in technical register',
  def: 'The same layout as Tile 3, scoped to one channel. It answers: (1) what are customers talking to us about most on this channel; (2) how many of these come from a channel switch from another channel; (3) how many lead to a channel switch to another channel.',
  note: 'MVP scope is CWS only (BL feedback #8). Only outbound analysis (switching out of CWS) is in scope for the CWS channel (BL feedback #14). Call and Email are shown for design review only.',
  ask: 'Confirm the channel scope and counting unit.', tech: ['Are Call / Email selectable in MVP1, or CWS only?', 'Counting unit and episode rules (see Episode).'] });

D('t4ep', { t: 'Episodes (by channel)', where: 'Tile 4 \u00b7 column', s: 'kpi', ids: ['BL feedback #12'], own: 'ADO / AI', reg: 'Not yet in technical register',
  why: 'What customers talk to us about most on a given channel.',
  def: 'What customers talk to us about on the selected channel: episodes (people on the same journey for the same topic / intention) with at least one interaction on the channel, by topic.',
  f: 'Episodes on the selected channel for the topic = people whose journey includes the channel, for that topic (proposed)', unit: 'Episode', note: 'For CWS this equals the Tile 3 "Episodes" column.',
  tech: ['Interactions or episodes as the counting unit?'] });

D('t4in', { t: 'Switched In', where: 'Tile 4 \u00b7 column', s: 'kpi', ids: ['BL feedback #12', 'Register sheet "Sheet1"'], own: 'ADO / AI', reg: 'Not yet in technical register',
  why: 'How much of a channel\u2019s demand arrives from another channel.',
  def: 'Of the episodes on this channel, how many arrived from a switch from another channel.',
  f: 'Switched In % = Episodes on the channel whose preceding linked interaction was on a different channel \u00f7 episodes on the channel with the topic (proposed)', unit: 'Episode', note: 'Register example: CWS > Hotline > CWS = 200 customers switching back into CWS.',
  tech: ['Immediately preceding channel, or any earlier channel in the journey?', 'Does a switch-back (CWS > Hotline > CWS) count as switched in?'] });

D('t4out', { t: 'Switched Out', where: 'Tile 4 \u00b7 column', s: 'kpi', ids: ['BL feedback #12', 'Register sheet "Sheet1"'], own: 'ADO / AI', reg: 'Not yet in technical register',
  why: 'How much of a channel\u2019s demand leaves to another channel.',
  def: 'Of the episodes on this channel, how many led to a switch to another channel.',
  f: 'Switched Out % = Episodes on the channel followed by an interaction on a different channel within the window \u00f7 episodes on the channel with the topic (proposed)', unit: 'Episode',
  note: 'For CWS, Switched Out % equals the Tile 3 Switch Rate, and the "All topics" row equals the Tile 2 Switch Rate. Register example: CWS 1,000 episodes, 400 switched out.',
  tech: ['7-day window (DEC-01)', 'Outbound calls: include or show separately (DEC-10)'] });

/* ---------- TILE 5 ---------- */
D('t5path', { t: 'Channel path (three steps)', where: 'Tile 5', s: 'amber', ids: ['CS-T05-001', 'CS-T05-003', 'CS-T04-001', 'DEC-13', 'DEC-14'], own: 'ADO', reg: 'Business Validation', co: ['Q3', 'Q4', 'Q5', 'Q6'],
  def: 'Ordered channel path of qualifying journeys that reach Call: starting channel \u2192 intermediary step \u2192 Call. "Leading to Call" means Call occurs later anywhere in the journey, not necessarily straight after the named channel.',
  f: 'Concatenate ordered distinct channel events; consecutive duplicate channel events do not create a switch', src: 'Journey path fact; calendar; consistent channel taxonomy',
  note: 'Alternative (CS-T05-003): classify each Call-reaching journey by the immediate predecessor of the first Call (CWS \u2192 Email \u2192 Call = "Email \u2192 Call"). Every journey then counts once, with no double counting. Ivy asked for the intermediary step, but the number of permutations is unknown given the Singapore signals ingested. The 20 Oct meeting left open whether to show channel pairs, three-step paths or full journeys.',
  ask: 'Decide the path definition for Tile 5 (see Monday callouts Q3 to Q6).',
  tech: ['Direct transition, or Call anywhere later in the journey? (TM)', 'Full three-step path, or immediate predecessor to the first Call (CS-T05-003)?', 'Display depth and the "4+ switches" bucket (DEC-13, DEC-14)', 'Number of permutations given the signals ingested for Singapore'] });

D('t5vol', { t: 'Cases reaching Call', where: 'Tile 5 \u00b7 column', s: 'kpi', ids: ['CS-T04-002', 'CS-T05-001', 'DEC-03'], own: 'ADO', reg: 'Business Validation',
  why: 'Which call-bound paths carry the most demand.',
  def: 'Number of unique qualifying cases following the path in the month.', f: 'Distinct journey / case IDs per path per month', unit: 'Unique case / journey (not unique customer)',
  note: 'A unique journey is all eligible interactions for the same identifiable customer, starting with a CWS interaction, within the 7-day window. If the same customer has several CWS starts in the window, the first eligible CWS interaction starts the journey and later interactions attach to it. A new journey begins after the window ends.',
  tech: ['Journey / case creation rules (DEC-03, owner SG / ADO)', 'Unique case vs unique customer for leadership volumes'] });

D('t5mom', { t: 'MoM change', where: 'Tile 5 \u00b7 column', s: 'kpi', ids: ['CS-T04-004'], own: 'ADO', reg: 'ADO/AI Validation',
  why: 'Whether each path is growing or shrinking month on month.',
  def: 'Movement of the path versus the prior month. Do not compress journeys into a single from-to pair in the underlying dataset: keep the full channel sequence and the transition pairs.',
  f: '% change in unique case volume by path vs prior month; zero prior volume shows "New"', unit: 'Unique case', tech: ['Monthly comparison cadence (AI team also asked how a 2+ interaction path is compressed to a from-to pair)'] });

D('t5total', { t: 'Total Switches to Call', where: 'Tile 5 \u00b7 summary', s: 'kpi', ids: ['CS-T05-002'], own: 'ADO', reg: 'Implementation WIP',
  why: 'The overall size of switching into Call this month.',
  def: 'Total switched cases that ultimately reach Call in the selected month. It reconciles to the approved call-bound population.',
  f: 'Unique switched cases ultimately reaching Call in the selected month', unit: 'Unique case', note: 'Do not imply the total equals the sum of the top paths shown; other paths exist.' });

D('t5grow', { t: 'Largest growing path', where: 'Tile 5 \u00b7 summary', s: 'kpi', ids: ['CS-T05-003'], own: 'ADO', reg: 'Business Validation',
  why: 'Which call-bound path is growing fastest and needs attention.',
  def: 'The call-bound path with the largest growth versus the prior month.',
  f: 'Rank paths by % growth vs prior month where the prior-month count meets an agreed minimum base', excl: 'Low-base and "New" paths are handled explicitly', tech: ['Minimum prior-month base', 'Tie rule', 'How "New" paths are labelled'] });

/* ---------- JOURNEY EXPLORER ---------- */
D('dthdr', { t: 'Explorer header metrics', where: 'Journey Explorer \u00b7 header', s: 'kpi', ids: ['CS-DT05-001'], own: 'ADO / AI', reg: 'Need definition',
  why: 'Size, share and sentiment of switching for the selected topic.',
  def: 'Switching journeys, share of all switches, net sentiment after the selected channel (Call or Email) with its movement versus before, and the Detractor / Neutral / Promoter split before and after that channel. The Call / Email dropdown sits on the sentiment distribution card.',
  f: 'Before = sentiment at the opening of the first interaction on the channel. After = sentiment at the close of the last interaction on the channel. Net sentiment = % Promoter \u2212 % Detractor; movement shown in pp',
  excl: 'CWS and App are excluded from every distribution and movement measure. Bars use a common 100% scale. Journeys with no score show as "Not scored" with a coverage %.',
  note: 'Page journeys reconcile to the aggregated table and to Tile 4 (acceptance criterion).',
  tech: ['Sentiment source: observed (survey / tNPS) vs AI-inferred, and the classification rule (see Monday callout Q2)', 'Net sentiment definition when several post-CWS interactions exist'] });

D('dtdist', { t: 'Sentiment Distribution (Call / Email)', where: 'Journey Explorer \u00b7 header', s: 'kpi', ids: ['CS-DT05-001', 'SG feedback (23 Oct)'], own: 'ADO / AI', reg: 'Need definition', co: ['Q2'],
  why: 'How sentiment shifts before and after the selected assisted channel (Call or Email).',
  def: 'Share of Detractor, Neutral and Promoter before and after the selected assisted channel (Call or Email), for the journeys of the selected topic. A dropdown switches between Call and Email. CWS and App are excluded.',
  f: 'Before = sentiment at the opening of the first interaction on the channel. After = sentiment at the close of the last interaction on the channel. Net sentiment = % Promoter \u2212 % Detractor (pp)',
  excl: 'CWS and App (no sentiment data). Journeys with no scored interaction on the channel show as "Not scored".', unit: 'Journey',
  note: 'Bars use a common 100% scale. The Net Sentiment card follows the selected channel. The Email view covers only journeys that include an Email step. SG also asked whether sentiment is assigned for emails.',
  tech: ['Email sentiment: confirm the source (AI-derived from the email text) and how before / after is measured for an email thread (first inbound message vs last message).', 'Whether Email sentiment is observed anywhere (for example survey) or AI-inferred only.', 'Same sentiment source decision as the other sentiment metrics (CS-DT05-001, Need definition).'] });

D('dtsent', { t: 'Sentiment on the call', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['CS-DT05-001', 'CS-DT05-002'], own: 'AI', reg: 'Need definition', co: ['Q2'],
  why: 'Whether the call recovers or worsens the customer\u2019s sentiment.',
  def: 'Sentiment before the call (opening of the first Call) and after the call (close of the last Call) for the selected path group, with movement classed as Improved, Unchanged, Worsened or Not scored.',
  tech: ['Same sentiment source decision as the header metrics (see Monday callout Q2)'] });

D('dtdur', { t: 'Journey duration (median)', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['BR-06'], own: 'ADO', reg: 'No technical requirement in register',
  why: 'How long the journey takes end to end.',
  def: 'Median elapsed time from the first to the last interaction across the journeys in the path group. Time only: no urgency colouring (BR-06 comment). The map uses the same basis: each step is shown as elapsed time from journey start (T+).',
  note: 'Resolution shows "Not available" unless completion data exist (CS-DT05-001). BR-06 has no technical requirement in the traceability matrix.',
  tech: ['End point: last interaction, or resolution? (resolution needs completion data)', 'Add a technical requirement for BR-06 (ADO)'] });

D('dtint', { t: 'Total interactions', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['CS-DT05-002'], own: 'ADO / AI', reg: 'Implementation WIP',
  why: 'How many interactions the customer needed.', def: 'Number of interactions in the stitched journey (typical value for the path group).', unit: 'Interaction',
  tech: ['What counts as one interaction (CWS page events vs sessions)? Open point in CS-DT05-002'] });

D('dtsw', { t: 'Switches', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['BR-14', 'CS-T04-001'], own: 'ADO', reg: 'No technical requirement in register',
  why: 'How many channel changes the journey involved.',
  def: 'Number of channel transitions in the journey. Consecutive same-channel events do not create a switch.', f: 'Count of changes between consecutive distinct channels', tech: ['Add a technical requirement for BR-14 (not in the traceability matrix).'] });

D('dtrep', { t: 'Repeat-contact rate', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['CS-DT05-001', 'CS-DT05-002'], own: 'ADO', reg: 'Need definition',
  why: 'How often the path ends in repeat calls.',
  def: 'Share of journeys in the path group with repeat Calls after the first Call. Flagged as an attribute of the path, not a separate path.',
  f: 'Journeys in the path group with \u22652 Calls \u00f7 journeys in the path group (proposed, aligned to the Tile 2 Repeat Caller Rate)', tech: ['Unit, window and denominator (see Repeat Caller Rate)'] });

D('dtrtd', { t: 'Return-to-digital rate', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['CS-DT05-001', 'CS-DT05-002'], own: 'ADO', reg: 'Need definition',
  why: 'How often customers return to digital after calling.',
  def: 'Share of journeys where the customer goes back to CWS after calling. Flagged as an attribute of the path, not a separate path.',
  f: 'Journeys in the path group with a CWS interaction after the first Call \u00f7 journeys in the path group (proposed)', tech: ['"Returned to digital after calling": any CWS interaction after the first Call, within the window?'] });

D('dtfer', { t: 'Friction-event rate', where: 'Journey Explorer \u00b7 summary', s: 'kpi', ids: ['CS-DT05-001', 'BR-08'], own: 'ADO', reg: 'Need definition', co: ['Q1'],
  why: 'How often customers hit friction on CWS before switching.',
  def: 'Share of journeys with at least one friction event on CWS before the switch.',
  f: 'Journeys in the path group with \u22651 flagged CWS friction event \u00f7 journeys in the path group (proposed)', tech: ['Depends on the friction-event rule and Adobe Tag coverage (see Monday callout Q1; BR-08).'] });

D('dtlist', { t: 'Journey path aggregation and sentiment movement', where: 'Journey Explorer \u00b7 list', s: 'amber', ids: ['CS-DT05-002', 'DEC-13', 'DEC-14', 'CS-T04-001'], own: 'ADO / AI', reg: 'Implementation WIP', co: ['Q4', 'Q5', 'Q7'],
  def: 'Every journey is stored in full; the list uses fixed display rules to group journeys into path groups: the top named paths, a "4+ switches" bucket and "Other paths". Each row shows volume and one circle per step: CWS and App circles are always grey because they have no sentiment data; Email, Chat, Agent and Survey circles show their own sentiment; the Call circle shows after-call sentiment as the fill and before-call sentiment as the ring.',
  ex: GROUP_EX, unit: 'Unique case / journey', techBottom: true,
  ask: 'Confirm the display depth, the long-path bucket and the channel list.',
  tech: ['Maximum transitions displayed and the "4+ switches" bucket (DEC-13, DEC-14). See Monday callout Q4.', 'CWS vs App: the "CWS \u2192 App \u2192 Call" row assumes they can be separated. If not, consecutive CWS events collapse and the row disappears. See Q5. The mock-up no longer lists "CWS \u2192 CWS \u2192 Call", which collapses to "CWS \u2192 Call".', 'Journey volume counted as unique case / journey (DEC-03).', 'Sentiment source for each assisted step (Email, Chat, Agent, Survey): AI-derived vs observed (CS-DT05-001).'] });

D('dtmap', { t: 'Journey map (representative view)', where: 'Journey Explorer \u00b7 map', s: 'amber', ids: ['CS-DT05-001', 'CS-DT06-003 (future)', 'SG feedback (23 Oct)'], own: 'ADO / AI', reg: 'Need definition', co: ['Q1', 'Q2', 'Q7'],
  def: 'A representative view of the selected path group, not one customer. Steps are the most common sequence of the group; each step shows median elapsed time from journey start (T+); each sentiment point is the most common band across the journeys in the group. Bands: Promoter (9\u201310), Neutral / Passive (7\u20138), Detractor (0\u20136). CWS and App steps are grey points on the Neutral line, labelled "Not measured". Email, Chat, Agent and Survey steps are plotted at their own sentiment, and the Call step shows before and after. Each point is marked Observed or Inferred and must come from a source interaction.',
  ask: 'Confirm how the representative view is computed and the sentiment source.',
  tech: ['How the representative sequence, median times and most common sentiment band are computed, and the minimum number of journeys needed to show a map (Q7).', 'Observed vs inferred sentiment labelling and source hierarchy (Q2).', 'Email sentiment on the map: source and how a single email step is scored.'] });

D('dtfric', { t: 'Friction point (CWS step)', where: 'Journey Explorer \u00b7 map', s: 'amber', ids: ['BR-08', 'SG feedback (23 Oct)'], own: 'ADO / AI', reg: 'No technical requirement in register', co: ['Q1'],
  def: 'A CWS page or step flagged as a friction event before the customer switched (for example "Error: Invalid credentials"), from Adobe Tag page / flow signals.',
  note: 'BR-08 (Adobe page and flow linkage) is Must Have but has no technical requirement in the traceability matrix. Feasibility notes say CWS data gives little on friction points or intent today.',
  ask: 'Define the friction-event rule (see Monday callout Q1).', tech: ['Which CWS pages / flows carry Adobe Tags', 'Rules for flagging a step as a friction event', 'Add a technical requirement for BR-08 (ADO)'] });

D('dtverb', { t: 'Customer verbatim', where: 'Journey Explorer \u00b7 panel', s: 'amber', ids: ['CS-DT05-001', 'BR-09'], own: 'ADO', reg: 'Implementation WIP',
  def: 'Representative customer quote for the path group, for authorised roles only. Transcripts are role-restricted.', note: 'The quote shown is illustrative.',
  ask: 'Confirm which roles may see verbatims.', tech: ['Authorised roles list (access restriction)', 'Drill-through from a path group to individual interactions and transcripts "where permitted" (BR-09)'] });

/* ---------- sections: one business confirmation each ---------- */
const SECTIONS = {
  sec2: { t: 'Tile 2 \u00b7 Channel Switching Overview', where: 'Tile 2', kpis: ['t2k1', 't2k2', 't2k3', 't2k4', 't2k5'] },
  sec3: { t: 'Tile 3 \u00b7 Top Topics Associated with Channel Switching', where: 'Tile 3', kpis: ['t3pct', 't3sr', 't3nss', 't3nps', 't3vol'] },
  sec4: { t: 'Tile 4 \u00b7 Top Topics Within A Channel', where: 'Tile 4', kpis: ['t4ep', 't4in', 't4out'] },
  sec5: { t: 'Tile 5 \u00b7 Top Channel Switching Paths Leading To Call', where: 'Tile 5', kpis: ['t5vol', 't5mom', 't5total', 't5grow'] },
  secX: { t: 'Journey Explorer \u00b7 drill-through from Tile 3', where: 'Journey Explorer (drill-through)', kpis: ['dthdr', 'dtdist', 'dtsent', 'dtdur', 'dtint', 'dtsw', 'dtrep', 'dtrtd', 'dtfer'] },
};
Object.keys(SECTIONS).forEach(id => D(id, { t: SECTIONS[id].t, where: SECTIONS[id].where, s: 'red', ids: [], kpis: SECTIONS[id].kpis, ask: 'Are these the metrics you want to track?' }));

/* ---------- MONDAY CALLOUTS (SG feedback, Felicia, 23 Oct; discussion Monday 26 Oct) ---------- */
const CALLOUTS = [
  { id: 'Q1', owner: 'AI team', area: 'Journey map', short: 'How is a \u201Cfriction event\u201D defined and identified?',
    q: 'How is a \u201Cfriction event\u201D defined and identified? What signals or rules determine whether an interaction is classified as friction?',
    why: 'It drives the friction marker on the journey map and the Friction-event rate. Without a rule, both are placeholders.',
    ctx: ['The register describes a friction event as a CWS page or step flagged before the customer switched, for example "Error: Invalid credentials", from Adobe Tag page / flow signals (BR-08). BR-08 is Must Have but has no technical requirement yet.', 'The BRD lists journey friction detection (happy / neutral / frustrated moments) as an objective, and assumes Adobe tags exist for prioritised CWS pages, with login, claims and premium payment highlighted first.', 'Feasibility notes say CWS data gives little on friction points or intent today.'],
    propT: 'Candidate rules for the AI team to react to (not yet in the register)',
    prop: ['An error or failure message shown on a tagged CWS page (for example invalid credentials).', 'A failed or abandoned submission on a tagged flow (login, claims, premium payment) before the switch.', 'Repeated attempts on the same page or step within the session.', 'Start rule-based from Adobe Tag events; consider AI classification later.'],
    need: ['The rule list: which signals count as friction, and the Adobe events / pages behind each', 'Coverage: which CWS pages and flows are tagged today', 'Who classifies: rule-based (ADO) or AI-classified, and how unclassified steps are shown', 'A technical requirement for BR-08'],
    sum: 'Candidate signals: an error on a tagged CWS page, a failed or abandoned submission on a tagged flow, repeated attempts on the same step. Rule-based from Adobe Tag events first.', links: ['dtfric', 'dtfer'] },
  { id: 'Q2', owner: 'AI team', area: 'Journey map', short: 'What is the Promoter / Passive / Detractor classification based on?',
    q: 'Can we clarify what the Promoter / Passive / Detractor classification is based on here? Esp because unlikely customer can do multiple surveys within 7 days',
    why: 'The map and the sentiment cards show a band before and after the call. A survey is one score, so a before-call and an after-call score for the same journey will rarely both exist.',
    ctx: ['The bands are NPS score bands: Promoter 9\u201310, Passive 7\u20138 (the map labels this Neutral), Detractor 0\u20136.', 'The register sets a source hierarchy: (1) observed CX classification where a linked tNPS or equivalent exists, (2) AI-derived interaction sentiment where approved and reliable, (3) Unknown. Survey and AI sentiment must not be combined without showing the source (CS-DT05-001).', 'The product vision says surveys are triggered at key interaction points, such as after a claim process or a call-centre engagement, so they are mostly post-interaction.', 'CWS and App have no sentiment data and stay grey.'],
    propT: 'Proposed starting point',
    prop: ['Before and after the call = AI-derived sentiment at the opening and close of the call, mapped to the three bands by agreed thresholds. Label it Inferred.', 'Use the survey score only where a linked response exists. Label it Observed and show coverage %.', 'Never blend the two without the label (the map already marks each point Observed or Inferred).', 'Apply the same approach to Email and any other assisted channel where sentiment is available.'],
    need: ['The basis for before / after the call: AI-derived, survey, or both', 'The thresholds that convert AI sentiment into Promoter / Passive / Detractor', 'Expected survey linkage and coverage % within the 7-day window', 'Whether the 7\u20138 band is labelled Neutral or Passive'],
    sum: 'Use AI-derived sentiment at the opening and close of the call (labelled Inferred), and survey scores only where linked (labelled Observed), with coverage shown.', links: ['dtsent', 'dtdist', 'dtmap'] },
  { id: 'Q3', owner: 'ADO', area: 'Tile 5', short: 'Can PWS be included as a channel if the customer can be identified through Adobe tagging?',
    q: 'Can PWS be included as a channel if the customer can be identified through the available Adobe tagging?',
    why: 'It would show the path before and after CWS. SG asked whether adviser or PWS journeys would be captured (BR-01).',
    ctx: ['BR-01 comment: the first iteration includes CWS only; the CWS-to-PWS connection was to be investigated for feasibility (KC).', 'BR-02 gives PWS > CWS > Chatbot > Live Chat > Call as an example sequence.', 'The 20 Oct decision says the MVP journey starts at an identifiable CWS interaction, and interactions before CWS are not part of it. As written, PWS would count only when it occurs after the first CWS interaction, unless that rule changes.', 'Cross-channel stitching depends on Party ID or an equivalent key (ADO critical dependency).'],
    propT: 'Proposed starting point',
    prop: ['Include PWS only for visits where Adobe carries a customer identifier. Report unidentified visits as excluded, with their share.', 'Decide separately whether PWS before CWS stays outside the MVP journey.'],
    need: ['Which Adobe field identifies the customer on PWS, and the expected match rate', 'Whether PWS can be stitched to Party ID the same way as CWS', 'How PWS is classified in the channel taxonomy'],
    sum: 'Yes for identified visits only; unidentified visits excluded and reported. Note the MVP excludes interactions before CWS.', links: ['t5path'] },
  { id: 'Q4', owner: 'ADO', area: 'Tile 5', short: 'Can the dashboard show journeys with more than 3 channel transitions?',
    q: 'Can the dashboard show journeys with more than 3 channel transitions?',
    why: 'Tile 5 and the explorer need a clear cap. Otherwise long journeys create many one-off paths.',
    ctx: ['The register recommends a "4+ switches" bucket for more than 3 transitions before the first Call (DEC-14).', 'The 20 Oct meeting left open whether to show channel pairs, three-step paths or full journeys.', 'Every journey is stored in full; only the display is capped.'],
    propT: 'Proposed starting point',
    prop: ['Yes. Store the full ordered sequence for every journey.', 'Show up to 3 transitions before the first Call as named paths. Group anything longer into "4+ switches".', 'Example: CWS > Chat > Email > Chat > Survey > Call has 5 transitions before the first Call, so it falls into 4+ switches.', 'Everything after the first Call is an attribute (repeat contact, returned to digital), not a new path.'],
    need: ['Confirm the cap of 3 transitions and the bucket are feasible in the data model', 'Whether users can drill from "4+ switches" into the full sequences', 'Whether Tile 5 stays at three steps (CWS \u2192 X \u2192 Call)'],
    sum: 'Yes. Store full sequences; show up to 3 transitions before the first Call and group the rest as "4+ switches".', links: ['dtlist', 't5path'] },
  { id: 'Q5', owner: 'ADO', area: 'Tile 5', short: 'Can we confirm that we are able to differentiate CWS and app?',
    q: 'Can we confirm that we are able to differentiate CWS and app?',
    why: 'If web and app are one channel, a web-to-app move collapses and the "CWS \u2192 App \u2192 Call" path does not exist.',
    ctx: ['The 20 Oct decision: web and app should both be covered, subject to confirmation that they can be separated in the data.', 'Tony has the action to confirm the CWS web-versus-app breakdown and to validate Adobe Tags after the Digital Storefront launch.', 'Open question from Jes: does CWS cover both web and app (CS-CORE-002).', 'Under the compression rule, consecutive same-channel events collapse.'],
    propT: 'Proposed starting point',
    prop: ['If separable, show "CWS (Web)" and "CWS (App)" as two channels. The CWS \u2192 App \u2192 Call path stays.', 'If not separable, treat all of it as CWS and remove the App path from the mock-up.'],
    need: ['Yes / no: can web and app be separated in the Adobe data', 'The field that separates them, and the date it is validated after the Digital Storefront launch'],
    sum: 'If separable, show CWS (Web) and CWS (App) as two channels; if not, treat as one CWS and drop the App path.', links: ['dtlist', 't5path'] },
  { id: 'Q6', owner: 'ADO', area: 'Tile 5', short: 'Do the steps shown need to be complete within 7 days?',
    q: 'Can we confirm the steps shown need to be complete within 7 days?',
    why: 'It decides which steps attach to a journey and when a new journey starts.',
    ctx: ['MVP: a journey starts at an identifiable CWS interaction and tracks later interactions within a configurable seven-day window (20 Oct).', 'The follow-up window is DEC-01 and is a configurable parameter.', 'The wording does not say whether the 7 days run from the first CWS interaction or between consecutive steps.'],
    propT: 'Proposed starting point',
    prop: ['Measure 7 days from the first CWS interaction. All steps shown fall inside that window.', 'A new journey starts after the window ends. Steps outside the window are not attached.', 'Keep the window as a configurable parameter.'],
    need: ['Confirm a fixed window from the first interaction, not a rolling gap between steps', 'Whether steps beyond day 7 are dropped, or the journey is cut at day 7'],
    sum: 'Measure 7 days from the first CWS interaction (configurable). A new journey starts after the window ends.', links: ['journey', 't5path'] },
  { id: 'Q7', owner: 'Product (KC)', area: 'Journey map', short: 'Single customer journey, or an aggregated view of the 1,020 journeys?',
    q: 'Does the journey map show a single customer journey, or an aggregated/representative view of the 1,020 journeys in this path?',
    why: 'The map is the headline of the drill-through. It needs one clear meaning for every viewer.',
    ctx: ['Journeys are grouped into path groups, and each group can hold many customers (for example 1,020 journeys for CWS \u2192 Call).', 'The list shows the paths customers take; the map shows one of them at a time.', 'Transcripts and individual interactions are role-restricted (BR-09).'],
    propT: 'Proposed answer to SG (product direction)',
    prop: ['A representative view of the path group, not one customer.', 'Steps = the most common sequence of the group. Times = median elapsed time from journey start. Each sentiment point = the most common band across the group.', 'The other paths customers take are the other rows in the list, each with its own map. "View another journey" switches between them.', 'Individual customer journeys are reachable only by drilling to interactions, for authorised roles.', 'Next step to consider: compare the top paths side by side.'],
    need: ['ADO / AI: how the representative sequence, median times and most common sentiment band are computed, and the minimum journeys needed to show a map', 'SG: whether the representative view is acceptable as the default'],
    sum: 'A representative view of the path group (most common sequence, median times, most common sentiment band), not one customer.', links: ['dtmap', 'dtlist'] },
];



/* ===== ILLUSTRATIVE DATA (placeholders; figures reconcile to each other) ===== */
const T_EP = 43750, S_EP = 10500;               // total episodes / switching episodes  -> 24%
const fmt = n => n.toLocaleString('en-US');
const pc = (a, b) => Math.round(a / b * 100);

/* nss = AI-derived sentiment (call / chat / email); nps = survey. share = % of all switching episodes. */
const TOPICS = [
  { k: 'Authentication', share: 28, rate: 72, nss: -42, nps: -35, D: 57, P: 15, steps: ['Login to account', 'Enter credentials', 'Error: Invalid credentials'], quote: 'I couldn\u2019t log in even after trying multiple times, had to call to reset my password.', off: 0, inPct: 8 },
  { k: 'Claims Status', share: 18, rate: 61, nss: -22, nps: -15, D: 41, P: 19, steps: ['Open claims page', 'Search claim reference', 'No status update shown'], quote: 'The website told me nothing about my claim, so I had to call.', off: 6, inPct: 6 },
  { k: 'Payment Processing', share: 15, rate: 54, nss: -10, nps: -4, D: 33, P: 23, steps: ['Open payment page', 'Enter payment details', 'Error: Payment failed'], quote: 'My payment kept failing online, so I called to pay.', off: 3, inPct: 7 },
  { k: 'Policy Servicing', share: 12, rate: 47, nss: -8, nps: -9, D: 32, P: 24, steps: ['Open policy services', 'Search for form', 'Form not found'], quote: 'I could not find the form I needed on the website.', off: 9, inPct: 6 },
  { k: 'Beneficiary Update', share: 11, rate: 49, nss: 5, nps: 11, D: 24, P: 29, steps: ['Open beneficiary page', 'Edit beneficiary', 'Error: Update not saved'], quote: 'The update would not save, so I called to change my beneficiary.', off: 4, inPct: 5 },
];
/* the rest of the topic list (shown by "View all topics"); together 10% of switches */
const MORE = [
  { k: 'Premium Notice', share: 3, rate: 44, nss: -6, nps: -2, D: 28, P: 25, steps: ['Open billing page', 'View premium notice', 'Notice amount unclear'], quote: 'The premium notice did not match what I expected, so I called.', off: 2, inPct: 5 },
  { k: 'Address Change', share: 2, rate: 52, nss: -4, nps: 3, D: 27, P: 26, steps: ['Open profile page', 'Edit address', 'Error: Update not saved'], quote: 'I could not update my address online.', off: 5, inPct: 5 },
  { k: 'Policy Loan', share: 2, rate: 63, nss: -18, nps: -12, D: 38, P: 20, steps: ['Open loan page', 'Check loan eligibility', 'Eligibility not shown'], quote: 'I could not see how much I could borrow on my policy.', off: 7, inPct: 6 },
  { k: 'Surrender Value', share: 1, rate: 58, nss: -12, nps: -9, D: 36, P: 24, steps: ['Open policy values', 'Search surrender value', 'Value not displayed'], quote: 'The surrender value was not shown anywhere online.', off: 8, inPct: 6 },
  { k: 'Tax Certificate', share: 1, rate: 40, nss: -2, nps: null, D: 26, P: 24, steps: ['Open documents', 'Search tax certificate', 'Document not found'], quote: 'I could not find my tax certificate in the documents section.', off: 3, inPct: 4 },
  { k: 'Fund Switching', share: 1, rate: 49, nss: 3, nps: 6, D: 24, P: 27, steps: ['Open fund page', 'Select funds', 'Error: Switch not submitted'], quote: 'The fund switch would not submit online, so I called.', off: 4, inPct: 5 },
];
const ALL = TOPICS.concat(MORE);
ALL.forEach(t => { t.s = Math.round(t.share / 100 * S_EP); t.V = Math.round(t.s / (t.rate / 100)); t.N = 100 - t.D - t.P; });
const UNKNOWN = { k: 'Unknown / Unclassified', s: 630, V: 1340 };

const CHANNEL_DATA = {
  CWS: { rows: TOPICS.map(t => ({ k: t.k, ep: t.V, inn: Math.round(t.V * t.inPct / 100), out: t.s })), tot: { ep: T_EP, inn: 3063, out: S_EP } },
  Call: { rows: [['Claims Status', 2900, 1260, 430], ['Authentication', 2400, 1850, 210], ['Payment Processing', 2100, 720, 300], ['Policy Servicing', 1900, 560, 240], ['Beneficiary Update', 1300, 410, 120]].map(r => ({ k: r[0], ep: r[1], inn: r[2], out: r[3] })), tot: { ep: 14200, inn: 5260, out: 1900 } },
  Email: { rows: [['Claims Status', 2100, 640, 380], ['Policy Servicing', 1700, 420, 300], ['Payment Processing', 1500, 380, 210], ['Authentication', 900, 330, 90], ['Beneficiary Update', 800, 210, 100]].map(r => ({ k: r[0], ep: r[1], inn: r[2], out: r[3] })), tot: { ep: 8600, inn: 2350, out: 1240 } },
};

const T5 = { total: 22400, totalChg: 18, paths: [['CWS', 'Chatbot', 'Call', 6300, 6], ['CWS', 'Email', 'Call', 4100, -2], ['CWS', 'Live Chat', 'Call', 3200, 9], ['CWS', 'App', 'Call', 2300, 1]] };

/* Path groups after the display rules: distinct channels up to and including the first Call; compressed; more than
   3 transitions before the first Call goes to "4+ switches". b / a = sentiment before / after the call; ms = sentiment of
   each intermediary assisted channel (CWS and App have none). q = open Monday callout for that row. */
const BASE_PATHS = [
  { p: ['CWS', 'Call'], n: 1020, b: 'D', a: 'P' },
  { p: ['CWS', 'Chat', 'Call'], n: 680, b: 'D', a: 'N', ms: { Chat: 'D' } },
  { p: ['CWS', 'Email', 'Call'], n: 420, b: 'D', a: 'N', ms: { Email: 'D' } },
  { p: ['CWS', 'Chat', 'Email', 'Call'], n: 310, b: 'D', a: 'N', ms: { Chat: 'D', Email: 'N' } },
  { p: ['CWS', 'Survey', 'Call'], n: 210, b: 'N', a: 'P', ms: { Survey: 'N' } },
  { p: ['CWS', 'App', 'Call'], n: 120, b: 'D', a: 'N', q: 'Q5' },
  { p: ['CWS', 'Agent', 'Call'], n: 80, b: 'N', a: 'P', ms: { Agent: 'N' } },
  { p: ['4+ switches'], n: 70, b: 'D', a: 'N', many: true, q: 'Q4' },
  { p: ['Other paths'], n: 30, b: 'D', a: 'N', other: true },
];
const EXTRA = { Chat: 12, Email: 1420, Survey: 95, App: 18, Agent: 70, CWS: 6 };
const NOSENT = ['CWS', 'App'];
const hasSent = ch => !NOSENT.includes(ch);
const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const CHN = c => c === 'Call' ? 'Call Center' : c;
const BAND = { P: 'Promoter', N: 'Neutral', D: 'Detractor' };
const COL = { D: '#c8372d', N: '#f5a623', P: '#00a758' };
const isGroup = o => o.other || o.many;

function pathsFor(ti) {
  const t = ALL[ti]; let used = 0;
  const arr = BASE_PATHS.map(b => {
    const o = Object.assign({}, b);
    if (!b.other) { o.n = Math.round(b.n / 2940 * t.s); used += o.n; }
    return o;
  });
  arr[arr.length - 1].n = Math.max(0, t.s - used);
  arr.forEach((o, i) => {
    if (isGroup(o)) return;
    const seed = ti * 13 + i * 7 + 1;
    const mids = o.p.slice(1, -1);
    let dur = 20 + t.off; mids.forEach(m => dur += EXTRA[m] || 0);
    o.dur = dur; o.durChg = Math.round(-15 + rnd(seed) * 25);
    o.inter = 4 + mids.filter(m => m !== 'CWS').length + (mids.includes('CWS') ? 1 : 0);
    let sw = 0; for (let k = 1; k < o.p.length; k++) if (o.p[k] !== o.p[k - 1]) sw++;
    o.sw = sw;
    const first = ti === 0 && i === 0;
    o.rep = first ? 28 : 14 + Math.floor(rnd(seed + 1) * 22);
    o.rtd = first ? 9 : 4 + Math.floor(rnd(seed + 2) * 12);
    o.fer = first ? 82 : 55 + Math.floor(rnd(seed + 3) * 35);
    o.imp = first ? 71 : 58 + Math.floor(rnd(seed + 4) * 18);
    o.wor = first ? 6 : 4 + Math.floor(rnd(seed + 5) * 8);
  });
  return arr;
}
/* sentiment split before / after email for a topic (placeholder) */
function emailDist(t) {
  const mk = (d, p) => { d = Math.max(5, Math.min(70, Math.round(d))); p = Math.max(4, Math.round(p)); return { D: d, P: p, N: 100 - d - p }; };
  return { before: mk(t.D + 12, t.P - 8), after: mk(t.D + 3, t.P - 1) };
}
const fmtDur = m => m < 60 ? m + ' mins' : m < 1440 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : Math.floor(m / 1440) + 'd ' + Math.round((m % 1440) / 60) + 'h';
const fmtT = m => { if (m <= 0) return 'T+0'; if (m < 60) return 'T+' + m + 'm'; if (m < 1440) return 'T+' + Math.floor(m / 60) + 'h' + (m % 60 ? (m % 60) + 'm' : ''); const h = Math.round((m % 1440) / 60); return 'T+' + Math.floor(m / 1440) + 'd' + (h ? h + 'h' : ''); };

/* ===== ICONS ===== */
const IC = {
  users: '<svg viewBox="0 0 24 24"><path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm8 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4zM8 13c-.3 0-.6 0-1 .1C5.1 13.5 2 14.7 2 17v2h5v-2c0-1.2.7-2.3 1.8-3.2A9 9 0 0 0 8 13z"/></svg>',
  exch: '<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3 1.4-1.4L22 8l-5.6 5.4L15 12l3-3H7zm10 10H6l3 3-1.4 1.4L2 16l5.6-5.4L9 12l-3 3h11z"/></svg>',
  target: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm0-14a6 6 0 1 0 6 6 6 6 0 0 0-6-6zm0 10a4 4 0 1 1 4-4 4 4 0 0 1-4 4zm0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2z"/></svg>',
  redo: '<svg viewBox="0 0 24 24"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2a6 6 0 1 1-1.8-4.2L13 11h8V3z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .6 3.6 1 1 0 0 1-.25 1z"/></svg>',
};

/* ===== RESPONSE LOG (AI / ADO answers, entered on the spot) =====
   Saved in this browser (localStorage). If the browser blocks storage, responses stay for the session only. */
const LS_KEY = 'voice_cs_callout_responses_v1';
const STATUS = { open: 'Awaiting response', answered: 'Answered', agreed: 'Agreed with proposal', follow: 'Needs follow-up' };
let RESP = {}, storeOK = true, curCo = null;
try { RESP = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { storeOK = false; RESP = {}; }
function saveResp() { try { localStorage.setItem(LS_KEY, JSON.stringify(RESP)); storeOK = true; } catch (e) { storeOK = false; } }
const getResp = id => Object.assign({ status: 'open', by: '', text: '', ts: '' }, RESP[id] || {});
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmtTs = iso => { try { return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
const answeredN = () => CALLOUTS.filter(c => getResp(c.id).status !== 'open').length;
const rsChip = id => { const s = getResp(id).status; return `<i class="rs rs-${s}">${STATUS[s]}</i>`; };
function refreshCoChip() { const el = $('#coAns'); if (el) el.textContent = answeredN() ? ' \u00b7 ' + answeredN() + ' answered' : ''; }

/* ===== HELPERS ===== */
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/"/g, '&quot;');
const coById = id => CALLOUTS.find(c => c.id === id);
function I(id) { const d = DEFS[id]; const tip = d.s === 'red' ? 'Business to confirm: are these the metrics you want to track?' : d.s === 'amber' ? 'ADO / AI to confirm: ' + d.ask : 'View definition'; return `<button class="dinfo s-${d.s === 'kpi' ? 'ok' : d.s}" data-d="${id}" data-tip="${esc(tip)}" aria-label="Definition: ${esc(d.t)}">${d.s === 'red' ? '?' : 'i'}</button>`; }
function P(id) { return `<button class="kpipill" data-d="${id}" data-tip="Business to confirm: are these the metrics you want to track?"><b>?</b>Confirm metrics</button>`; }
function H(id, label) { const s = DEFS[id].s; return `<span class="dh s-${s === 'kpi' ? 'ok' : s}">${label}${I(id)}</span>`; }
function QP(id) { const done = getResp(id).status !== 'open'; return `<span class="qpin${done ? ' done' : ''}" data-co="${id}" data-tip="${esc((done ? 'Responded: ' : 'Open for Monday: ') + coById(id).short)}">${done ? '\u2713 ' : ''}${id}</span>`; }
function coStrip(ids, title) {
  return `<div class="costrip"><div class="costrip-h"><b>${title}</b><span class="meta">Monday 26 Oct \u00b7 SG feedback \u00b7 click a question for context and our proposed starting point</span></div>` +
    ids.map(id => { const c = coById(id); return `<button type="button" class="co" data-co="${id}"><span class="qn">${id}</span><span class="ow">${c.owner}</span><span class="tx">${c.short}</span>${rsChip(id)}</button>`; }).join('') + '</div>';
}
const spark = (vals, color = '#00A758') => { const mn = Math.min(...vals), mx = Math.max(...vals), w = 80, h = 24; const pts = vals.map((v, i) => (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - (v - mn) / ((mx - mn) || 1) * h + 2).toFixed(1)).join(' '); return `<svg width="${w}" height="${h + 4}"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.6"/></svg>`; };
const arrow = (v, unit, goodUp = true) => `<span class="${(v >= 0) === goodUp ? 'up' : 'dn'}">${v >= 0 ? '\u25B2' : '\u25BC'} ${Math.abs(v)}${unit}</span>`;

/* ===== DASHBOARD ===== */
let state = { view: 'dash', topic: 0, path: 0, ch: 'CWS', sent: 'NSS', all: false, dch: 'Call' };

function renderTile2() {
  const cws = 24150, sw = S_EP, ep = T_EP;
  const swCases = 7200, callCases = 5184, direct = 1728, rep = 1607;
  const kp = (ic, id, title, sub) => `<div class="kpi-h"><div class="kic">${IC[ic]}</div><div><div class="kpi-t">${H(id, title)}</div><div class="kpi-s">${sub}</div></div></div>`;
  return `<section class="card" id="tile2"><div class="card-h"><span class="badge">2</span><h2>Channel Switching Overview</h2>${I('t2')}${P('sec2')}<span class="sp"></span><span class="meta">Data window: Last 7 days \u00b7 Last refresh: [pipeline timestamp]</span>${I('refresh')}</div>
  <div class="kpis">
   <div class="kpi">${kp('users', 't2k1', 'Total Customers on CWS', 'Customers who logged in to CWS during the period')}<div class="kpi-v"><span class="big">${fmt(cws)}</span>${spark([20.4, 21.2, 21.8, 22.3, 22.9, 23.5, 24.15])}</div><div class="kpi-f">${arrow(6, '%', true)} vs. prior 7 days</div></div>
   <div class="kpi">${kp('exch', 't2k2', 'Switch Rate', 'Episodes involving more than one channel / total episodes')}<div class="kpi-v"><span class="big">${pc(sw, ep)}%</span>${spark([20, 21, 20.5, 22, 22.5, 23, 24])}</div><div class="kpi-f">${fmt(sw)} / ${fmt(ep)} episodes \u00b7 ${arrow(1, 'pp', false)} vs. prior 7 days</div><div class="kpi-f" style="margin-top:4px">Episode = people who went through the same journey for the same topic.</div><button class="linkbtn u" data-d="episode">What counts as an episode?</button></div>
   <div class="kpi">${kp('target', 't2k3', 'Top Assisted Destination', 'Assisted channel with the most switched cases')}<div class="kpi-v"><span class="tag">Call</span></div><div class="kpi-f" style="margin-top:7px">${fmt(callCases)} cases \u00b7 ${arrow(14, '%', true)} vs. prior 7 days</div></div>
   <div class="kpi">${kp('redo', 't2k4', 'Repeat Caller Rate', 'Call-bound journeys with 2+ Calls')}<div class="kpi-v"><span class="big">${pc(rep, callCases)}%</span>${spark([26, 27, 27.5, 28, 29, 30, 31], '#C8423B')}</div><div class="kpi-f">${fmt(rep)} / ${fmt(callCases)} journeys \u00b7 ${arrow(3, 'pp', false)} vs. prior 7 days</div></div>
   <div class="kpi">${kp('phone', 't2k5', 'Into Call Breakdown', 'Switched cases that reach Call')}
     <div style="margin-top:6px;font-size:11px;display:flex;justify-content:space-between"><span>Ultimately into Call</span><b>${fmt(callCases)} (${pc(callCases, swCases)}%)</b></div><div class="stack"><b style="width:${pc(callCases, swCases)}%;background:#1D2B5F"></b></div>
     <div style="font-size:11px;display:flex;justify-content:space-between"><span>Directly after CWS</span><b>${fmt(direct)} (${pc(direct, swCases)}%)</b></div><div class="stack"><b style="width:${pc(direct, swCases)}%;background:#00A758"></b></div>
     <div class="kpi-f">of ${fmt(swCases)} switched cases</div></div>
  </div></section>`;
}

/* Tile 3: NSS / NPS toggle + expandable full topic list */
const sentVal = t => state.sent === 'NSS' ? t.nss : t.nps;
const fmtS = v => v == null ? '<span style="color:#9AA3B2">n/a</span>' : `<span class="${v < 0 ? 'neg' : 'pos'}">${v > 0 ? '+' : ''}${v}</span>`;
function renderTile3() {
  const barCol = s => s >= 20 ? '#0B7A4B' : s >= 10 ? '#00A758' : '#7FD1A6';
  const row = (t, i) => `<tr class="hov" data-topic="${i}"><td><b>${t.k}</b></td><td>${t.share}%<span class="bar" style="width:${Math.round(t.share * 2.1)}px;background:${barCol(t.share)}"></span></td><td>${pc(t.s, t.V)}%</td><td>${fmtS(sentVal(t))}</td><td>${fmt(t.V)}</td><td class="dl" style="text-align:right">Drill \u203A</td></tr>`;
  const rows = (state.all ? ALL : TOPICS).map((t, i) => row(t, i)).join('');
  let other = '';
  if (!state.all) {
    const os = MORE.reduce((a, t) => a + t.s, 0), ov = MORE.reduce((a, t) => a + t.V, 0), osh = MORE.reduce((a, t) => a + t.share, 0);
    const wavg = key => { const xs = MORE.filter(t => t[key] != null); return xs.length ? Math.round(xs.reduce((a, t) => a + t[key] * t.V, 0) / xs.reduce((a, t) => a + t.V, 0)) : null; };
    other = `<tr class="hov oth" data-expand="1"><td><b>Other topics (${MORE.length})</b></td><td>${osh}%<span class="bar" style="width:${Math.round(osh * 2.1)}px;background:#7FD1A6"></span></td><td>${pc(os, ov)}%</td><td>${fmtS(wavg(state.sent === 'NSS' ? 'nss' : 'nps'))}</td><td>${fmt(ov)}</td><td class="dl" style="text-align:right">View all \u203A</td></tr>`;
  }
  const u = `<tr class="unk"><td>${UNKNOWN.k}</td><td>${pc(UNKNOWN.s, S_EP)}%</td><td>${pc(UNKNOWN.s, UNKNOWN.V)}%</td><td>n/a</td><td>${fmt(UNKNOWN.V)}</td><td style="text-align:right;color:#9AA3B2">Not ranked</td></tr>`;
  const sdef = state.sent === 'NSS' ? 't3nss' : 't3nps';
  const sentNote = state.sent === 'NSS' ? 'NSS = AI-derived sentiment on call, chat and email.' : 'NPS = survey responses linked to the topic\u2019s episodes; n/a where there are too few responses.';
  return `<section class="card" id="tile3"><div class="card-h"><span class="badge">3</span><h2>Top Topics Associated with Channel Switching</h2>${I('t3')}${P('sec3')}<span class="sp"></span>
   <span class="seg" role="group" aria-label="Sentiment measure"><button type="button" data-sent="NSS" class="${state.sent === 'NSS' ? 'on' : ''}">NSS</button><button type="button" data-sent="NPS" class="${state.sent === 'NPS' ? 'on' : ''}">NPS</button></span></div>
  <div class="sub">Topics from AI-stitched cross-channel customer journeys. All sentiment included. Select a topic to open its journeys.</div>
  <div class="tscroll ${state.all ? 'exp' : ''}"><table class="t"><thead><tr><th>Topic</th><th>${H('t3pct', '% of Switches')}</th><th>${H('t3sr', 'Switch Rate')}</th><th>${H(sdef, state.sent)}</th><th>${H('t3vol', 'Episodes')}</th><th></th></tr></thead><tbody>${rows}${other}${u}</tbody></table></div>
  <div class="exprow"><button type="button" class="btn expbtn" data-expand="1">${state.all ? 'Show top 5 topics \u25B4' : 'View all topics (' + ALL.length + ') \u25BE'}</button><span class="meta">${state.all ? ALL.length + ' topics shown' : 'Top ' + TOPICS.length + ' of ' + ALL.length + ' topics shown'} \u00b7 click a row to drill through</span>${I('t3drill')}</div>
  <div class="foot">Switch rate = switching episodes containing the topic \u00f7 all episodes containing the topic. Episodes = people who went through the same journey for the same topic; % of Switches totals 100% across all topics. ${sentNote} <button class="linkbtn" data-d="episode">What is an episode?</button></div></section>`;
}

function renderTile4() {
  const cd = CHANNEL_DATA[state.ch];
  const mx = Math.max(...cd.rows.map(r => r.ep));
  const rows = cd.rows.map(r => `<tr><td>${r.k}</td><td><b>${fmt(r.ep)}</b><span class="bar" style="width:${Math.round(r.ep / mx * 60)}px;background:#1D2B5F"></span></td><td><b>${fmt(r.inn)}</b> <span style="color:#6B7280">${pc(r.inn, r.ep)}%</span><span class="bar" style="width:${Math.round(pc(r.inn, r.ep) * .6)}px;background:#00A758"></span></td><td><b>${fmt(r.out)}</b> <span style="color:#6B7280">${pc(r.out, r.ep)}%</span><span class="bar" style="width:${Math.round(pc(r.out, r.ep) * .6)}px;background:#7C5CD6"></span></td></tr>`).join('');
  const t = cd.tot;
  const opts = Object.keys(CHANNEL_DATA).map(c => `<option ${c === state.ch ? 'selected' : ''}>${c}</option>`).join('');
  return `<section class="card" id="tile4"><div class="card-h"><span class="badge">4</span><h2>Top Topics Within A Channel</h2>${I('t4')}${P('sec4')}<span class="sp"></span><label class="meta">Channel&nbsp;<select id="chSel">${opts}</select></label></div>
  <div class="sub">What customers talk to us about on the selected channel, and how much of it involves a channel switch.</div>
  <table class="t"><thead><tr><th>Topic</th><th>${H('t4ep', 'Episodes')}<small>what customers talk about</small></th><th>${H('t4in', 'Switched In')}<small>from another channel</small></th><th>${H('t4out', 'Switched Out')}<small>to another channel</small></th></tr></thead><tbody>${rows}
  <tr class="tot"><td>All topics</td><td>${fmt(t.ep)}</td><td>${fmt(t.inn)} <span style="color:#6B7280;font-weight:400">${pc(t.inn, t.ep)}%</span></td><td>${fmt(t.out)} <span style="color:#6B7280;font-weight:400">${pc(t.out, t.ep)}%</span></td></tr></tbody></table>
  <div class="foot">${state.ch === 'CWS' ? 'CWS (MVP scope): "All topics" Switched Out equals the Tile 2 Switch Rate, and each topic equals its Tile 3 Switch Rate.' : state.ch + ' is outside the MVP scope (CWS only) and is shown for design review.'} Percentages are of the topic\u2019s episodes on this channel.</div></section>`;
}

function renderTile5() {
  const sum = T5.paths.reduce((a, p) => a + p[3], 0);
  const grow = T5.paths.reduce((a, p) => p[4] > a[4] ? p : a, T5.paths[0]);
  const mx = T5.paths[0][3];
  const rows = T5.paths.map((p, i) => `<tr><td style="color:#6B7280">${i + 1}</td><td><b>${p[0]} \u2192 ${p[1]} \u2192 ${p[2]}</b></td><td><b>${fmt(p[3])}</b><span class="bar" style="width:${Math.round(p[3] / mx * 300)}px;background:#00A758"></span></td><td>${arrow(p[4], '%', true)}</td></tr>`).join('');
  return `<section class="card" id="tile5"><div class="card-h"><span class="badge">5</span><h2>Top Channel Switching Paths Leading To Call (MoM)</h2>${I('t5path')}${P('sec5')}<span class="sp"></span>
   <span class="kpi-chip">${H('t5total', 'Total switches to Call (this month)')}&nbsp; <b>${fmt(T5.total)}</b> ${arrow(T5.totalChg, '%', true)}</span>
   <span class="kpi-chip">${H('t5grow', 'Largest growing path')}&nbsp; <b style="font-size:12px">${grow[0]} \u2192 ${grow[1]} \u2192 ${grow[2]}</b> ${arrow(grow[4], '%', true)}</span></div>
  <div class="sub">Three-step paths including the intermediary channel. Top 4 shown.</div>
  <table class="t"><thead><tr><th style="width:30px">#</th><th>Path</th><th>${H('t5vol', 'Cases reaching Call')}</th><th>${H('t5mom', 'MoM')}</th></tr></thead><tbody>${rows}</tbody></table>
  ${coStrip(['Q3', 'Q4', 'Q5', 'Q6'], 'Open for Monday: Tile 5')}
  <div class="foot">Top 4 paths = ${pc(sum, T5.total)}% of switches to Call this month; other paths exist, so do not read the total as the sum of these rows.</div></section>`;
}

function renderDash() {
  return `<div class="crumbs"><b>Channel Switching</b> <span>Singapore MVP \u00b7 design prototype with developer definitions</span></div>
  ${renderTile2()}
  <div class="band"><h3>Understanding what may be driving channel switching</h3><p>Analyze the topics, journeys and paths most frequently associated with customers moving from self-service to assisted support.</p></div>
  <div class="row2">${renderTile3()}${renderTile4()}</div>${renderTile5()}
  <p class="note">Illustrative data for design review only. Placeholder figures reconcile with each other but will change once live data is connected.</p>`;
}

/* ===== JOURNEY EXPLORER (drill-through from Tile 3) ===== */
function renderMap(t, o) {
  const W = 1000, Hh = 330, Y = { P: 62, N: 174, D: 252 };
  const mids = o.p.slice(1, -1);
  const callOpen = Math.max(o.dur - 12, 6), total = o.dur;
  const cols = [
    { h: 'Start Journey', ch: 'CWS', t: 0, txt: t.steps[0], band: 'N', kind: 'cws' },
    { h: 'Self-Service Try', ch: 'CWS', t: 2, txt: t.steps[1], band: 'N', kind: 'cws' },
    { h: 'Friction Point', ch: 'CWS', t: 4, txt: t.steps[2], band: 'N', kind: 'fric' },
  ];
  mids.forEach((m, i) => {
    const sent = hasSent(m), sb = sent ? o.ms[m] : 'N';
    cols.push({ h: m === 'CWS' ? 'Retry on CWS' : 'Switch to ' + m, ch: m, t: Math.round(4 + (callOpen - 4) * (i + 1) / (mids.length + 1)),
      txt: m === 'CWS' ? 'Returns to self-service' : (sent ? m + ' sentiment: ' + BAND[sb] : 'Not scored (no sentiment)'),
      band: sb, kind: m === 'CWS' ? 'cws' : (sent ? 'sent' : 'mid'), note: sent ? (m === 'Survey' ? 'Observed' : 'Inferred') : null });
  });
  cols.push({ h: 'Switch to Call', ch: 'Call', t: callOpen, txt: 'Before call: ' + BAND[o.b], band: o.b, kind: 'call', note: 'Inferred' });
  cols.push({ h: 'Outcome', ch: 'Call', t: total, txt: 'After call: ' + BAND[o.a], band: o.a, kind: 'out', note: 'Inferred' });
  const n = cols.length, cw = Math.min(W / n - 14, 172), colW = W / n;
  const dark = { P: '#2B7A3E', N: '#A87A00', D: '#B53A33' };
  let svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="Representative journey map for ${o.p.join(' to ')}">`;
  svg += `<rect x="0" y="0" width="${W}" height="110" fill="#E4F4E8"/><rect x="0" y="110" width="${W}" height="105" fill="#FDF4D8"/><rect x="0" y="215" width="${W}" height="115" fill="#FBE3E1"/>`;
  svg += `<text x="8" y="104" font-size="10" font-weight="700" fill="#2B7A3E">PROMOTER (9\u201310)</text><text x="8" y="209" font-size="10" font-weight="700" fill="#A87A00">NEUTRAL / PASSIVE (7\u20138)</text><text x="8" y="324" font-size="10" font-weight="700" fill="#B53A33">DETRACTOR (0\u20136)</text>`;
  const pts = cols.map((c, i) => ({ x: (i + .5) * colW, y: Y[c.band] }));
  const cv = (a, b) => { const xm = (a.x + b.x) / 2; return `M${a.x},${a.y} C${xm},${a.y} ${xm},${b.y} ${b.x},${b.y}`; };
  for (let i = 0; i < n - 2; i++) svg += `<path d="${cv(pts[i], pts[i + 1])}" fill="none" stroke="#8A94A3" stroke-width="2" stroke-dasharray="5 5"/>`;
  svg += `<path d="${cv(pts[n - 2], pts[n - 1])}" fill="none" stroke="${COL[o.a]}" stroke-width="3.5"/>`;
  svg += `<text x="150" y="${Y.N + 27}" font-size="10" font-style="italic" fill="#6B7280">CWS and App have no sentiment data, so they are shown as Neutral (not measured)</text>`;
  const wrap = (s, max) => { const w = s.split(' '), L = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).trim().length > max) { L.push(c); c = x; } else c = (c + ' ' + x).trim(); }); L.push(c); return L.slice(0, 2); };
  cols.forEach((c, i) => {
    const p = pts[i], below = c.band === 'D';
    const cy = below ? p.y + 16 : p.y - 62, mx = Math.floor(cw / 5.1);
    const colored = c.kind === 'call' || c.kind === 'out' || c.kind === 'sent';
    if (c.kind === 'fric') svg += '<g class="fricg" data-fric="1" tabindex="0" role="button" aria-label="Friction point: open related irritants"><title>Friction point. Select to see the related irritants.</title>';
    svg += `<rect x="${p.x - cw / 2}" y="${cy}" width="${cw}" height="48" rx="6" fill="#fff" stroke="#D5DAE3"/>`;
    svg += `<text x="${p.x - cw / 2 + 8}" y="${cy + 15}" font-size="10" font-weight="700" fill="#1A1F36">${CHN(c.ch)} \u00b7 ${fmtT(c.t)}</text>`;
    wrap(c.txt, mx).forEach((l, k) => svg += `<text x="${p.x - cw / 2 + 8}" y="${cy + 29 + k * 11}" font-size="9.5" fill="${colored ? dark[c.band] : '#4B5563'}" font-weight="${colored ? 700 : 400}">${l}</text>`);
    if (c.note) svg += `<text x="${p.x + cw / 2 - 6}" y="${cy + 43}" font-size="8.5" text-anchor="end" fill="#9AA3B2">${c.note}</text>`;
    if (c.kind === 'fric') svg += `<circle cx="${p.x}" cy="${p.y}" r="11" fill="#fff" stroke="#8A94A3" stroke-width="2"/><text x="${p.x}" y="${p.y + 4}" font-size="13" font-weight="800" text-anchor="middle" fill="#6B7280">!</text>`;
    else if (c.kind === 'call' || c.kind === 'out') svg += `<circle cx="${p.x}" cy="${p.y}" r="${c.kind === 'out' ? 12 : 11}" fill="${COL[c.band]}" stroke="#fff" stroke-width="2"/>` + (c.kind === 'out' && c.band === 'P' ? `<text x="${p.x}" y="${p.y + 4}" font-size="12" font-weight="800" text-anchor="middle" fill="#fff">\u2713</text>` : '');
    else if (c.kind === 'sent') svg += `<circle cx="${p.x}" cy="${p.y}" r="10" fill="${COL[c.band]}" stroke="#fff" stroke-width="2"/>`;
    else if (c.kind === 'mid') svg += `<circle cx="${p.x}" cy="${p.y}" r="9" fill="#fff" stroke="#8A94A3" stroke-width="2" stroke-dasharray="3 2"/>`;
    else svg += `<circle cx="${p.x}" cy="${p.y}" r="9" fill="#8A94A3" stroke="#fff" stroke-width="2"/>`;
    if (c.kind === 'fric') svg += `<text x="${p.x - cw / 2 + 2}" y="${cy - 5}" font-size="9.5" font-weight="700" fill="#1a1ab5" text-decoration="underline">View related irritants ›</text></g>`;
  });
  svg += '</svg>';
  const heads = `<div class="stages" style="grid-template-columns:repeat(${n},1fr)">${cols.map((c, i) => `<div>${i + 1}. ${c.h}</div>`).join('')}</div>`;
  return heads + svg;
}

function sbar(D, N, P) { return `<div class="sbar"><span style="width:${D}%;background:var(--D)">${D}%</span><span style="width:${N}%;background:var(--N)">${N}%</span><span style="width:${P}%;background:var(--P)">${P}%</span></div>`; }

/* one circle per step: CWS / App always grey (no sentiment); Email, Chat, Agent, Survey show their own sentiment;
   Call shows after-call sentiment as the fill and before-call sentiment as the ring */
function stepDots(o) {
  const cd = `<span class="cdot" style="border-color:${COL[o.b]};background:${COL[o.a]}" title="Call: before ${BAND[o.b]}, after ${BAND[o.a]}"></span>`;
  if (isGroup(o)) return `<span class="dots">${cd}</span>`;
  const steps = o.p.slice(0, -1).map(ch => hasSent(ch)
    ? `<span class="dot ${o.ms[ch]}" title="${ch}: ${BAND[o.ms[ch]]}"></span>`
    : `<span class="dot G" title="${ch}: no sentiment data"></span>`);
  return `<span class="dots">${steps.concat([cd]).join('<i class="arr">\u203A</i>')}</span>`;
}

function renderExplorer() {
  const t = ALL[state.topic], paths = pathsFor(state.topic), o = paths[state.path];
  const isE = state.dch === 'Email', chl = state.dch.toLowerCase();
  const Db = t.D + 14, Pb = t.P - 7, Nb = 100 - Db - Pb;
  const ed = emailDist(t);
  const dist = isE ? ed : { before: { D: Db, N: Nb, P: Pb }, after: { D: t.D, N: t.N, P: t.P } };
  const netA = dist.after.P - dist.after.D, netB = dist.before.P - dist.before.D;
  const nJ = isE ? paths.filter(p => p.p.includes('Email')).reduce((a, p) => a + p.n, 0) : t.s;
  const pname = p => p.p.join(' \u2192 ');
  const list = paths.map((p, i) => `<button class="ji ${i === state.path ? 'sel' : ''}" data-path="${i}"><span style="min-width:0"><b>${pname(p)}</b><span class="c">${fmt(p.n)} journeys${p.q ? QP(p.q) : ''}</span></span>${stepDots(p)}</button>`).join('');
  const sel = paths.map((p, i) => `<option value="${i}" ${i === state.path ? 'selected' : ''}>${pname(p)}</option>`).join('');
  const tsel = ALL.map((x, i) => `<option value="${i}" ${i === state.topic ? 'selected' : ''}>${x.k}</option>`).join('');
  const dsel = ['Call', 'Email'].map(c => `<option ${c === state.dch ? 'selected' : ''}>${c}</option>`).join('');
  let mapBody;
  if (o.many) mapBody = `<div class="empty"><b>4+ switches</b><br>Journeys with more than 3 transitions before the first Call are grouped here. Full sequences are stored; individual paths are not displayed.</div>`;
  else if (o.other) mapBody = `<div class="empty">Other paths are grouped together.<br>Select a named path group to see its journey map.</div>`;
  else mapBody = renderMap(t, o) + `<div class="legend"><span>\u25CF Observed (survey / tNPS)</span><span>\u25CB Inferred (AI-derived)</span><span>T+ = median elapsed time from journey start</span><span>Each point = most common band across the journeys</span></div>`;
  const mt = (id, lbl, val, sub, extra) => `<div class="xc"><div class="lbl">${H(id, lbl)}${extra || ''}</div><div class="num">${val}</div><div class="dlt">${sub}</div></div>`;
  const bottom = isGroup(o) ? '' : `<div class="xbot"><div class="mt">
     ${mt('dtdur', 'Median journey duration', fmtDur(o.dur), `<span style="color:#6B7280">${o.durChg >= 0 ? '\u25B2' : '\u25BC'} ${Math.abs(o.durChg)}% vs. prior period</span>`)}
     ${mt('dtint', 'Total interactions', o.inter, 'in the stitched journey (typical)')}
     ${mt('dtsw', 'Switches', o.sw, 'channel transitions')}
     ${mt('dtrep', 'Repeat-contact rate', o.rep + '%', 'journeys with 2+ Calls')}
     ${mt('dtrtd', 'Return-to-digital rate', o.rtd + '%', 'back to CWS after calling')}
     ${mt('dtfer', 'Friction-event rate', o.fer + '%', 'journeys with a CWS friction event', QP('Q1'))}
    </div>
    <div class="xc"><div class="lbl">${H('dtsent', 'Sentiment on the call')}${QP('Q2')}</div><div style="display:flex;align-items:center;gap:8px;margin:12px 0 8px"><span class="dot ${o.b}"></span><b>${BAND[o.b]}</b><span style="color:#6B7280">\u2192</span><span class="dot ${o.a}"></span><b>${BAND[o.a]}</b></div>
      <div class="dlt"><span class="up">\u25B2 ${o.imp}% improved</span> \u00b7 <span class="dn">\u25BC ${o.wor}% worsened</span> \u00b7 ${100 - o.imp - o.wor}% unchanged / not scored</div></div>
    <div class="xc"><div class="lbl">${H('dtverb', 'Customer verbatim (illustrative)')}</div><p class="verb" style="margin:10px 0 4px">\u201C${t.quote}\u201D</p><div class="dlt">\u2014 Customer verbatim, authorised roles only</div></div></div>`;
  return `<div class="crumbs"><button class="btn" id="backBtn">\u2190 Back to Channel Switching</button><span>Channel Switching \u203A Top Topics Associated with Channel Switching \u203A <b>Journey Explorer: ${t.k}</b></span><span style="flex:1"></span>${P('secX')}<label>Topic&nbsp;<select id="topicSel">${tsel}</select></label></div>
  <div class="xtop">
   <div class="xc"><div class="xhead"><div class="ic"><i></i></div><div><h2>${t.k}</h2><p>Explore how customers switch channels for ${t.k} journeys, and how they feel across different paths.</p></div></div></div>
   <div class="xc"><div class="lbl">${H('dthdr', 'Switching Journeys')}</div><div class="num">${fmt(t.s)}</div><div class="dlt"><span class="dn">\u25B2 16%</span> vs. prior period</div></div>
   <div class="xc"><div class="lbl">Share of All Switches</div><div class="num">${pc(t.s, S_EP)}%</div><div class="dlt"><span class="dn">\u25B2 4pp</span> vs. prior period</div></div>
   <div class="xc"><div class="lbl">Net Sentiment (after ${chl})</div><div class="num" style="color:${netA < 0 ? 'var(--red)' : 'var(--green)'}">${netA > 0 ? '+' : '\u2212'}${Math.abs(netA)}</div><div class="dlt"><span class="${netA - netB >= 0 ? 'up' : 'dn'}">${netA - netB >= 0 ? '\u25B2' : '\u25BC'} ${Math.abs(netA - netB)}pp</span> vs. before ${chl}</div></div>
   <div class="xc"><div class="lbl">${H('dtdist', 'Sentiment Distribution (excl. CWS)')}${QP('Q2')}<span style="flex:1"></span><select id="distSel" class="dist-sel" aria-label="Channel for sentiment distribution">${dsel}</select></div>
     <div class="sbl"><span>Before ${chl}</span></div>${sbar(dist.before.D, dist.before.N, dist.before.P)}<div class="sbl"><span>After ${chl}</span></div>${sbar(dist.after.D, dist.after.N, dist.after.P)}
     <div class="sbl"><span><span style="color:var(--D)">\u25CF</span> Detractor <span style="color:var(--N)">\u25CF</span> Neutral <span style="color:var(--P)">\u25CF</span> Promoter</span><span>${fmt(nJ)} journeys with ${state.dch}</span></div></div>
  </div>
  <div class="xmain">
   <div class="card jl"><h3>${H('dtlist', 'Journeys for ' + t.k)}</h3><div class="hint"><span>Select a path group to view details</span><span>Sentiment by step</span></div>${list}
     <button type="button" class="linkbtn u" data-d="dtlist">How are journeys grouped?</button>
     <div class="lgd"><span class="dot G"></span> CWS / App: no sentiment, always grey<br><span class="dot N"></span> Email, Chat, Agent, Survey: own sentiment<br><span class="cdot" style="border-color:#D64545;background:#2FA34A;width:14px;height:14px;border-width:3px"></span> Call: ring = before call, fill = after call</div></div>
   <div class="card map"><div class="map-h"><h3>${H('dtmap', 'Journey Map \u2013 ' + pname(o))}${QP('Q7')}</h3><span class="chipr" data-tip="The map shows the most common pattern across the journeys in this path group, not one customer.">Representative view</span><span class="chipg">${fmt(o.n)} journeys (${pc(o.n, t.s)}% of ${t.k} switchers)</span><span style="flex:1"></span><label class="meta">View another path&nbsp;<select id="pathSel">${sel}</select></label>${isGroup(o) ? '' : '<span class="meta">' + H('dtfric', 'Friction point') + QP('Q1') + '</span><button type="button" class="btn fribtn" data-fric="1">View related irritants</button>'}</div>${mapBody}
     <div class="repnote">Not one customer: the map shows the most common sequence for this path group. Individual journeys are reachable only by drilling to interactions, for authorised roles.</div>
     ${coStrip(['Q1', 'Q2', 'Q7'], 'Open for Monday: journey map')}</div>
  </div>${bottom}
  <p class="note">Illustrative mock-up. Sentiment is measured on the call (start vs. end) and on email; CWS and App provide no sentiment and are held at Neutral. Journey counts reconcile to Tile 3 (${t.k}: ${fmt(t.s)} switching episodes).</p>`;
}

/* ===== DRAWER ===== */
const STAT = { red: ['red', 'Business to confirm'], kpi: ['kpi', 'Metric definition'], amber: ['amber', 'ADO / AI to confirm'], ok: ['ok', 'Defined'] };
function openDef(id) {
  const d = DEFS[id]; if (!d) return;
  const [cls, lbl] = STAT[d.s];
  const li = arr => (arr || []).map(c => `<li>${c}</li>`).join('');
  let h = `<div class="dr-h"><button class="dr-x" id="dx" aria-label="Close">\u00d7</button><h3>${d.t}</h3><span class="stat ${cls}">${lbl}</span><div class="ids">${(d.ids || []).map(x => `<span>${x}</span>`).join('')}</div><div class="note">${d.where}</div></div><div class="dr-b">`;
  if (d.s === 'red') {
    h += `<div class="ask red"><h4>Business team to confirm</h4><p>Are these the metrics you want to track?</p><div class="why">One confirmation for this whole section. Open any metric to see its definition and formula.</div></div><ul class="klist">` +
      d.kpis.map(k => `<li><button class="linkbtn" data-d="${k}">${DEFS[k].t}</button><span class="mut">${DEFS[k].why}</span></li>`).join('') + `</ul>`;
  } else {
    if (d.s === 'amber' && !d.techBottom) h += `<div class="ask amber"><h4>ADO / AI to confirm</h4><p>${d.ask}</p><ul>${li(d.tech)}</ul></div>`;
    if (d.co) h += `<div class="cmt"><h4>Open for Monday 26 Oct</h4><ul>${d.co.map(q => `<li><button class="linkbtn" data-co="${q}">${q}</button> \u00b7 ${coById(q).short}</li>`).join('')}</ul></div>`;
    if (d.comment) h += `<div class="cmt"><h4>Comment</h4><p>${d.comment}</p></div>`;
    const row = (k, v, mono) => v ? `<dt>${k}</dt><dd>${mono ? `<div class="mono">${v}</div>` : v}</dd>` : '';
    h += '<dl style="margin:0">' + row('Definition', d.def) + row('Formula', d.f, true) + '</dl>';
    if (d.calc) h += `<div class="note" style="margin-top:4px">${d.calc}</div>`;
    if (d.ex) h += `<div class="ex">${d.ex}</div>`;
    h += '<dl style="margin:0">' + row('Numerator', d.num) + row('Denominator', d.den) + row('Counting unit', d.unit) + row('Exclusions', d.excl) + row('Source / dependencies', d.src) + row('Owner', d.own) + row('Register status', d.reg) + row('Notes', d.note) + '</dl>';
    if ((d.s === 'kpi' || d.techBottom) && d.tech && d.tech.length) h += `<div class="ask amber" style="margin-top:16px"><h4>Technical points for ADO / AI</h4>${d.techBottom ? `<p>${d.ask}</p>` : ''}<ul>${li(d.tech)}</ul></div>`;
  }
  h += `<div class="note" style="margin-top:14px">Source: Channel Switching - Asia - Business Requirement Document_v0.1.xlsx. Formulas marked "proposed" are not yet in the register.</div></div>`;
  $('#csdrawer').innerHTML = h; root.classList.add('dopen'); $('#dx').onclick = closeDrawer;
}
function areaOf(w) { const m = /^(Tile \d)/.exec(w); if (m) return m[1]; if (/^Journey Explorer/.test(w)) return 'Journey Explorer (drill-through)'; return 'Global / all tiles'; }
function openItems() {
  const reds = Object.values(DEFS).filter(d => d.s === 'red'), ambers = Object.values(DEFS).filter(d => d.s === 'amber');
  const order = ['Global / all tiles', 'Tile 2', 'Tile 3', 'Tile 4', 'Tile 5', 'Journey Explorer (drill-through)'];
  const item = (d, cls, sub) => `<button class="oi ${cls}" data-d="${d.id}"><b>${d.t}</b><span>${sub}</span></button>`;
  const grp = (arr, cls, f) => order.map(a => { const xs = arr.filter(d => areaOf(d.where) === a); return xs.length ? `<div class="grp">${a} (${xs.length})</div>` + xs.map(d => item(d, cls, f(d))).join('') : ''; }).join('');
  $('#csdrawer').innerHTML = `<div class="dr-h"><button class="dr-x" id="dx">\u00d7</button><h3>Open items</h3><span class="stat red">${reds.length} sections: business confirms the metrics</span> <span class="stat amber">${ambers.length} technical points for ADO / AI</span><div class="note">Click an item to see it.</div></div><div class="dr-b"><h4 style="margin:4px 0 2px;color:#C8423B;font-size:13px">BUSINESS: ARE THESE THE METRICS YOU WANT TO TRACK?</h4>${reds.map(d => item(d, '', d.kpis.map(k => DEFS[k].t).join(' \u00b7 '))).join('')}<h4 style="margin:22px 0 2px;color:#9A6408;font-size:13px">TECHNICAL POINTS FOR ADO / AI</h4>${grp(ambers, 'amber', d => d.ask)}</div>`;
  root.classList.add('dopen'); $('#dx').onclick = closeDrawer;
}

/* ===== MONDAY CALLOUTS ===== */
function openCallout(id) {
  const c = coById(id); if (!c) return;
  const li = a => a.map(x => `<li>${x}</li>`).join('');
  const ownerChip = c.owner === 'Product (KC)' ? 'Product direction (KC)' : c.owner + ' to confirm';
  let h = `<div class="dr-h"><button class="dr-x" id="dx" aria-label="Close">\u00d7</button><h3>${c.id} \u00b7 ${c.short}</h3><div class="cohd"><span class="stat blue">${ownerChip}</span><span class="stat blue">For Monday 26 Oct</span></div><div class="note">${c.area}</div></div><div class="dr-b">`;
  curCo = id;
  const r = getResp(id);
  const respBy = c.owner === 'Product (KC)' ? 'Kenneth' : c.owner;
  h += `<dl style="margin:0"><dt>Question from SG (Felicia, 23 Oct)</dt></dl><div class="quote">${c.q}</div>`;
  h += `<div class="resp"><h4>Response from ${respBy === 'Kenneth' ? 'product (your decision)' : c.owner}</h4>
   <div class="resp-row"><label>Status<select id="rStatus">${Object.keys(STATUS).map(k => `<option value="${k}" ${k === r.status ? 'selected' : ''}>${STATUS[k]}</option>`).join('')}</select></label>
   <label>Responded by<input type="text" id="rBy" value="${esc(r.by)}" placeholder="Name"></label></div>
   <textarea id="rText" rows="5" placeholder="Type the response given on the call, for example the answer, the owner and any date.">${escH(r.text)}</textarea>
   <div class="resp-foot"><span id="rSaved">${r.ts ? 'Saved ' + fmtTs(r.ts) : (storeOK ? 'Saves automatically as you type' : '')}</span><button type="button" class="linkbtn" id="rClear">Clear response</button></div>
   ${storeOK ? '' : '<div class="note" style="color:#9A6408">This browser is blocking storage, so responses are kept for this session only. Use "Copy questions and responses" before closing.</div>'}</div>`;
  h += `<dl style="margin:0"><dt>Why it matters</dt><dd>${c.why}</dd></dl>`;
  h += `<dl style="margin:0"><dt>What the register and decisions say</dt></dl><ul style="margin:4px 0 12px;padding-left:18px">${li(c.ctx)}</ul>`;
  h += `<div class="ask amber"><h4>${c.propT}</h4><ul>${li(c.prop)}</ul></div>`;
  h += `<div class="cmt"><h4>What we need back on Monday</h4><ul>${li(c.need)}</ul></div>`;
  h += `<dl style="margin:0"><dt>Related definitions</dt></dl><div style="margin-top:4px">${c.links.map(l => `<button class="linkbtn" data-d="${l}">${DEFS[l].t}</button>`).join(' \u00b7 ')}</div></div>`;
  $('#csdrawer').innerHTML = h; root.classList.add('dopen'); $('#dx').onclick = closeDrawer;
}
const CO_GROUPS = [['AI team', 'AI team to confirm \u00b7 journey map'], ['ADO', 'ADO to confirm \u00b7 Tile 5'], ['Product (KC)', 'Product direction \u00b7 journey map']];
function coText() {
  let s = 'Channel Switching dashboard: questions and responses for Monday 26 Oct (SG feedback, 23 Oct)\n';
  CO_GROUPS.forEach(([o, title]) => {
    s += '\n' + title + '\n';
    CALLOUTS.filter(c => c.owner === o).forEach(c => {
      const r = getResp(c.id);
      s += `${c.id}. ${c.q}\n   Proposed: ${c.sum}\n   Status: ${STATUS[r.status]}\n`;
      if (r.text || r.by) s += `   Response${r.by ? ' (' + r.by + ')' : ''}${r.ts ? ', ' + fmtTs(r.ts) : ''}: ${r.text.replace(/\n/g, '\n   ')}\n`;
    });
  });
  return s;
}
function downloadText(txt, name) {
  try { const u = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); const el = document.createElement('a'); el.href = u; el.download = name; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); } catch (e) { copyText(txt); }
}
function copyText(txt) {
  const fb = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(fb); else fb(); } catch (e) { fb(); }
}
function openCallouts() {
  const item = c => { const r = getResp(c.id); const pv = r.text ? escH(r.text.length > 140 ? r.text.slice(0, 140) + '\u2026' : r.text) : ''; return `<button class="oi blue" data-co="${c.id}"><b>${c.id} \u00b7 ${c.short} ${rsChip(c.id)}</b><span>${c.sum}</span>${pv ? `<span class="rp">${r.by ? escH(r.by) + ': ' : ''}${pv}</span>` : ''}</button>`; };
  $('#csdrawer').innerHTML = `<div class="dr-h"><button class="dr-x" id="dx">\u00d7</button><h3>Callouts for Monday 26 Oct</h3><span class="stat blue">${CALLOUTS.length} questions</span> <span class="stat ok">${answeredN()} responded</span><div class="note">From the SG team\u2019s feedback (Felicia, 23 Oct). Click a question for context, our proposed starting point and a box to record the response.</div><div class="cohd"><button type="button" class="btn copybtn" id="copyCo">Copy questions and responses</button><button type="button" class="btn copybtn" id="dlCo">Download as .txt</button></div></div><div class="dr-b">${CO_GROUPS.map(([o, title]) => `<div class="grp">${title}</div>` + CALLOUTS.filter(c => c.owner === o).map(item).join('')).join('')}</div>`;
  root.classList.add('dopen'); $('#dx').onclick = closeDrawer; curCo = null;
}
function closeDrawer() { const was = curCo; root.classList.remove('dopen'); curCo = null; if (was) { refreshCoChip(); rerenderKeepScroll(); } }

/* ===== WIRING ===== */
function render() {
  $('#csmain').innerHTML = state.view === 'dash' ? renderDash() : renderExplorer();
  $('#redCount').textContent = Object.values(DEFS).filter(d => d.s === 'red').length;
  $('#coCount').textContent = CALLOUTS.length; refreshCoChip();
  window.scrollTo(0, 0);
}
function rerenderKeepScroll() { const y = window.scrollY; $('#csmain').innerHTML = state.view === 'dash' ? renderDash() : renderExplorer(); window.scrollTo(0, y); }
function rerenderTile3() { const y = window.scrollY; $('#tile3').outerHTML = renderTile3(); window.scrollTo(0, y); }
root.addEventListener('click', e => {
  const fr = e.target.closest('[data-fric]'); if (fr) { openFriction(); return; }
  const fi = e.target.closest('[data-fi]'); if (fi) { frictionGo(fi.dataset.fi, fi.dataset.id); return; }
  const qc = e.target.closest('[data-co]'); if (qc) { openCallout(qc.dataset.co); return; }
  const di = e.target.closest('[data-d]'); if (di) { openDef(di.dataset.d); return; }
  if (e.target.closest('#csov')) { closeDrawer(); return; }
  if (e.target.closest('#copyCo')) { copyText(coText()); const b = $('#copyCo'); b.textContent = 'Copied \u2713'; setTimeout(() => { const x = $('#copyCo'); if (x) x.textContent = 'Copy questions and responses'; }, 2000); return; }
  if (e.target.closest('#dlCo')) { downloadText(coText(), 'Channel_Switching_Monday_callouts.txt'); return; }
  if (e.target.closest('#rClear')) { delete RESP[curCo]; saveResp(); openCallout(curCo); refreshCoChip(); rerenderKeepScroll(); return; }
  if (e.target.closest('#openCo')) { openCallouts(); return; }
  const sn = e.target.closest('[data-sent]'); if (sn) { state.sent = sn.dataset.sent; rerenderTile3(); return; }
  const ex = e.target.closest('[data-expand]'); if (ex) { state.all = !state.all; rerenderTile3(); return; }
  const tr = e.target.closest('tr[data-topic]'); if (tr) { state.view = 'exp'; state.topic = +tr.dataset.topic; state.path = 0; render(); return; }
  const ji = e.target.closest('.ji'); if (ji) { state.path = +ji.dataset.path; rerenderKeepScroll(); return; }
  if (e.target.closest('#backBtn')) { state.view = 'dash'; render(); return; }
  if (e.target.closest('#openItems')) { openItems(); return; }
  const sw = e.target.closest('#flagSw'); if (sw) { sw.classList.toggle('on'); root.classList.toggle('flags'); return; }
});
root.addEventListener('change', e => {
  if (e.target.id === 'chSel') { state.ch = e.target.value; const y = window.scrollY; $('#tile4').outerHTML = renderTile4(); window.scrollTo(0, y); }
  if (e.target.id === 'topicSel') { state.topic = +e.target.value; state.path = 0; rerenderKeepScroll(); }
  if (e.target.id === 'pathSel') { state.path = +e.target.value; rerenderKeepScroll(); }
  if (e.target.id === 'distSel') { state.dch = e.target.value; rerenderKeepScroll(); }
  if (e.target.id === 'rStatus' && curCo) { const r = getResp(curCo); r.status = e.target.value; r.ts = new Date().toISOString(); RESP[curCo] = r; saveResp(); const s = $('#rSaved'); if (s) s.textContent = 'Saved ' + fmtTs(r.ts); refreshCoChip(); rerenderKeepScroll(); }
  if ((e.target.id === 'rText' || e.target.id === 'rBy') && curCo) { refreshCoChip(); rerenderKeepScroll(); }
});
root.addEventListener('input', e => {
  if ((e.target.id === 'rText' || e.target.id === 'rBy') && curCo) {
    const r = getResp(curCo);
    r.text = $('#rText').value; r.by = $('#rBy').value; r.ts = new Date().toISOString();
    if (r.status === 'open' && r.text.trim()) { r.status = 'answered'; $('#rStatus').value = 'answered'; }
    RESP[curCo] = r; saveResp();
    const s = $('#rSaved'); if (s) s.textContent = (storeOK ? 'Saved ' : 'Not saved to browser \u00b7 ') + fmtTs(r.ts);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.offsetParent !== null) closeDrawer(); });
/* tooltip */
const tip = root.querySelector('#cstip');
root.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); if (t) { tip.textContent = t.dataset.tip; tip.style.display = 'block'; } });
root.addEventListener('mousemove', e => { if (tip.style.display === 'block') { tip.style.left = Math.min(e.clientX + 14, innerWidth - 320) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; } });
root.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) tip.style.display = 'none'; });

/* ===== FRICTION POINT -> IRRITANTS (Action IQ irritant page, then the Customer Feedback page) ===== */
/* Working assumption: each Channel Switching topic maps to one Level 2 topic of the Deep Dive. Kenneth and Benita to confirm the mapping. */
const CS_L2 = { 'Authentication': 2, 'Claims Status': 1, 'Payment Processing': 4, 'Policy Servicing': 5, 'Beneficiary Update': 8, 'Premium Notice': 4, 'Address Change': 8, 'Policy Loan': 5, 'Surrender Value': 5, 'Tax Certificate': 5, 'Fund Switching': 8 };
function frictionCtx() { const t = ALL[state.topic], o = pathsFor(state.topic)[state.path]; return { t, o, l2: CS_L2[t.k], step: t.steps[2] }; }
function openFriction() {
  const c = frictionCtx(), DD = window.VOICE_DATA, AI = window.VOICE_AI;
  const l2name = DD ? DD.T[c.l2] : '', parts = l2name.split(' \u2192 ');
  const irr = AI ? AI.irritants(c.l2) : [];
  let h = `<div class="dr-h"><button class="dr-x" id="dx" aria-label="Close">\u00d7</button><h3>Friction point: ${escH(c.step)}</h3><div class="cohd"><span class="stat blue">${escH(c.t.k)}</span><span class="stat kpi">${escH(c.o.p.join(' \u2192 '))}</span></div><div class="note">Journey Explorer \u00b7 CWS step before the customer switched</div></div><div class="dr-b">`;
  h += `<div class="ask amber"><h4>Related Level 2 topic</h4><p>${escH(parts[0] || '')} \u203a ${escH(parts[1] || '')}</p><div class="why">Irritants are the lowest unit under a Level 2 topic, which is a dot on the Deep Dive quadrant map. The ${irr.length} irritants below are where customers describe this friction and where owners and actions sit.</div></div>`;
  h += `<div class="grp">Irritants (Level 3) under ${escH(parts[1] || '')}</div>`;
  h += irr.map((r, i) => `<div class="irc${i === 0 ? ' top1' : ''}"><div class="irc-h"><b>${escH(r.name)}</b><span class="stat ${r.cat === 'Critical' ? 'red' : (r.cat === 'High' ? 'amber' : 'kpi')}">${r.cat}</span></div><div class="irc-m">Irritant IQ score ${r.score.toFixed(1)} \u00b7 ${fmt(r.vol)} records \u00b7 Owner ${escH(r.owner)} \u00b7 ${r.open} open${r.done ? ', ' + r.done + ' done' : ''}${r.open + r.done ? '' : ' (no actions yet)'}</div><div class="irc-a"><button type="button" class="linkbtn" data-fi="irr" data-id="${r.id}">Open irritant \u203a</button><button type="button" class="linkbtn" data-fi="fb" data-id="${r.id}">See feedback \u203a</button></div></div>`).join('');
  h += `<div class="cohd" style="margin-top:12px"><button type="button" class="btn" data-fi="topic" data-id="${c.l2}">View all irritants for ${escH(parts[1] || '')}</button><button type="button" class="btn" data-fi="all" data-id="0">View all irritants</button></div>`;
  h += `<div class="cmt" style="margin-top:14px"><h4>To confirm</h4><p>Mapping Channel Switching topics to Deep Dive Level 2 topics is a working assumption. Kenneth and Benita to agree how topics and irritants line up across Channel Switching, Deep Dive and Action IQ.</p></div></div>`;
  $('#csdrawer').innerHTML = h; root.classList.add('dopen'); $('#dx').onclick = closeDrawer;
}
function frictionGo(kind, id) {
  closeDrawer();
  const AI = window.VOICE_AI, DDI = window.VOICE_DD, S = window.VOICE_SHELL; if (!S) return;
  if (kind === 'irr') { if (AI) AI.open({ irritant: id, from: 'cj' }); S.go('ai'); }
  else if (kind === 'fb') { const p = id.split('-').map(Number); if (DDI) DDI.fb(p[0], -1, undefined, 'cj', p[1]); S.go('dd'); }
  else if (kind === 'topic') { if (AI) AI.open({ topic: +id, from: 'cj' }); S.go('ai'); }
  else { if (AI) AI.open({ from: 'cj' }); S.go('ai'); }
}
root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.fricg')) { e.preventDefault(); openFriction(); } });
window.VOICE_CJ = { reset() { state.view = 'dash'; state.all = false; closeDrawer(); render(); } };
root.classList.add('flags');
render();


})();
