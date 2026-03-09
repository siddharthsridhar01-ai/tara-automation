import { useState, useEffect } from "react";

const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
  tooFar: "#fd79a8", tooFarBg: "rgba(253,121,168,0.10)",
  offTopic: "#e17055", offTopicBg: "rgba(225,112,85,0.10)",
};

const stepsMeta = [
  { id: 0, label: "Read", title: "Read the Passage" },
  { id: 1, label: "Identify", title: "Identify the Key Facts" },
  { id: 2, label: "Summary", title: "The Facts Together" },
  { id: 3, label: "Direction", title: "What Do the Facts Suggest?" },
  { id: 4, label: "Options", title: "Evaluate Each Option" },
];

const vocabDefs = {
  "Haute-France": "A mountainous region in the south-eastern French Alps.",
  "protected status": "Legal protection given to a species, making it illegal to hunt or harm them.",
  compensation: "Money paid to someone to make up for loss, damage, or inconvenience.",
  livestock: "Farm animals regarded as an asset, such as cattle, sheep, or pigs.",
  distinguish: "To recognise or identify the difference between two things.",
};

// Each sentence from the passage, with a multiple-choice question asking what it tells us.
// The student must identify the key fact from each sentence before seeing the summary.
const sentenceFacts = [
  {
    id: "f1",
    sentence: "Since the late 1990s wolves have been seen in the Haute-France region of the Alps. This places them once again in conflict with the shepherds who farm this region.",
    prompt: "What does this tell us?",
    options: [
      { id: "a", text: "Wolves have returned to an area where they conflict with farmers", correct: true, fb: "" },
      { id: "b", text: "Wolves are dangerous predators that should be controlled", correct: false, fb: "The passage simply states wolves have returned and there is conflict. It doesn't make a judgement about whether wolves should be controlled." },
      { id: "c", text: "Shepherds are at risk of being attacked by wolves", correct: false, fb: "The conflict is about sheep, not about danger to the shepherds themselves. Read the sentence again carefully." },
    ],
    factLabel: "Wolves have returned to the French Alps, creating conflict with shepherds",
    factQuote: "Since the late 1990s wolves have been seen in the Haute-France region of the Alps. This places them once again in conflict with the shepherds who farm this region.",
  },
  {
    id: "f2",
    sentence: "Due to the protected status of the European wolf, French farmers are awarded a compensation payment for the loss of any of their sheep to a wolf.",
    prompt: "What system does this describe?",
    options: [
      { id: "a", text: "Wolves are being relocated away from farming areas", correct: false, fb: "The passage says nothing about relocating wolves. It describes a payment system." },
      { id: "b", text: "Farmers receive compensation when wolves kill their sheep", correct: true, fb: "" },
      { id: "c", text: "Farmers are fined for harming protected wolves", correct: false, fb: "The passage describes payments going TO farmers, not fines imposed on them." },
    ],
    factLabel: "Farmers get compensated for sheep lost to wolves",
    factQuote: "Due to the protected status of the European wolf, French farmers are awarded a compensation payment for the loss of any of their sheep to a wolf.",
  },
  {
    id: "f3",
    sentence: "This payment amounts to considerably more than the livestock value of the animal.",
    prompt: "What is significant about the payment?",
    options: [
      { id: "a", text: "The payment is less than the sheep is worth", correct: false, fb: "The passage says the opposite: the payment is 'considerably more' than the sheep's value." },
      { id: "b", text: "The payment exactly matches the sheep's market value", correct: false, fb: "Not exact. The passage says it's 'considerably more' than the livestock value." },
      { id: "c", text: "Farmers receive more money than the sheep is actually worth", correct: true, fb: "" },
    ],
    factLabel: "Compensation exceeds the sheep's actual value",
    factQuote: "This payment amounts to considerably more than the livestock value of the animal.",
  },
  {
    id: "f4",
    sentence: "In addition to this, it is very difficult to distinguish between evidence of a wolf attack and dog attack.",
    prompt: "What problem does this highlight?",
    options: [
      { id: "a", text: "Wolf attacks are more violent than dog attacks", correct: false, fb: "The passage doesn't compare the severity. It says the evidence left behind looks almost the same." },
      { id: "b", text: "It's hard to tell whether a wolf or a dog attacked the sheep", correct: true, fb: "" },
      { id: "c", text: "Dogs never attack sheep", correct: false, fb: "The passage implies dogs do attack sheep. That's exactly why it's hard to tell the difference." },
    ],
    factLabel: "Wolf and dog attacks look almost identical",
    factQuote: "It is very difficult to distinguish between evidence of a wolf attack and dog attack.",
  },
  {
    id: "f5",
    sentence: "France has a population of 8 million dogs; 8,000 of these are estimated to be wild compared to only 200 wolves.",
    prompt: "What do these numbers tell us?",
    options: [
      { id: "a", text: "There are roughly equal numbers of wild dogs and wolves", correct: false, fb: "8,000 wild dogs vs 200 wolves is a 40:1 ratio. Not even close to equal." },
      { id: "b", text: "Wild dogs vastly outnumber wolves in France", correct: true, fb: "" },
      { id: "c", text: "Most dogs in France are wild and dangerous", correct: false, fb: "Only 8,000 out of 8 million dogs are wild. That's 0.1%. The key comparison is wild dogs (8,000) vs wolves (200)." },
    ],
    factLabel: "Wild dogs outnumber wolves 40 to 1",
    factQuote: "France has a population of 8 million dogs; 8,000 of these are estimated to be wild compared to only 200 wolves.",
  },
];

