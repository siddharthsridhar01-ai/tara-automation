import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import Anthropic from "@anthropic-ai/sdk";
import * as fs from "fs";
import * as path from "path";

// ============================================================
// SETUP: Put your API key here or use .env.local
// ============================================================

const API_KEY = process.env.ANTHROPIC_API_KEY || "sk-ant-YOUR-KEY-HERE";
const client = new Anthropic({ apiKey: API_KEY });

// ============================================================
// OUTPUT: Where to save generated walkthroughs
// ============================================================
const OUTPUT_DIR = path.join(process.cwd(), "generated-walkthroughs");

// ============================================================
// REFERENCE CODE: Path to folder containing reference examples
// Create a folder called "reference-code" and paste the code
// from each walkthrough type into files named:
//   assumption.jsx
//   main-conclusion.jsx
//   drawing-conclusion.jsx
//   reasoning-error.jsx
//   matching-arguments.jsx
//   applying-principles.jsx
//   weaken.jsx
//   strengthen.jsx
// ============================================================
const REF_DIR = path.join(process.cwd(), "reference-code");

function loadRef(filename: string): string {
  const fp = path.join(REF_DIR, filename);
  if (fs.existsSync(fp)) return fs.readFileSync(fp, "utf-8");
  console.warn(`  Warning: reference file ${filename} not found, skipping`);
  return "";
}

