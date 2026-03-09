import { useState, useEffect } from "react";

const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  x: "#fd79a8", xBg: "rgba(253,121,168,0.12)",
  y: "#a29bfe", yBg: "rgba(162,155,254,0.12)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
};

const stepsMeta = [
  { id: 0, label: "Read", title: "Read the Passage" },
  { id: 1, label: "Structure", title: "Extract the Logical Structure" },
  { id: 2, label: "Options", title: "Evaluate Each Option" },
];

const vocabDefs = {
  "informed consent": "Agreement given after being provided with all relevant facts needed to make a rational decision.",
  legitimate: "Conforming to the law or to rules; valid and deserving of acceptance.",
  referendums: "Direct votes in which an entire electorate is invited to accept or reject a particular proposal.",
  factual: "Based on or concerned with facts rather than opinions or emotions.",
};

const structureQs = [
  { id: "q1", prompt: "What does the passage say is necessary for election results to be legitimate?", options: [
    { id: "a", text: "That people vote", correct: false, fb: "Simply voting isn't enough. The passage specifies a particular kind of voting." },
    { id: "b", text: "Voting based on factual evidence (X)", correct: true, fb: "" },
    { id: "c", text: "That the government agrees with the result", correct: false, fb: "The passage doesn't mention government agreement. It's about the basis on which citizens vote." },
  ]},
  { id: "q2", prompt: "What does the passage say about recent elections?", options: [
    { id: "a", text: "They were based on factual evidence (X)", correct: false, fb: "The passage says the opposite: recent elections were based on emotion, not factual evidence." },
    { id: "b", text: "They were not based on factual evidence (not X)", correct: true, fb: "" },
    { id: "c", text: "They had low turnout", correct: false, fb: "The passage doesn't mention turnout. It's about what the votes were based on." },
  ]},
  { id: "q3", prompt: "What does the passage conclude?", options: [
    { id: "a", text: "Elections should be banned", correct: false, fb: "The passage doesn't go that far. It only questions the legitimacy of recent results." },
    { id: "b", text: "The results are not legitimate (not Y)", correct: true, fb: "" },
    { id: "c", text: "People should vote differently next time", correct: false, fb: "The passage doesn't make recommendations about future voting. It draws a conclusion about recent results." },
  ]},
];