const keyFacts = sentenceFacts.map((sf, i) => ({
  id: sf.id,
  label: sf.factLabel,
  quote: sf.factQuote,
}));

const directionOptions = [
  { id: "d1", text: "Wolves are a serious and growing threat to farming communities", isCorrect: false, feedback: "The passage doesn't say wolves are a growing threat. The facts actually point towards doubt about wolf-attack claims, not confirmation of them." },
  { id: "d2", text: "Claims about wolf attacks on sheep may not be reliable", isCorrect: true, feedback: "Exactly. Farmers have a financial motive to blame wolves (overpayment), the evidence is ambiguous (attacks look identical), and statistically dogs are far more likely culprits (40:1 ratio). Together these facts cast doubt on wolf-attack claims." },
  { id: "d3", text: "The compensation scheme is too generous and should be reformed", isCorrect: false, feedback: "The passage tells us the payment exceeds the sheep's value, but it doesn't argue for reform. Drawing a conclusion means sticking to what the facts suggest, not making policy recommendations." },
  { id: "d4", text: "Wolves should no longer have protected status in France", isCorrect: false, feedback: "Nothing in the passage argues against the wolf's protected status. This is a policy opinion that goes far beyond what the facts support." },
];

const questionOptions = [
  { letter: "A", text: "The problem of wolves attacking sheep in the French Alps has been exaggerated.", verdict: "incorrect", tag: "GOES TOO FAR", tagColor: C.tooFar, tagBg: C.tooFarBg, explanation: "The passage gives us reason to be cautious about wolf-attack claims, but 'exaggerated' is a stronger claim than the evidence supports. We don't know how many attacks are real vs false. We only know there's reason for doubt." },
  { letter: "B", text: "Any claim that a sheep has been attacked by a wolf should be treated with caution.", verdict: "correct", tag: "FOLLOWS FROM THE FACTS", tagColor: C.concl, tagBg: C.conclBg, explanation: "This is the most careful conclusion. Farmers have motive (overpayment), the evidence is ambiguous (identical attack marks), and dogs vastly outnumber wolves. All of this means wolf-attack claims are unreliable, so caution is warranted. Crucially, it doesn't say the claims are false, just that they deserve scrutiny." },
  { letter: "C", text: "The protected status of the European wolf is unpopular in the French farming community.", verdict: "incorrect", tag: "NOT SUPPORTED", tagColor: C.offTopic, tagBg: C.offTopicBg, explanation: "The passage never mentions farmers' opinions about the wolf's protected status. We might guess they're unhappy, but the passage gives us no evidence to conclude this. Drawing a conclusion requires sticking strictly to what the passage tells us." },
  { letter: "D", text: "The wolf's reputation for killing sheep is undeserved.", verdict: "incorrect", tag: "GOES TOO FAR", tagColor: C.tooFar, tagBg: C.tooFarBg, explanation: "This goes well beyond the evidence. Wolves do kill sheep. The passage suggests some claims might be false, but saying their entire reputation is 'undeserved' would require evidence that wolves rarely or never kill sheep, which the passage doesn't provide." },
  { letter: "E", text: "The compensation scheme should be discontinued.", verdict: "incorrect", tag: "NOT SUPPORTED", tagColor: C.offTopic, tagBg: C.offTopicBg, explanation: "This is a policy recommendation the passage never makes. The passage presents facts about the system and its potential for misuse, but concluding it should be scrapped goes far beyond what the evidence supports." },
];