// ============================================================
// SYSTEM PROMPT (handover doc rules — no code examples here,
// those get added per-question from the reference files)
// ============================================================
const SYSTEM_PROMPT = `You are building an interactive walkthrough component for AceAdmissions, a UK admissions test prep website. Each walkthrough guides a student step-by-step through a TARA/TSA Critical Thinking question.

CRITICAL INSTRUCTIONS:
- Respond with ONLY a single React component code block. No explanation text.
- Use "export default function App()" syntax.
- Only import { useState, useEffect } from "react" at the top.
- Use inline styles only. No Tailwind, no CSS modules.
- No required props. Fully self-contained.
- NEVER use unicode escape sequences like \\u2190, \\u2192, \\u00b7, \\u2713, \\u2717 in the code. Always use the actual characters directly: ←, →, ·, ✓, ✗. Unicode escapes will not render correctly in the preview environment.

=== COLOUR SCHEME (use this exact object) ===
const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  inter: "#a29bfe", interBg: "rgba(162,155,254,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  flaw: "#fd79a8", flawBg: "rgba(253,121,168,0.10)",
  x: "#fd79a8", xBg: "rgba(253,121,168,0.12)",
  y: "#a29bfe", yBg: "rgba(162,155,254,0.12)",
  weaken: "#fd79a8", weakenBg: "rgba(253,121,168,0.10)",
  strengthen: "#55efc4", strengthenBg: "rgba(85,239,196,0.10)",
  neutral: "#636e72", neutralBg: "rgba(99,110,114,0.10)",
  prin: "#a29bfe", prinBg: "rgba(162,155,254,0.10)",
  tooFar: "#fd79a8", tooFarBg: "rgba(253,121,168,0.10)",
  offTopic: "#e17055", offTopicBg: "rgba(225,112,85,0.10)",
  ctx: "#c09875", ctxBg: "rgba(192,152,117,0.10)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
};

=== FONTS ===
- Body: 'Gill Sans', 'Trebuchet MS', Calibri, sans-serif
- Headings: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif (italic)

=== WRITING STYLE ===
- No emojis (except in parent speech bubbles for interactive proofs)
- No em dashes. Use periods, commas, colons instead.
- No bold "AI-sounding" formatting. Keep it natural.
- Dark mode only.

=== STRUCTURAL RULES (EVERY WALKTHROUGH) ===

HEADER: TARA gradient badge | "Critical Thinking" | · | [Question Type in type colour]
"Interactive Walkthrough" in Palatino italic 24px. "[Paper name] · Question [number]"

STEP NAV: Numbered buttons. Active = solid purple, completed = faded purple, future = dark.

STEP 0 (Read) ALWAYS has:
1. Passage card with "PASSAGE" label
2. Vocab tooltips (yellow dashed underline, 4-5 per passage, fewer for short passages like Matching Arguments). Be lenient: define any word a student might understand vaguely but couldn't confidently explain. Simple dictionary-style definitions only.
3. Info card + question in italic dark box
4. Coloured callout explaining this question type

Vocab component pattern:
function Vocab({ term, children }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline" }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{ borderBottom: "2px dashed #ffeaa7", cursor: "help", color: "#ffeaa7" }}>{children || term}</span>
      {show && (<span style={{ position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", background: "#2d3047", border: "1px solid #ffeaa7", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#ffeaa7", width: 260, zIndex: 100, lineHeight: 1.5, boxShadow: "0 8px 32px rgba(0,0,0,0.4)", pointerEvents: "none" }}><span style={{ fontWeight: 700, display: "block", marginBottom: 4 }}>Definition</span>{vocabDefs[term]}</span>)}
    </span>
  );
}

PASSAGE RULES: Always repeated before options step. Question always repeated before options. Colour legend below highlighted passages, building progressively.

OPTIONS STEP: "Click each option" in bold yellow. Only ONE expanded at a time. Staggered fade-up (100ms). Correct = green, wrong = red. Unexpanded = purple badge.

NAV BUTTONS: Previous/Next. Previous disabled step 0, Next disabled last step. Next = gradient purple when active.

FEEDBACK: "Try again" stays until next click. Correct locks interaction.

QUESTION TYPE COLOURS (used in header label and Step 0 callout box):
- Main Conclusion: C.concl (green #55efc4)
- Drawing a Conclusion: C.prem (blue #74b9ff)
- Assumption: C.assum (yellow #fdcb6e)
- Reasoning Error: C.flaw (pink #fd79a8)
- Matching Arguments: C.accentLight (light purple #a29bfe)
- Applying Principles: #9b8ec9 (soft purple)
- Weaken: C.fail (red #ff7675)
- Strengthen: #00b894 (teal)
Callout text format: "<strong>[Type] questions</strong> ask you to / give you..." (NOT "Key difference from other question types").

=== QUESTION TYPE MECHANICS ===

TYPE: IDENTIFYING AN ASSUMPTION
Steps: Read → Conclusion (click-to-find) → Evidence (drag-drop) → Options
- Click-to-find: hover grey underline, wrong = red stays, correct = green locks. Hint must NOT give away the answer.
- Drag: wrong = specific feedback, correct = passage highlights + "ARGUMENT IN A NUTSHELL" yellow box (blue evidence → green conclusion + hint at gap).
- Options: correct gets toggle "assumption holds" vs "relaxed" with MiniChain (IMPLIES/DOES NOT IMPLY) + concrete breaking scenario. Wrong options get side-by-side cards with coloured bold: blue (C.prem, fontWeight 700) for argument focus, red (C.fail, fontWeight 700) for option focus.

TYPE: IDENTIFYING THE MAIN CONCLUSION
Variant A (simple): Read → Conclusion (click) → Evidence (drag, optional) → Options
Variant B (complex with ICs): Read → Structure (classify phrases as Reason/MC/IC) → Options
- Background context sentences use C.ctx (caramel brown), NOT C.offTopic or C.prem. Label as "Background Context" or "Background" in legend.
- Variant B: progressive highlighting, signal word hints, flowchart R → IC → MC after all classified.
- Use "classify each phrase" not "each sentence."

TYPE: DRAWING A CONCLUSION
Steps: Read → Identify → Summary → Direction → Options (5 steps)
- Callout: "no conclusion, just facts."
- Step 1 (Identify): show each sentence from the passage with a multiple-choice question (3 options) asking what key fact it establishes. One correct, two wrong with specific feedback. Progress bar showing X/N identified. Correct answer reveals FACT badge + short label. Data structure: sentenceFacts array with sentence, prompt, options, factLabel, factQuote.
- Step 2 (Summary): all facts summarised equally in "THE FACTS IN A NUTSHELL" box. Hover = highlights in passage. Pattern callout at bottom.
- Step 3 (Direction): 4 options (not the real ones). Tests direction understanding first.
- Tags: "GOES TOO FAR" (pink), "NOT SUPPORTED" (orange), "FOLLOWS FROM THE FACTS" (green).
- Key: correct is ALWAYS the most cautious inference.

TYPE: DETECTING REASONING ERRORS
Steps: Read → Argument (click conclusion) → The Flaw → Options
- Chain: Evidence → LOGICAL LEAP (pink dashed) → Conclusion.
- For "confusing sequence with cause": single question.
- For "generalising trend to absolute": progressive language-comparison (statistical vs absolute badges).
- KEY SKILL box names flaw type. Options get flaw type badges.

TYPE: MATCHING ARGUMENTS
Steps: Read → Structure → Options
- Callout: "ignore topic, focus on pattern."
- 3 progressive questions building X/Y chain. "THE PATTERN" box (don't critique validity).
- Necessary conditions: Y → X arrow, badge "Y implies X". Use " or " with spaces for disjunctive check.
- Options: each renders own visual chain for comparison.

TYPE: APPLYING PRINCIPLES
Steps: Read → Principle → Practice → Options
- Passage structure varies. Label phrases by their ACTUAL role:
  * "background" = background information setting up the situation (caramel brown, C.ctx). Label as "Context" in legend. NOT "evidence."
  * "principle" = the general "if... then..." rule (purple, C.prin).
  * "conclusion" = a specific recommendation based on the principle (green, C.concl). Some passages have this, some don't.
- If the passage has a conclusion: two-phase click (conclusion then principle). Guided questions build IF/THEN card.
- If the passage has NO separate conclusion (just background + principle): single-phase click (find the principle only). Guided questions build IF/THEN card.
- Background highlighting only appears AFTER the principle is found (to avoid giving away the answer by elimination).
- Colour legend: ■ Context (brown) | ■ Principle (purple) | ■ Conclusion (green, only if present)
- 3 practice scenarios ("applies" / "does not apply", mix of both).
- Options: side-by-side principle match with condition/response badges.

TYPE: WEAKEN/STRENGTHEN
Steps: Read → Argument → Direction → Options
- Click conclusion + drag evidence. Chain with HIDDEN ASSUMPTION (weaken) or THE GAP (strengthen).
- 2 guided direction questions. "Attack here" / "Bridge here" labels.
- Badges: WEAKENS/STRENGTHENS/NO EFFECT. Impact visual per option.
- Flag trickiest distractor explicitly.

=== LESSONS LEARNED (NON-NEGOTIABLE) ===
1. VERIFIED CORRECT ANSWER is always right. Build around it.
2. 4-5 vocab tooltips per passage (fewer for short passages). Be lenient: define any word a student might understand vaguely but couldn't confidently explain. Simple dictionary-style definitions only.
3. "Classify each phrase" not "each sentence."
4. Passage always before options step.
5. "ARGUMENT IN A NUTSHELL" after correct evidence drag.
6. "Try again" stays until next click.
7. Drawing a Conclusion: all facts equal.
8. Matching Arguments: don't critique validity.
9. Option visuals mirror structure-building style.
10. Green = correct, Red = wrong ALWAYS.
11. Hints must NOT give away the answer.
12. Necessary conditions: Y → X. Badge "Y implies X". Contrapositive: not X → not Y.
13. Coloured bold (blue/red with fontWeight 700) for key distinctions. Plain bold too subtle.
14. Practice scenarios: mix applies/doesn't apply.
15. Weaken/Strengthen: flag trickiest distractor.
16. Match Step 2 approach to specific flaw type.
17. " or " with spaces for disjunctive string check.

Respond with ONLY the React code inside a single code block. No other text.`;