const opts = [
  { letter: "A", text: "A positive breathalyser test tells us the subject has alcohol in their blood. You tested negative, so your blood obviously contains no alcohol.", ok: false,
    structure: "X implies Y; not X; therefore not Y", xLabel: "Positive test", yLabel: "Alcohol in blood", notXLabel: "Negative test", notYLabel: "No alcohol",
    validity: "Invalid (denial of the antecedent)",
    expl: "A positive test (X) implies alcohol (Y). Negative test (not X). Therefore no alcohol (not Y). This looks similar, but the key difference is that X here is an indicator of Y, not a necessary condition for Y. In the passage, X is explicitly stated as necessary ('only if'). Here, a positive test implies alcohol but a negative test doesn't guarantee no alcohol (false negatives exist). The structure is 'X implies Y' not 'X is necessary for Y'." },
  { letter: "B", text: "If you've seen Jurassic Park, you've seen a Steven Spielberg movie. You've just watched Jurassic Park, so you've now watched a film directed by Spielberg.", ok: false,
    structure: "X implies Y; X; therefore Y", xLabel: "Seen Jurassic Park", yLabel: "Seen Spielberg film", notXLabel: "Not seen JP", notYLabel: "Not seen Spielberg",
    validity: "Valid (modus ponens)",
    expl: "Seen Jurassic Park (X) implies seen a Spielberg film (Y). You've seen JP (X). Therefore you've seen a Spielberg film (Y). This has X present, not absent. The passage has 'not X, therefore not Y.' This has 'X, therefore Y.' Completely different structure and this one is actually valid." },
  { letter: "C", text: "You have to complete a Master's degree to get onto a PhD programme. You haven't completed a Master's degree, so you're not eligible for a PhD programme.", ok: true,
    structure: "X is necessary for Y; not X; therefore not Y", xLabel: "Master's degree", yLabel: "PhD eligibility", notXLabel: "No Master's", notYLabel: "Not eligible",
    validity: "Valid (denying a necessary condition)",
    expl: "A Master's (X) is necessary for PhD eligibility (Y). No Master's (not X). Therefore not eligible (not Y). This is the exact same structure as the passage. 'You have to' = 'only if' = X is necessary for Y. Without X, Y cannot follow. Both the passage and this option deny the necessary condition to conclude the result cannot hold." },
  { letter: "D", text: "Teenagers often get tired if they stay up late using social media. The teenagers in my class were all shattered this morning, so they must have been up late on social media last night.", ok: false,
    structure: "X implies Y; Y; therefore X", xLabel: "Late on social media", yLabel: "Tired", notXLabel: "Not on social media", notYLabel: "Not tired",
    validity: "Invalid (affirming the consequent)",
    expl: "Staying up late on social media (X) implies being tired (Y). They're tired (Y). Therefore they were on social media (X). This reverses the reasoning: it observes the consequence and works backwards to assume the cause. The passage starts with the cause being absent. Different structure entirely." },
  { letter: "E", text: "There are only two exits from the bank: through the front doors or out of the fire escape. The fire escape has not been opened, so the thieves must have left through the front doors.", ok: false,
    structure: "X or Y; not Y; therefore X", xLabel: "Front doors", yLabel: "Fire escape", notXLabel: "Not front doors", notYLabel: "Not fire escape",
    validity: "Valid (disjunctive syllogism)",
    expl: "Exit is either front doors (X) or fire escape (Y). Not fire escape (not Y). Therefore front doors (X). This is a completely different logical form: it starts with an 'either/or' and eliminates one option. The passage starts with a necessary condition ('only if'), not a choice between two options." },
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
      <p style={{ margin: 0 }}>The core of democracy is <Vocab term="informed consent">informed consent</Vocab>: only if citizens freely vote for a party or a decision on the basis of <Vocab term="factual">factual</Vocab> evidence is the result <Vocab term="legitimate">legitimate</Vocab>. However, recent elections and <Vocab term="referendums">referendums</Vocab> have been based on emotion rather than factual evidence. Therefore their results are not legitimate.</p>
    </div>
  );
}