function Vocab({ term, children }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline" }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{ borderBottom: `2px dashed ${C.vocab}`, cursor: "help", color: C.vocab }}>{children || term}</span>
      {show && (<span style={{ position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", background: "#2d3047", border: `1px solid ${C.vocab}`, borderRadius: 8, padding: "10px 14px", fontSize: 13, color: C.vocab, width: 260, zIndex: 100, lineHeight: 1.5, boxShadow: "0 8px 32px rgba(0,0,0,0.4)", pointerEvents: "none" }}><span style={{ fontWeight: 700, display: "block", marginBottom: 4 }}>Definition</span>{vocabDefs[term]}</span>)}
    </span>
  );
}

function PassageRaw() {
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>Since the late 1990s wolves have been seen in the <Vocab term="Haute-France">Haute-France</Vocab> region of the Alps. This places them once again in conflict with the shepherds who farm this region. Due to the <Vocab term="protected status">protected status</Vocab> of the European wolf, French farmers are awarded a <Vocab term="compensation">compensation</Vocab> payment for the loss of any of their sheep to a wolf. This payment amounts to considerably more than the <Vocab term="livestock">livestock</Vocab> value of the animal. In addition to this, it is very difficult to <Vocab term="distinguish">distinguish</Vocab> between evidence of a wolf attack and dog attack. France has a population of 8 million dogs; 8,000 of these are estimated to be wild compared to only 200 wolves.</p>
    </div>
  );
}

function PassageWithHover({ hoveredFact }) {
  const sentences = [
    { id: "f1", text: "Since the late 1990s wolves have been seen in the Haute-France region of the Alps. This places them once again in conflict with the shepherds who farm this region." },
    { id: "f2", text: " Due to the protected status of the European wolf, French farmers are awarded a compensation payment for the loss of any of their sheep to a wolf." },
    { id: "f3", text: " This payment amounts to considerably more than the livestock value of the animal." },
    { id: "f4", text: " In addition to this, it is very difficult to distinguish between evidence of a wolf attack and dog attack." },
    { id: "f5", text: " France has a population of 8 million dogs; 8,000 of these are estimated to be wild compared to only 200 wolves." },
  ];
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>{sentences.map(s => {
        const hl = hoveredFact === s.id;
        return <span key={s.id} style={{ color: hl ? C.prem : "inherit", backgroundColor: hl ? C.premBg : "transparent", padding: hl ? "2px 4px" : 0, borderRadius: 3, borderBottom: hl ? `2px solid ${C.prem}` : "none", transition: "all 0.3s" }}>{s.text}</span>;
      })}</p>
    </div>
  );
}

// === STEP 1: IDENTIFY THE KEY FACTS (new active classification step) ===

function IdentifyFactsStep() {
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const completedCount = Object.values(feedback).filter(v => v === "correct").length;
  const allDone = completedCount === sentenceFacts.length;

  const handleAnswer = (factId, optId) => {
    if (feedback[factId] === "correct") return;
    const fact = sentenceFacts.find(f => f.id === factId);
    const opt = fact.options.find(o => o.id === optId);
    setAnswers(p => ({ ...p, [factId]: optId }));
    setFeedback(p => ({ ...p, [factId]: opt.correct ? "correct" : "wrong" }));
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prem, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 1</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            This passage has <strong style={{ color: C.white }}>no conclusion</strong>. It presents a series of facts. For each sentence below, identify what key fact it establishes.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
        {sentenceFacts.map((sf, idx) => {
          const fb = feedback[sf.id];
          const isCorrect = fb === "correct";
          const isWrong = fb === "wrong";
          return (
            <div key={sf.id} style={{ background: C.card, border: `1px solid ${isCorrect ? C.prem + "44" : C.border}`, borderRadius: 14, padding: "16px 20px", transition: "all 0.3s" }}>
              <div style={{ marginBottom: 10 }}>
                <span style={{ background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>SENTENCE {idx + 1}</span>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 14, color: isCorrect ? C.prem : C.text, lineHeight: 1.7, fontStyle: "italic", transition: "color 0.3s" }}>
                "{sf.sentence}"
              </p>
              <p style={{ margin: "0 0 8px", fontSize: 13, color: C.muted, fontWeight: 600 }}>{sf.prompt}</p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {sf.options.map(o => {
                  const sel = answers[sf.id] === o.id;
                  const thisCorrect = isCorrect && o.correct;
                  const thisWrong = sel && !o.correct && isWrong;
                  return (
                    <button key={o.id} onClick={() => handleAnswer(sf.id, o.id)} style={{
                      padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                      border: `1.5px solid ${thisCorrect ? C.prem : thisWrong ? C.fail : C.border}`,
                      background: thisCorrect ? C.premBg : thisWrong ? C.failBg : "transparent",
                      color: thisCorrect ? C.prem : thisWrong ? C.fail : C.muted,
                      cursor: isCorrect ? "default" : "pointer",
                      opacity: isCorrect && !thisCorrect ? 0.3 : 1,
                      transition: "all 0.3s",
                      fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
                    }}>{o.text}</button>
                  );
                })}
              </div>
              {isWrong && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.fail, lineHeight: 1.5 }}>
                    <strong>Try again.</strong> {sf.options.find(o => answers[sf.id] === o.id)?.fb}
                  </p>
                </div>
              )}
              {isCorrect && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: `${C.prem}0a`, border: `1px solid ${C.prem}44`, borderRadius: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>FACT {idx + 1}</span>
                    <span style={{ fontSize: 13, color: C.prem, fontWeight: 600 }}>{sf.factLabel}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "12px 20px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1, height: 6, background: "#1e2030", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ width: `${(completedCount / sentenceFacts.length) * 100}%`, height: "100%", background: C.prem, borderRadius: 3, transition: "width 0.4s" }} />
          </div>
          <span style={{ fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>{completedCount}/{sentenceFacts.length} identified</span>
        </div>
      </div>

      {allDone && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
          <div style={{ background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>ALL FACTS IDENTIFIED</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              You've identified all the key facts. Now let's see them together and look for the pattern they form. Click <strong style={{ color: C.assum }}>Next</strong> to continue.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// === STEP 2: FACTS SUMMARY (with hover-to-highlight) ===

function FactsSummaryStep() {
  const [hoveredFact, setHoveredFact] = useState(null);

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prem, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 2</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            Here are the facts you identified. Hover over each one to see it highlighted in the passage. Notice the pattern they form together.
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
        <PassageWithHover hoveredFact={hoveredFact} />
        <div style={{ marginTop: 10, fontSize: 11, color: C.muted, fontStyle: "italic" }}>Hover over a fact below to highlight it in the passage.</div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 }}>
        <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>THE FACTS IN A NUTSHELL</span>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          {keyFacts.map((f, i) => (
            <div key={f.id}
              onMouseEnter={() => setHoveredFact(f.id)}
              onMouseLeave={() => setHoveredFact(null)}
              style={{ background: hoveredFact === f.id ? C.premBg : "#1e2030", border: `1px solid ${hoveredFact === f.id ? C.prem : C.border}`, borderRadius: 8, padding: "10px 14px", cursor: "pointer", transition: "all 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>FACT {i + 1}</span>
                <span style={{ fontSize: 13, color: C.prem, fontWeight: 600 }}>{f.label}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: C.muted, lineHeight: 1.5, fontStyle: "italic" }}>"{f.quote}"</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, background: C.assumBg, border: `1px solid ${C.assum}`, borderRadius: 8, padding: "10px 14px" }}>
          <p style={{ margin: 0, fontSize: 13, color: C.assum, lineHeight: 1.6 }}>
            Notice the pattern: farmers have <strong>motive</strong> (payment exceeds value), <strong>opportunity</strong> (attacks look identical), and <strong>likelihood</strong> of false claims (40x more wild dogs than wolves). What does this pattern suggest?
          </p>
        </div>
      </div>
    </div>
  );
}

// === STEP 3: WHAT DO FACTS SUGGEST? ===

function DirectionStep() {
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);

  const handleClick = (d) => {
    if (locked) return;
    setSelected(d.id);
    if (d.isCorrect) setLocked(true);
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
          <span style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.concl, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 3</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            Before seeing the real answer options, think about <strong style={{ color: C.concl }}>what direction</strong> the facts point in. What do these facts together suggest?
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 24px", marginBottom: 18 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 12 }}>Facts recap</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {keyFacts.map(f => (
            <span key={f.id} style={{ background: C.premBg, border: `1px solid ${C.prem}44`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prem }}>{f.label}</span>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
        {directionOptions.map(d => {
          const isSel = selected === d.id;
          const isCorrect = isSel && d.isCorrect;
          const isWrong = isSel && !d.isCorrect;
          const bc = isCorrect ? C.concl : isWrong ? C.fail : C.border;
          return (
            <div key={d.id} onClick={() => handleClick(d)} style={{
              background: isCorrect ? C.conclBg : isWrong ? C.failBg : "#1e2030",
              border: `1.5px solid ${bc}`, borderRadius: 12, padding: "14px 18px",
              cursor: locked ? "default" : "pointer", transition: "all 0.3s",
            }}>
              <p style={{ margin: 0, fontSize: 14, color: isCorrect ? C.concl : isWrong ? C.fail : C.text, lineHeight: 1.6 }}>{d.text}</p>
              {isSel && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: isCorrect ? `${C.concl}0a` : C.failBg, borderRadius: 8, fontSize: 13, color: isCorrect ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${isCorrect ? C.concl : C.fail}` }}>
                  {isCorrect && <strong style={{ color: C.ok }}>Correct! </strong>}
                  {isWrong && <strong>Try again. </strong>}
                  {d.feedback}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {locked && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
          <div style={{ background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>KEY SKILL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              In "Drawing a Conclusion" questions, the correct answer is always the <strong style={{ color: C.concl }}>most cautious inference</strong>. If an option uses strong language like "exaggerated," "undeserved," or "should be discontinued," it almost certainly goes too far. The right answer will be carefully worded to match what the evidence actually supports, nothing more.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// === OPTION CARD ===

function OptionCard({ opt, expanded, onClick, animate }) {
  const ok = opt.verdict === "correct";
  const bc = expanded ? (ok ? C.ok : C.fail) : C.border;
  return (
    <div style={{ background: expanded ? (ok ? C.conclBg : C.failBg) : "#1e2030", border: `1.5px solid ${bc}`, borderRadius: 12, padding: "14px 18px", cursor: "pointer", transition: "all 0.3s", opacity: animate ? 1 : 0, transform: animate ? "translateY(0)" : "translateY(12px)" }} onClick={onClick}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ background: expanded ? (ok ? C.ok : C.fail) : C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white, flexShrink: 0 }}>{expanded ? (ok ? "✓" : "✗") : opt.letter}</span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 14, color: C.text, lineHeight: 1.6 }}>{opt.text}</p>
          {expanded && (
            <div style={{ marginTop: 10 }}>
              <div style={{ marginBottom: 8 }}>
                <span style={{ background: `${opt.tagColor}22`, border: `1px solid ${opt.tagColor}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: opt.tagColor, fontWeight: 700 }}>{opt.tag}</span>
              </div>
              <div style={{ padding: "10px 14px", background: ok ? C.conclBg : C.failBg, borderRadius: 8, fontSize: 13, color: ok ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${ok ? C.ok : C.fail}` }}>
                {ok && <span style={{ fontWeight: 700 }}>CORRECT: </span>}{opt.explanation}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// === MAIN ===

export default function App() {
  const [step, setStep] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const [optAnim, setOptAnim] = useState([false, false, false, false, false]);

  useEffect(() => {
    if (step === 4) {
      const timers = [0, 1, 2, 3, 4].map(i =>
        setTimeout(() => setOptAnim(p => { const n = [...p]; n[i] = true; return n; }), i * 100)
      );
      return () => timers.forEach(clearTimeout);
    } else {
      setOptAnim([false, false, false, false, false]);
      setExpanded(null);
    }
  }, [step]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif", letterSpacing: 0.2, padding: "24px 16px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ background: `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`, borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 700, color: C.white, letterSpacing: 1 }}>TARA</span>
            <span style={{ fontSize: 12, color: C.muted }}>Critical Thinking</span>
            <span style={{ fontSize: 12, color: C.muted }}>·</span>
            <span style={{ fontSize: 12, color: C.prem }}>Drawing a Conclusion</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.white, margin: "0 0 4px", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", fontStyle: "italic", letterSpacing: 0.5 }}>Interactive Walkthrough</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Specimen Paper · Question 2</p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {stepsMeta.map(s => (
            <button key={s.id} onClick={() => setStep(s.id)} style={{
              flex: 1, minWidth: 0,
              background: step === s.id ? C.accent : step > s.id ? "rgba(108,92,231,0.15)" : "#1e2030",
              border: `1px solid ${step === s.id ? C.accent : step > s.id ? C.accent + "44" : C.border}`,
              borderRadius: 10, padding: "10px 6px", cursor: "pointer", transition: "all 0.3s",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
            }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, lineHeight: 1 }}>{s.id + 1}</span>
              <span style={{ fontSize: 10, fontWeight: step === s.id ? 700 : 500, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, whiteSpace: "nowrap" }}>{s.label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <span style={{ background: C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white }}>{step + 1}</span>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: C.white, margin: 0 }}>{stepsMeta[step].title}</h2>
        </div>

        {step === 0 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
              <PassageRaw />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>Read the passage carefully. <span style={{ color: C.vocab }}>Hover yellow terms</span> for definitions. This is a <strong style={{ color: C.white }}>Drawing a Conclusion</strong> question:</p>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following is a conclusion that can be drawn from the above passage?"</em></div>
              <div style={{ marginTop: 12, background: C.premBg, border: `1px solid ${C.prem}44`, borderRadius: 10, padding: "12px 16px" }}>
                <p style={{ margin: 0, fontSize: 13, color: C.prem, lineHeight: 1.6 }}>
                  <strong>Drawing a Conclusion questions</strong> give you a passage with no conclusion at all, just a series of facts. Your job is to work out what logically follows from these facts, without going beyond what the evidence supports. The correct answer will always be the most cautious inference.
                </p>
              </div>
            </div>
          </>
        )}

        {step === 1 && <IdentifyFactsStep />}
        {step === 2 && <FactsSummaryStep />}
        {step === 3 && <DirectionStep />}

        {step === 4 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Question</span>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following is a conclusion that can be drawn from the above passage?"</em></div>
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
              <PassageRaw />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 14 }}>
              <p style={{ color: C.muted, fontSize: 14, margin: "0 0 8px" }}><strong style={{ color: C.assum }}>Click each option</strong> to see why it's right or wrong:</p>
              <p style={{ color: C.muted, fontSize: 12, margin: 0, fontStyle: "italic" }}>Remember: the correct answer will be the most cautious inference. Watch out for options that go too far or introduce unsupported claims.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {questionOptions.map((opt, i) => (
                <OptionCard key={opt.letter} opt={opt} expanded={expanded === opt.letter} animate={optAnim[i]} onClick={() => setExpanded(p => p === opt.letter ? null : opt.letter)} />
              ))}
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: 12, paddingBottom: 32 }}>
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} style={{
            flex: 1, padding: "13px 20px", borderRadius: 10,
            border: `1px solid ${C.border}`,
            background: step === 0 ? C.card : "#1e2030",
            color: step === 0 ? C.muted : C.text,
            fontSize: 14, fontWeight: 600,
            cursor: step === 0 ? "not-allowed" : "pointer",
            opacity: step === 0 ? 0.4 : 1,
            fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
          }}>← Previous</button>
          <button onClick={() => setStep(Math.min(4, step + 1))} disabled={step === 4} style={{
            flex: 1, padding: "13px 20px", borderRadius: 10, border: "none",
            background: step === 4 ? "#1e2030" : `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`,
            color: step === 4 ? C.muted : C.white,
            fontSize: 14, fontWeight: 600,
            cursor: step === 4 ? "not-allowed" : "pointer",
            opacity: step === 4 ? 0.4 : 1,
            fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
          }}>Next →</button>
        </div>
      </div>
    </div>
  );
}