// ============================================================
// ALL 23 TSA 2022 QUESTIONS
// ============================================================
interface Question {
  id: string;
  type: string;
  refFiles: string[];
  answer: string;
  passage: string;
  question: string;
  options: string[];
}

const questions: Question[] = [
  // === MAIN CONCLUSION ===
  {
    id: "tsa-q1-main-conclusion",
    type: "Main Conclusion",
    refFiles: ["main-conclusion.jsx"],
    answer: "A",
    passage: `Throughout history, gold has been revered and used for expensive jewellery and ornamentation. But in the future, it will be prized for its practical uses rather than for its aesthetic appeal. It wasn't until early in the last century that gold's electrical conductivity properties were discovered. Solid state electronic devices use very low voltages and currents, which are easily interrupted by corrosion at the contact points. Gold is such an efficient conductor that it can carry these tiny currents and remain free of corrosion, making the devices highly reliable. A small amount of gold is used in almost every modern electronic device, and it is predicted that within ten years, more gold will be used in the production of electronics than in jewellery.`,
    question: "Which one of the following best expresses the main conclusion of the above argument?",
    options: [
      "A: In the future gold will be prized for its practical uses rather than for its aesthetic appeal.",
      "B: It wasn't until early in the last century that gold's electrical conductivity properties were discovered.",
      "C: Gold is such an efficient conductor that it can carry tiny electrical currents and remain free of corrosion.",
      "D: A small amount of gold is used in almost every modern electronic device.",
      "E: Within ten years, more gold will be used in the production of electronics than in jewellery.",
    ],
  },
  {
    id: "tsa-q15-main-conclusion",
    type: "Main Conclusion",
    refFiles: ["main-conclusion.jsx"],
    answer: "C",
    passage: `There is no denying the unwanted consequences of car emissions, burning of fossil fuels, chemical effluent, and other pollutants. Their negative effects include the increasing incidence of respiratory, skin, and heart conditions. But 'environments' consist of more than just the elements of air, earth, and water. Whilst it is quite right to headline the damage we are doing to our lungs and other bodily organs, it must not be thought that this is the only way in which we are polluting our world. The effects of artificial light and constant noise are also detrimental to mental and physical wellbeing. Many people, to their cost, rarely see the stars in the night sky, or experience the quiet of the natural environment in which our species evolved.`,
    question: "Which one of the following best expresses the main conclusion of the above argument?",
    options: [
      "A: The word 'environment' does not apply only to the elements of air, earth, and water.",
      "B: It is right to give prominent coverage to the damage human activity is doing to our bodies.",
      "C: It is wrong to think that pollution of the air, earth and water is the only form of environmental damage.",
      "D: The effects of artificial light and noise are physically and mentally harmful.",
      "E: Many people are deprived of the sight of the stars or the experience of natural silence.",
    ],
  },
  {
    id: "tsa-q29-main-conclusion",
    type: "Main Conclusion",
    refFiles: ["main-conclusion.jsx"],
    answer: "B",
    passage: `'Progressive' teaching methods – used in schools for the last 40 or 50 years – put an emphasis on collaborative ways of learning. It is time to reconsider the idea that this constitutes best practice in the classroom. Collaborative learning appeals to those with extrovert personalities, but much less so to introverts. Extroverts are people with an outgoing or gregarious personality, who enjoy group projects and plenty of stimulation, whereas introverts prefer to work on their own and in a quiet place. Modern classroom environments embrace extroverted behaviour, through fast-paced lessons and social learning activities. These can foster an appealing classroom environment, of course, but over-emphasising them can undermine the learning of students who are inward-thinking and easily drained by constant interactions with others.`,
    question: "Which one of the following best expresses the main conclusion of the above argument?",
    options: [
      "A: Progressive teaching methods put an emphasis on collaborative learning.",
      "B: The idea that collaborative learning is best classroom practice needs to be reconsidered.",
      "C: Collaborative learning appeals to extroverts, but much less so to those with introvert personalities.",
      "D: Extroverts and introverts learn best in very different ways.",
      "E: Over-emphasising fast-paced lessons and social learning undermines the learning of introverts.",
    ],
  },
  {
    id: "tsa-q39-main-conclusion",
    type: "Main Conclusion",
    refFiles: ["main-conclusion.jsx"],
    answer: "C",
    passage: `If someone tries to rescue someone from a burning roof, slips, drops them, and they die, we don't class them as a murderer. This is because we believe that judgements should be based on the intention behind an action, not the outcome. Whether or not we like to admit it, however, our moral judgements are sometimes shaped by mere luck. Imagine someone gets into a car while drunk and drives home. We all agree that's bad. Now imagine another person who does the same, but this person kills a pedestrian. We naturally think that this action is worse. But surely the only difference is that the first driver got lucky, while the second driver was unlucky. The second driver did not intend to kill a pedestrian any more than the first did.`,
    question: "Which one of the following best expresses the main conclusion of the above argument?",
    options: [
      "A: If someone accidentally kills someone while trying to rescue them we don't consider them a murderer.",
      "B: We believe that judgements about the morality of an action should be based on the intention behind it.",
      "C: Despite what we may like to think, our moral judgements can be influenced by luck.",
      "D: The only difference between the two drivers is that the first driver got lucky.",
      "E: The second driver did not intend to kill someone any more than the first did.",
    ],
  },
  {
    id: "tsa-q47-main-conclusion",
    type: "Main Conclusion",
    refFiles: ["main-conclusion.jsx"],
    answer: "B",
    passage: `One vision dominating much of urban planning worldwide is that of the 'smart city', whereby urban areas are pre-planned and designed to be managed via digital technology with efficiency prioritised as the top objective. But planners cannot foresee how cities will need to develop depending on cultural trends, changes in economic sectors, and other factors. We lose something important if we over-plan and over-manage our cities. The concept of the city as a pre-engineered machine works against critically important quality-of-life considerations. Once basic services, like transport, are in place, urban dwellers value community cohesion, opportunities for self-expression, and other quality-of-life features as much as or even more than efficiency. Such elements require openness, freedom of choice, and the opposite of central control in order to blossom.`,
    question: "Which one of the following best expresses the main conclusion of the above argument?",
    options: [
      "A: Planners cannot foresee how cities will need to develop in response to various factors.",
      "B: We lose something important if we over-plan and over-manage our cities.",
      "C: The concept of the city as a pre-engineered machine works against important quality-of-life considerations.",
      "D: Urban dwellers value community cohesion and other quality-of-life features as much as or even more than efficiency.",
      "E: Community cohesion and other quality-of-life features require openness, freedom of choice, and the opposite of central control in order to blossom.",
    ],
  },

  // === ASSUMPTION ===
  {
    id: "tsa-q3-assumption",
    type: "Assumption",
    refFiles: ["assumption.jsx"],
    answer: "E",
    passage: `Whether known as the high street, main street, or market square, central shopping districts in many towns throughout the world are in danger of disappearing. The decline in some downtown shopping areas began decades ago because of various social and economic trends, including an increase in the number of women working outside of the home and the development of large supermarkets and retail parks further out on the outskirts of towns. While change is inevitably difficult, communities should not be fearful about the loss of their traditional shopping areas. Shopping is increasingly conducted via the internet. Compared to traditional ways of shopping, the online model offers savings in terms of time and other resources while also providing greater consumer choice.`,
    question: "Which one of the following is an underlying assumption of the above argument?",
    options: [
      "A: Women in many countries do less shopping than in previous decades.",
      "B: The decline in central shopping districts is happening more quickly in places with wealthier populations.",
      "C: It is difficult for governments to try to stop the decline of central shopping areas.",
      "D: The growth in online shopping will not threaten the profitability of large supermarkets on the outskirts of towns.",
      "E: Traditional shopping areas serve no important purpose that cannot be satisfied by alternative shopping methods.",
    ],
  },
  {
    id: "tsa-q22-assumption",
    type: "Assumption",
    refFiles: ["assumption.jsx"],
    answer: "D",
    passage: `In a recent UK news broadcast, a white reporter appeared to mistake a Labour Member of Parliament (MP), who is Black, for another MP who is also Black. This shows the dangers of a lack of diversity in workplaces. It is not the first time that such a mistake has occurred: a week earlier the same television channel had mistakenly shown footage of LeBron James in their coverage of the death of his fellow basketball star Kobe Bryant. A recent report showed that only 14.8% of that television channel's workforce were from a minority ethnic or racial background. Media organisations in the UK should take this as a wake-up call, and take steps to ensure that the diversity of their workforce mirrors that of the wider population.`,
    question: "Which one of the following is an underlying assumption of the argument above?",
    options: [
      "A: A reporter of the same racial background as the MPs would not have made this type of mistake.",
      "B: Mistakes like the ones identified in the passage are common in the media.",
      "C: Media organisations have a moral duty to ensure they have a diverse workforce.",
      "D: Having a more diverse workforce enables mistakes like these to be avoided.",
      "E: Similar types of errors do not take place in any other workplace.",
    ],
  },
  {
    id: "tsa-q33-assumption",
    type: "Assumption",
    refFiles: ["assumption.jsx"],
    answer: "C",
    passage: `The UK has one of the world's highest levels of regional inequality, according to a recent report. Of the 30 nations studied, only 2 had higher levels of inequality. The main disparity is between those living in the poorer north and the wealthier south of the country. To address this, the government has been working on a large infrastructure project, HS2, which will improve transport links between cities in the north and south. However, the report warns that this project will only benefit the large cities, as journey times to areas outside those cities will continue to be affected by poor local transport infrastructure. The project will do nothing to benefit those living in smaller towns and villages in the north of the country, and so should be suspended immediately.`,
    question: "Which one of the following is an underlying assumption of the above argument?",
    options: [
      "A: There is no need for larger cities in the north of England to have quicker links to the south.",
      "B: Improving transport links is the method by which regional inequality has to be addressed.",
      "C: The benefits to large cities are not sufficient to justify the project.",
      "D: The level of regional inequality in the country is a problem that needs to be solved.",
      "E: People generally do not enjoy a lengthy commute to work.",
    ],
  },
  {
    id: "tsa-q41-assumption",
    type: "Assumption",
    refFiles: ["assumption.jsx"],
    answer: "C",
    passage: `In recent years, televised debates between political candidates have taken on increasing significance in the elections held in various countries. Meant to encourage public participation in elections and help voters evaluate the candidates seeking their support, these events are not much more than noisy distractions. Rather than revealing more about positions and policies on important political issues, the debates put the spotlight squarely on candidates' social skills. Accordingly, media coverage of the debates tends to focus on how well candidates engage with one another, those asking the questions, and any audience members in attendance. But showcasing the ability – or inability – of candidates to demonstrate a desirable balance between being assertive and cooperative does little to help voters understand the leadership potential of those taking part.`,
    question: "Which one of the following is an underlying assumption of the above argument?",
    options: [
      "A: There is no shortage of accessible means by which voters can gain relevant information about candidates.",
      "B: Media companies have a financial interest in promoting televised debates.",
      "C: Social skills are not a good indicator of leadership potential.",
      "D: The televised debates encourage voters to rely on gender and other stereotypes when evaluating candidates.",
      "E: Some high-quality candidates are discouraged from entering elections because of the emphasis on televised debates.",
    ],
  },

  // === REASONING ERROR ===
  {
    id: "tsa-q27-reasoning-error",
    type: "Reasoning Error",
    refFiles: ["reasoning-error.jsx"],
    answer: "B",
    passage: `Trains in the UK are operated by private companies approved by the government and awarded a franchise for which they must meet certain standards, for example on punctuality. SuperRail, which operates the trains in one part of the country, has a poor record to date and has been warned that if it again exceeds the annual limits set by the government for late departures or arrivals, it will receive a heavy fine and will lose its franchise. At the end of the third quarter, however, SuperRail's performance was within the defined limits. So if the operator can maintain their performance in the final quarter, they will keep the franchise for another year.`,
    question: "Which one of the following best illustrates the flaw in the above argument?",
    options: [
      "A: It draws a conclusion about what will happen from something that may or may not happen.",
      "B: It assumes that there are no other reasons why a rail franchise might be lost.",
      "C: It predicts what will happen in the future on the basis of what has happened to date.",
      "D: It denies the possibility that the company may exceed the limits and still keep the franchise.",
      "E: It concludes that the franchise will be kept but not that the fine will be avoided.",
    ],
  },
  {
    id: "tsa-q40-reasoning-error",
    type: "Reasoning Error",
    refFiles: ["reasoning-error.jsx"],
    answer: "D",
    passage: `Should we be worried about Artificial Intelligence (AI)? On the one hand, there are big names that have expressed major concern. Elon Musk, Bill Gates and Stephen Hawking have all argued that AI poses the single biggest threat to mankind's existence. At the same time there are people such as Mark Zuckerberg (Facebook CEO) and leading AI researcher Andrew Ng, who reject this view as scaremongering, and insist that the risks behind AI can be eliminated by following a few simple rules. Clearly they cannot both be right, meaning that the truth must lie somewhere in the middle: AI cannot be without risks, but nor can it be the apocalyptic threat some say it is.`,
    question: "Which one of the following best illustrates the flaw in the above argument?",
    options: [
      "A: Just because people are household names, it does not mean they have the relevant expertise, or that their views are worth taking seriously.",
      "B: It relies on the views of people who are likely to be biased in relation to AI.",
      "C: It fails to consider whether the development of AI is indeed a genuine possibility.",
      "D: The fact that both sides in the dispute can't be right doesn't mean that neither of them is.",
      "E: It does not state what the rules around AI should actually be.",
    ],
  },

  // === MATCHING ARGUMENTS ===
  {
    id: "tsa-q5-matching-args",
    type: "Matching Arguments",
    refFiles: ["matching-arguments.jsx"],
    answer: "E",
    passage: `You only win an election if you gain a majority of votes. You must have gained a majority of votes because you were named the winner in the election.`,
    question: "Which one of the following most closely parallels the reasoning used in the above argument?",
    options: [
      "A: You are only promoted to be head teacher if you have taught for many years. You have taught for many years, so you are sure to be promoted to be head teacher.",
      "B: You can only go to the concert if you buy tickets or win them in the competition. You must have bought your tickets as someone else won the competition.",
      "C: You only get a high-paying job if you study hard in school. You are certain to get a high-paying job because you studied hard in school.",
      "D: You can only apply for a loan from the bank or the credit union. You missed the bank's deadline for submitting forms, so you will have to apply to the credit union.",
      "E: You are only eligible for the scholarship if you can prove financial need. You have been declared eligible for the scholarship so you must have proved financial need.",
    ],
  },
  {
    id: "tsa-q21-matching-args",
    type: "Matching Arguments",
    refFiles: ["matching-arguments.jsx"],
    answer: "D",
    passage: `Some people have such good natural stamina that they can run a marathon with no training. John was able to run a marathon on Saturday. It is possible he did no training in preparation.`,
    question: "Which one of the following most closely parallels the reasoning used in the above argument?",
    options: [
      "A: Some experts believe that putting bath salts in the bath increases the likelihood of someone getting eczema. Charlie has eczema. It is likely he puts bath salts in his bath.",
      "B: Most superheroes have super powers which help them fight villains. Batman doesn't have any super powers. Therefore he is not a superhero.",
      "C: Frogs do not survive in ponds with duck weed. Mustafa has a pond in his garden with frogs living in it. It is possible that Mustafa's pond has frogs and no duck weed.",
      "D: It is possible to get lung cancer without ever being a smoker. Jill has got lung cancer. Therefore, she may not be a smoker.",
      "E: Some trees can be killed by hammering iron nails into them. Oswald's tree died. Therefore, he must have hammered an iron nail into it.",
    ],
  },
  {
    id: "tsa-q28-matching-args",
    type: "Matching Arguments",
    refFiles: ["matching-arguments.jsx"],
    answer: "A",
    passage: `If you arrive late for work, you will definitely get fired. You lost your last job so you must have arrived late for work.`,
    question: "Which one of the following most closely parallels the reasoning used in the above argument?",
    options: [
      "A: If you turn up the volume, the music gets louder. The music is very loud now which means that you turned up the volume.",
      "B: If a company wants to be successful, it needs to insist on the punctuality of its employees. This company does not take the punctuality of its employees seriously, so it will not be successful.",
      "C: Disciplinary action is initiated against all workers who do not wear a helmet on the building site. No disciplinary action has been initiated against Mike, so he must have always worn a helmet on the site.",
      "D: You need a membership card to use the services of the gym. You do not have a membership card, so you cannot use the gym.",
      "E: In order to anger a hippo, it is enough to drive close to it with a boat. They are driving close to this one, thus it will become angry.",
    ],
  },
  {
    id: "tsa-q45-matching-args",
    type: "Matching Arguments",
    refFiles: ["matching-arguments.jsx"],
    answer: "B",
    passage: `If he was telling the truth about the incident, then we would not expect him to look so nervous talking to the police. The fact that he looks so nervous suggests he is probably lying.`,
    question: "Which one of the following most closely parallels the reasoning used in the above argument?",
    options: [
      "A: If everyone who found themselves in the same position as Zach behaved the same way that he did, then we would be in an absolutely terrible situation. Fortunately for us, not everyone does behave in that way.",
      "B: The volume of waste they generate shows that most coffee companies do not care about the environmental impact of their businesses. If they did, they wouldn't serve coffee in disposable cups.",
      "C: If Bella really wanted to come to the party, then she would have told Anne. Unfortunately, since we are unable to contact Anne, we can't know if Bella really wanted to come.",
      "D: If Einstein's theory of relativity is correct, then we would expect light rays from distant stars to bend as they pass our own star. The fact that we are able to observe this suggests Einstein's theory is correct.",
      "E: No one who saw the game on Saturday would have thought it was between two sides at the very bottom of the league. If you'd seen the game, you would have agreed that the standard of football was impressively high.",
    ],
  },

  // === DRAWING A CONCLUSION ===
  {
    id: "tsa-q11-drawing-conclusion",
    type: "Drawing a Conclusion",
    refFiles: ["drawing-conclusion.jsx"],
    answer: "A",
    passage: `People are attracted to cities because of the job opportunities that they bring. At the same time, house prices tend to push people away from urban centres. The draw of healthy living and green environments similarly pulls people towards less urban environments, further from city centres. The limiting factor in suburban spread – the expansion of cities beyond their existing boundaries – is often travel time, by either public or private means. One of the appeals of driverless cars is that they are set to cut delays by up to 40 per cent because they switch lanes more efficiently, drive closer to the vehicle in front, and travel at a constant speed without repeatedly braking and accelerating, which is the main cause of congestion.`,
    question: "Which one of the following can be drawn as a conclusion from the above passage?",
    options: [
      "A: We can expect some cities to expand beyond their current limits as a result of driverless cars.",
      "B: There will no longer be any limits to suburban spread with the introduction of driverless cars.",
      "C: The attractions of living in city centres will disappear once people have access to a driverless car.",
      "D: The introduction of driverless cars could mean that there are no longer any green spaces for people to enjoy.",
      "E: There will be more people living in suburban environments than city centres after the introduction of driverless cars.",
    ],
  },
  {
    id: "tsa-q35-drawing-conclusion",
    type: "Drawing a Conclusion",
    refFiles: ["drawing-conclusion.jsx"],
    answer: "D",
    passage: `It is no surprise to hear that we are more likely to help someone we like than someone we don't. But another factor that influences our behaviour towards others is a sense of reciprocity – the sense that you ought to do something good for someone if they have done something good for you. Psychologists have measured the effect of how much someone (Person 1) likes another person (Person 2) on the extent to which Person 1 will help Person 2 out. While there is a clear correlation here, it fades away in situations where Person 2 had previously done Person 1 a favour. In these cases, Person 1 consistently helps Person 2 out equally, regardless of how much they like them.`,
    question: "Which one of the following can be drawn as a conclusion from the above passage?",
    options: [
      "A: It is always a good idea to help other people out if you possibly can.",
      "B: How much a person likes another person is less of a motivating factor in human behaviour than psychologists had supposed.",
      "C: Reciprocity is the most important motivation behind human behaviour.",
      "D: People who help others out are more likely to end up better rewarded than people who don't.",
      "E: A person who does not receive help from someone will feel no obligation to offer help in return.",
    ],
  },

  // === APPLYING PRINCIPLES ===
  {
    id: "tsa-q9-applying-principles",
    type: "Applying Principles",
    refFiles: ["applying-principles.jsx"],
    answer: "C",
    passage: `Bicycle owners have a duty to have their bicycles maintained properly. This is to ensure the safety both of the rider and of other road users. If an injury is caused to another person as a result of a failure to maintain a bicycle properly, then the injured person should be entitled to compensation from the owner of the bicycle.`,
    question: "Which one of the following best illustrates the principle used in the above argument?",
    options: [
      "A: Skiers injured whilst skiing off the official ski run should be entitled to compensation from the manufacturer of the skis.",
      "B: A passenger on a train who is injured tripping over luggage not put in the luggage rack should be entitled to compensation from the train company.",
      "C: A child injured while playing on a broken swing in a park should be entitled to compensation from the park owner.",
      "D: A householder scalded when pouring water from a kettle should be entitled to compensation from the manufacturer of the kettle.",
      "E: People who eat too many biscuits and damage their health should be entitled to compensation from the shops which sold the biscuits.",
    ],
  },
  {
    id: "tsa-q17-applying-principles",
    type: "Applying Principles",
    refFiles: ["applying-principles.jsx"],
    answer: "D",
    passage: `People complain about the fact that newspapers are often full of recycled articles about celebrity gossip, but they forget that real news costs money – investigative reporters need to go out into the world and unearth new information. The trouble is, those who complain are also unprepared to pay to read newspapers, expecting to get information for free online. But what can people expect if they want to be able to read the news for free? As they say, you get what you pay for. If you want something for free, then don't complain about the quality. This is as true of the news as of anything else.`,
    question: "Which one of the following best illustrates the principle used in the above argument?",
    options: [
      "A: A person who is offered a free printer as a bonus when buying a new computer cannot complain if the computer is expensive.",
      "B: A person who gives as gifts items obtained for free cannot complain if friends and family criticise them for being selfish.",
      "C: A person who finds a winning lottery ticket cannot complain if the owner of the ticket tries to claim the winnings.",
      "D: A person who obtains free legal advice online cannot complain if the advice ends up being unhelpful.",
      "E: A person who buys an illegally copied film cannot complain if the picture is not as clear as they would like it to be.",
    ],
  },
  {
    id: "tsa-q34-applying-principles",
    type: "Applying Principles",
    refFiles: ["applying-principles.jsx"],
    answer: "D",
    passage: `A right is not an excuse. The fact that you have a right to do something cannot count as justification for doing it. I may have a right to walk along behind someone in the street, mimicking their walk. Does that mean I ought to go around doing this? In fact, when deciding how to act, it isn't really rights we should be turning to in order to guide our decisions, but morals. You should not be asking: do I have a right to do this? Instead you should be asking: is it right that I should do this?`,
    question: "Which one of the following best illustrates the principle used in the above argument?",
    options: [
      "A: A person who fails to carry out a friend's dying wishes because they feel there is something morally wrong in the request has nevertheless failed to fulfil their moral duty.",
      "B: A person who drives dangerously without considering the dangers and ends up hurting someone else is morally blameworthy even if they had no intention to do so.",
      "C: A person who rejoices when a colleague goes through a hard time at work is still behaving badly, even if that person had previously caused them harm.",
      "D: A person who upsets someone else by criticising their appearance cannot simply defend their action on grounds of freedom of speech.",
      "E: A person who listens to their heart rather than their head when faced with a personal dilemma will not make the right decision.",
    ],
  },

  // === WEAKEN ===
  {
    id: "tsa-q10-weaken",
    type: "Weaken",
    refFiles: ["weaken.jsx"],
    answer: "D",
    passage: `Despite ranking top of gender equality lists, Sweden is like practically every other country in terms of having an unequal division of labour for unpaid housework. Perpetuating stereotypes about who should be responsible for cleaning tasks, women still perform more domestic chores than their male partners. To address this enduring sexism about 'women's work', Sweden has recently implemented a tax policy through which the government pays half of the bill when households employ a cleaner. This policy has been a success: couples that hired a cleaner because of the subsidy report fewer arguments over housework, and the female partners have been able to devote a significant number of additional hours per month to their own paid employment.`,
    question: "Which one of the following, if true, most weakens the above argument?",
    options: [
      "A: Swedish women do fewer hours of housework a week on average than women in many other countries.",
      "B: Many women enjoy doing housework.",
      "C: Sweden has a long-standing policy of paid paternity leave for fathers of newborn children.",
      "D: Most of the cleaners hired because of the subsidy are women.",
      "E: The Swedish educational system has a long tradition of emphasising gender-neutral teaching methods.",
    ],
  },
  {
    id: "tsa-q23-weaken",
    type: "Weaken",
    refFiles: ["weaken.jsx"],
    answer: "E",
    passage: `Recent figures issued by the UK Department of Education have revealed that the proportion of students with special educational needs and disabilities (SEND) who have reached the expected level of educational achievement by the time they leave secondary school is lower than that of the population as a whole. The Government cannot evade responsibility for this disappointing statistic. By not providing the funds required by schools who have students with these needs, the Government has failed to ensure the right of such students to equality of opportunity.`,
    question: "Which one of the following, if true, most weakens the above argument?",
    options: [
      "A: Some students with SEND have problems with reading and writing but have good ability to understand and reason.",
      "B: Some students with SEND require a quiet environment to help them to concentrate on what they are doing.",
      "C: Some students with SEND require content and tasks from lessons to be explained to them in simpler language.",
      "D: Some students with SEND have physical problems which require the provision of a wheelchair or other aids.",
      "E: Some students with SEND have conditions which limit their ability to understand and to reason.",
    ],
  },
  {
    id: "tsa-q49-weaken",
    type: "Weaken",
    refFiles: ["weaken.jsx"],
    answer: "B",
    passage: `The government has recently announced that the method by which the British Broadcasting Corporation (BBC) is funded will be changed, leading to speculation that public funding for the organisation could soon be withdrawn. One of the complaints is that BBC TV and radio presenters "make their profile at public expense", but then earn income on top of their salaries by charging to speak at events to which they are invited purely due to their association with the BBC. However, figures show that, over the last five years, Members of Parliament (MPs) received £8.4m on top of their salaries through similar activities. Until MPs can behave in a way that is consistent with their criticisms of others, this policy to change the funding of the BBC should be scrapped.`,
    question: "Which one of the following, if true, most weakens the above argument?",
    options: [
      "A: BBC presenters make up a small proportion of all people invited to speak at events.",
      "B: Many MPs were established public figures before they entered Parliament.",
      "C: Many MPs have second or third jobs outside Parliament.",
      "D: Invitations to BBC presenters to speak at public events do not continue once the presenter has left the BBC.",
      "E: The BBC issues clear guidelines to its employees about the types of events that they are allowed to speak at.",
    ],
  },
];