function MiniChain({ xLabel, notXLabel, yLabel, notYLabel, structure, color }) {
  const isNecessary = structure.includes("necessary");
  const isDisjunctive = structure.includes(" or ");
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 10 }}>
        {isNecessary ? (
          <>
            <div style={{ background: C.yBg, border: `1px solid ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{yLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(Y)</p>
            </div>
            <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color: C.prem }}>→</span></div>
            <div style={{ background: C.xBg, border: `1px solid ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
            </div>
            <span style={{ marginLeft: 10, background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>Y implies X</span>
          </>
        ) : isDisjunctive ? (
          <>
            <div style={{ background: C.xBg, border: `1px solid ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
            </div>
            <div style={{ padding: "0 8px" }}><span style={{ fontSize: 14, color: C.prem }}>OR</span></div>
            <div style={{ background: C.yBg, border: `1px solid ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{yLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(Y)</p>
            </div>
            <span style={{ marginLeft: 10, background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>X or Y</span>
          </>
        ) : (
          <>
            <div style={{ background: C.xBg, border: `1px solid ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
            </div>
            <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color: C.prem }}>→</span></div>
            <div style={{ background: C.yBg, border: `1px solid ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
              <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{yLabel}</p>
              <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(Y)</p>
            </div>
            <span style={{ marginLeft: 10, background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>X implies Y</span>
          </>
        )}
      </div>
      <div style={{ borderTop: `1px dashed ${C.border}`, paddingTop: 10 }}>
        <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>Therefore...</span>
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          {structure.includes("not X; therefore not Y") || structure.includes("necessary") ? (
            <>
              <div style={{ background: C.xBg, border: `1px dashed ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{notXLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(not X)</p>
              </div>
              <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color }}>→</span></div>
              <div style={{ background: C.yBg, border: `1px dashed ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{notYLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(not Y)</p>
              </div>
            </>
          ) : structure.includes("X; therefore Y") || structure.includes("X implies Y; X") ? (
            <>
              <div style={{ background: C.xBg, border: `1px dashed ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
              </div>
              <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color }}>→</span></div>
              <div style={{ background: C.yBg, border: `1px dashed ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{yLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(Y)</p>
              </div>
            </>
          ) : structure.includes("Y; therefore X") ? (
            <>
              <div style={{ background: C.yBg, border: `1px dashed ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{yLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(Y)</p>
              </div>
              <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color }}>→</span></div>
              <div style={{ background: C.xBg, border: `1px dashed ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
              </div>
            </>
          ) : (
            <>
              <div style={{ background: C.yBg, border: `1px dashed ${C.y}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.y, fontWeight: 600 }}>{notYLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(not Y)</p>
              </div>
              <div style={{ padding: "0 8px" }}><span style={{ fontSize: 16, color }}>→</span></div>
              <div style={{ background: C.xBg, border: `1px dashed ${C.x}`, borderRadius: 6, padding: "6px 12px" }}>
                <p style={{ margin: 0, fontSize: 12, color: C.x, fontWeight: 600 }}>{xLabel}</p>
                <p style={{ margin: 0, fontSize: 10, color: C.muted }}>(X)</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LogicChain({ stage }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 24px", marginBottom: 18 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Logical structure</span>
      <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: stage >= 2 ? 14 : 0 }}>
        <div style={{ background: C.yBg, border: `1.5px solid ${C.y}`, borderRadius: 8, padding: "10px 16px", opacity: stage >= 1 ? 1 : 0.2, transition: "opacity 0.5s" }}>
          <p style={{ margin: 0, fontSize: 14, color: C.y, fontWeight: 600 }}>Legitimate Results</p>
          <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>(Y)</p>
        </div>
        <div style={{ padding: "0 10px", opacity: stage >= 1 ? 1 : 0.2, transition: "opacity 0.5s" }}>
          <span style={{ fontSize: 18, color: C.prem }}>→</span>
        </div>
        <div style={{ background: C.xBg, border: `1.5px solid ${C.x}`, borderRadius: 8, padding: "10px 16px", opacity: stage >= 1 ? 1 : 0.2, transition: "opacity 0.5s" }}>
          <p style={{ margin: 0, fontSize: 14, color: C.x, fontWeight: 600 }}>Factual Evidence</p>
          <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>(X)</p>
        </div>
        <div style={{ marginLeft: 12, opacity: stage >= 1 ? 1 : 0, transition: "opacity 0.5s" }}>
          <span style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "3px 8px", fontSize: 10, color: C.prem, fontWeight: 700 }}>Y implies X</span>
        </div>
      </div>
      {stage >= 2 && (
        <div style={{ borderTop: `1px dashed ${C.border}`, margin: "0 0 14px", paddingTop: 14 }}>
          <span style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Therefore...</span>
        </div>
      )}
      {stage >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          <div style={{ background: C.xBg, border: `1.5px dashed ${C.x}`, borderRadius: 8, padding: "10px 16px" }}>
            <p style={{ margin: 0, fontSize: 14, color: C.x, fontWeight: 600 }}>Based on emotion</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>(not X)</p>
          </div>
          <div style={{ padding: "0 10px" }}>
            <span style={{ fontSize: 18, color: stage >= 3 ? C.ok : C.muted }}>→</span>
          </div>
          {stage >= 3 ? (
            <div style={{ background: C.yBg, border: `1.5px dashed ${C.y}`, borderRadius: 8, padding: "10px 16px" }}>
              <p style={{ margin: 0, fontSize: 14, color: C.y, fontWeight: 600 }}>Not legitimate</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>(not Y)</p>
            </div>
          ) : (
            <div style={{ background: "#1e2030", border: `1.5px dashed ${C.border}`, borderRadius: 8, padding: "10px 16px" }}>
              <p style={{ margin: 0, fontSize: 14, color: C.muted }}>?</p>
            </div>
          )}
          {stage >= 3 && (
            <div style={{ marginLeft: 12 }}>
              <span style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "3px 8px", fontSize: 10, color: C.concl, fontWeight: 700 }}>not X → not Y (contrapositive)</span>
            </div>
          )}
        </div>
      )}
      {stage >= 3 && (
        <div style={{ marginTop: 14, background: C.assumBg, border: `1px solid ${C.assum}`, borderRadius: 8, padding: "10px 14px" }}>
          <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>THE PATTERN</span>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
            The structure is: <strong style={{ color: C.x }}>X</strong> is necessary for <strong style={{ color: C.y }}>Y</strong>; <strong style={{ color: C.x }}>not X</strong>; therefore <strong style={{ color: C.y }}>not Y</strong>. The keyword "only if" tells you X is a <em>necessary condition</em>. Now find the option with the same pattern.
          </p>
        </div>
      )}
    </div>
  );
}

function StructureExtractor() {
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const stage = (feedback.q1 === "correct" ? 1 : 0) + (feedback.q2 === "correct" ? 1 : 0) + (feedback.q3 === "correct" ? 1 : 0);

  const handleClick = (qId, optId) => {
    if (feedback[qId] === "correct") return;
    const q = structureQs.find(s => s.id === qId);
    const opt = q.options.find(o => o.id === optId);
    setAnswers(p => ({ ...p, [qId]: optId }));
    setFeedback(p => ({ ...p, [qId]: opt.correct ? "correct" : "wrong" }));
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
          <span style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prem, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 1</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            Break the argument into its <strong style={{ color: C.prem }}>logical structure</strong>. The keyword here is <strong style={{ color: C.assum }}>"only if"</strong>, which tells you X is a <em>necessary condition</em> for Y.
          </p>
        </div>
        <div style={{ background: "#1e2030", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
          For this argument, let <strong style={{ color: C.x }}>X</strong> = voting based on factual evidence and <strong style={{ color: C.y }}>Y</strong> = results are legitimate.
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
        <PassageRaw />
      </div>

      <LogicChain stage={stage} />

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
        {structureQs.map((q, idx) => {
          const fb = feedback[q.id];
          const isC = fb === "correct";
          const prevDone = idx === 0 || feedback[structureQs[idx - 1].id] === "correct";
          if (!prevDone) return null;
          return (
            <div key={q.id} style={{ background: C.card, border: `1px solid ${isC ? C.concl + "44" : C.border}`, borderRadius: 14, padding: "16px 20px", transition: "all 0.3s" }}>
              <p style={{ margin: "0 0 10px", fontSize: 14, color: C.text, lineHeight: 1.6 }}>
                <span style={{ color: C.muted, fontSize: 12, marginRight: 8 }}>{idx + 1}.</span>{q.prompt}
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {q.options.map(o => {
                  const sel = answers[q.id] === o.id;
                  const thisC = isC && o.correct;
                  const thisW = sel && !o.correct && fb === "wrong";
                  return (
                    <button key={o.id} onClick={() => handleClick(q.id, o.id)} style={{
                      padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                      border: `1.5px solid ${thisC ? C.concl : thisW ? C.fail : C.border}`,
                      background: thisC ? C.conclBg : thisW ? C.failBg : "transparent",
                      color: thisC ? C.concl : thisW ? C.fail : C.muted,
                      cursor: isC ? "default" : "pointer", opacity: isC && !thisC ? 0.3 : 1,
                    }}>{o.text}</button>
                  );
                })}
              </div>
              {fb === "wrong" && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.fail, lineHeight: 1.5 }}>
                    <strong>Try again.</strong> {structureQs.find(s => s.id === q.id)?.options.find(o => answers[q.id] === o.id)?.fb}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {stage === 3 && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
          <div style={{ background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>KEY SKILL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              Watch for the difference between <strong style={{ color: C.accent }}>"X implies Y"</strong> and <strong style={{ color: C.accent }}>"X is necessary for Y"</strong>. The word <strong style={{ color: C.assum }}>"only if"</strong> signals a necessary condition. When X is necessary for Y, removing X guarantees Y fails. This is <em>valid</em> reasoning, unlike "denial of the antecedent" (which just says X implies Y). The trickiest distractor will be an option that looks like the same pattern but uses "implies" instead of "necessary."
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function OptionCard({ o, expanded, onClick, animate }) {
  const bc = expanded ? (o.ok ? C.ok : C.fail) : C.border;
  return (
    <div style={{ background: expanded ? (o.ok ? C.conclBg : C.failBg) : "#1e2030", border: `1.5px solid ${bc}`, borderRadius: 12, padding: "14px 18px", cursor: "pointer", transition: "all 0.3s", opacity: animate ? 1 : 0, transform: animate ? "translateY(0)" : "translateY(12px)" }} onClick={onClick}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ background: expanded ? (o.ok ? C.ok : C.fail) : C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white, flexShrink: 0 }}>{expanded ? (o.ok ? "✓" : "✗") : o.letter}</span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 14, color: C.text, lineHeight: 1.6 }}>{o.text}</p>
          {expanded && (
            <div style={{ marginTop: 10 }}>
              <div style={{ background: "#151722", borderRadius: 10, padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ background: `${o.ok ? C.concl : C.fail}22`, border: `1px solid ${o.ok ? C.concl : C.fail}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: o.ok ? C.concl : C.fail, fontWeight: 700 }}>OPTION {o.letter}</span>
                  <span style={{ fontSize: 10, color: C.muted, fontStyle: "italic" }}>{o.validity}</span>
                </div>
                <MiniChain xLabel={o.xLabel} yLabel={o.yLabel} notXLabel={o.notXLabel} notYLabel={o.notYLabel} structure={o.structure} color={o.ok ? C.concl : C.fail} />
              </div>
              <div style={{ marginTop: 10, padding: "10px 14px", background: o.ok ? C.conclBg : C.failBg, borderRadius: 8, fontSize: 13, color: o.ok ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${o.ok ? C.ok : C.fail}` }}>
                {o.ok ? <span style={{ fontWeight: 700 }}>CORRECT: </span> : <span style={{ fontWeight: 700 }}>DOES NOT MATCH: </span>}
                {o.expl}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const [optAnim, setOptAnim] = useState([false, false, false, false, false]);

  useEffect(() => {
    if (step === 2) { [0,1,2,3,4].forEach(i => { setTimeout(() => setOptAnim(p => { const n = [...p]; n[i] = true; return n; }), i * 100); }); }
    else { setOptAnim([false, false, false, false, false]); setExpanded(null); }
  }, [step]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif", letterSpacing: 0.2, padding: "24px 16px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ background: `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`, borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 700, color: C.white, letterSpacing: 1 }}>TARA</span>
            <span style={{ fontSize: 12, color: C.muted }}>Critical Thinking</span>
            <span style={{ fontSize: 12, color: C.muted }}>·</span>
            <span style={{ fontSize: 12, color: C.accentLight }}>Matching Arguments</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.white, margin: "0 0 4px", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", fontStyle: "italic", letterSpacing: 0.5 }}>Interactive Walkthrough</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Practice Paper · Question 18</p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {stepsMeta.map(s => (<button key={s.id} onClick={() => setStep(s.id)} style={{ flex: 1, minWidth: 0, background: step === s.id ? C.accent : step > s.id ? "rgba(108,92,231,0.15)" : "#1e2030", border: `1px solid ${step === s.id ? C.accent : step > s.id ? C.accent + "44" : C.border}`, borderRadius: 10, padding: "10px 6px", cursor: "pointer", transition: "all 0.3s", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}><span style={{ fontSize: 14, fontWeight: 700, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, lineHeight: 1 }}>{s.id + 1}</span><span style={{ fontSize: 11, fontWeight: step === s.id ? 700 : 500, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, whiteSpace: "nowrap" }}>{s.label}</span></button>))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}><span style={{ background: C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white }}>{step + 1}</span><h2 style={{ fontSize: 17, fontWeight: 700, color: C.white, margin: 0 }}>{stepsMeta[step].title}</h2></div>

        {step === 0 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageRaw /></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>Read the passage carefully. <span style={{ color: C.vocab }}>Hover yellow terms</span> for definitions. This is a <strong style={{ color: C.white }}>Matching Arguments</strong> question:</p>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following most closely parallels the reasoning used in the argument?"</em></div>
              <div style={{ marginTop: 12, background: "rgba(162,155,254,0.10)", border: `1px solid ${C.accentLight}44`, borderRadius: 10, padding: "12px 16px" }}>
                <p style={{ margin: 0, fontSize: 13, color: C.accentLight, lineHeight: 1.6 }}><strong>Matching Arguments questions</strong> ask you to find an option with the same logical structure as the passage. Ignore the topic completely. Break the passage down into its abstract pattern first, then find the option that matches that exact structure.</p>
              </div>
            </div>
          </>
        )}

        {step === 1 && <StructureExtractor />}

        {step === 2 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Question</span><div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following most closely parallels the reasoning used in the argument?"</em></div></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageRaw /></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 24px", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ background: `${C.accent}22`, border: `1px solid ${C.accent}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.accent, fontWeight: 700 }}>PASSAGE STRUCTURE (from Step 1)</span>
                <span style={{ fontSize: 10, color: C.muted, fontStyle: "italic" }}>Valid (denying a necessary condition)</span>
              </div>
              <MiniChain xLabel="Factual Evidence" yLabel="Legitimate Results" notXLabel="Based on emotion" notYLabel="Not legitimate" structure="X is necessary for Y; not X; therefore not Y" color={C.accent} />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 14 }}><p style={{ color: C.muted, fontSize: 14, margin: 0 }}><strong style={{ color: C.assum }}>Click each option</strong> to see its structure and compare against the passage:</p></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {opts.map((o, i) => (<OptionCard key={o.letter} o={o} expanded={expanded === o.letter} animate={optAnim[i]} onClick={() => setExpanded(p => p === o.letter ? null : o.letter)} />))}
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: 12, paddingBottom: 32 }}>
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} style={{ flex: 1, padding: "13px 20px", borderRadius: 10, border: `1px solid ${C.border}`, background: step === 0 ? C.card : "#1e2030", color: step === 0 ? C.muted : C.text, fontSize: 14, fontWeight: 600, cursor: step === 0 ? "not-allowed" : "pointer", opacity: step === 0 ? 0.4 : 1 }}>← Previous</button>
          <button onClick={() => setStep(Math.min(2, step + 1))} disabled={step === 2} style={{ flex: 1, padding: "13px 20px", borderRadius: 10, border: "none", background: step === 2 ? "#1e2030" : `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`, color: step === 2 ? C.muted : C.white, fontSize: 14, fontWeight: 600, cursor: step === 2 ? "not-allowed" : "pointer", opacity: step === 2 ? 0.4 : 1 }}>Next →</button>
        </div>
      </div>
    </div>
  );
}