// ============================================================
// GENERATE ONE WALKTHROUGH
// ============================================================
async function generateOne(q: Question, index: number, total: number): Promise<void> {
  console.log(`\n[${ index + 1}/${total}] Generating: ${q.id} (${q.type}, answer: ${q.answer})`);

  // Load reference code for this question type
  const refs = q.refFiles
    .map((f) => loadRef(f))
    .filter((r) => r.length > 0);

  const refBlock = refs.length > 0
    ? `\n\n=== REFERENCE CODE (match this style exactly) ===\n${refs.join("\n\n---\n\n")}\n=== END REFERENCE CODE ===`
    : "";

  const userPrompt = `Build an interactive walkthrough for this question.

QUESTION TYPE: ${q.type}
SOURCE: TSA 2022
VERIFIED CORRECT ANSWER: ${q.answer}

PASSAGE:
${q.passage}

QUESTION: ${q.question}

OPTIONS:
${q.options.join("\n")}
${refBlock}

Build the complete React component following every rule in the system prompt. Match the reference code style exactly. Output ONLY the code in a single code block.`;

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    // Strip code fences — handle all variants
    let code = text.trim();
    code = code.replace(/^```[\w]*\s*\n?/, "");
    code = code.replace(/\n?```\s*$/, "");
    code = code.trim();

    const outPath = path.join(OUTPUT_DIR, `${q.id}.jsx`);
    fs.writeFileSync(outPath, code, "utf-8");
    console.log(`  Saved: ${outPath} (${code.length} chars)`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  ERROR on ${q.id}: ${msg}`);

    // Save error log
    const errPath = path.join(OUTPUT_DIR, `${q.id}.error.txt`);
    fs.writeFileSync(errPath, msg, "utf-8");
  }
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("=== TARA Walkthrough Batch Generator ===");
  console.log(`Questions to generate: ${questions.length}`);
  console.log(`Output directory: ${OUTPUT_DIR}`);
  console.log(`Reference code directory: ${REF_DIR}`);

  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // Check reference directory
  if (!fs.existsSync(REF_DIR)) {
    console.warn("\nWARNING: reference-code/ folder not found.");
    console.warn("Create it and add reference files for best quality.");
    console.warn("Continuing without reference code...\n");
  }

  // Generate ALL questions
  for (let i = 0; i < questions.length; i++) {
    await generateOne(questions[i], i, questions.length);

    // Small delay between calls to avoid rate limiting
    if (i < questions.length - 1) {
      console.log("  Waiting 5s before next...");
      await new Promise((r) => setTimeout(r, 5000));
    }
  }

  console.log("\n=== COMPLETE ===");
  console.log(`Generated ${questions.length} walkthroughs in ${OUTPUT_DIR}`);
}

main().catch(console.error);