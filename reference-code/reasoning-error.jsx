import { useState, useEffect } from "react";

const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  flaw: "#fd79a8", flawBg: "rgba(253,121,168,0.10)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
};

const stepsMeta = [
  { id: 0, label: "Read", title: "Read the Passage" },
  { id: 1, label: "Argument", title: "Find the Conclusion" },
  { id: 2, label: "The Flaw", title: "Spot the Weak Link" },
  { id: 3, label: "Options", title: "Evaluate Each Option" },
];

const vocabDefs = {
  considerate: "Careful not to cause inconvenience or hurt to others.",
  "pedestrian crossing": "A marked area of road where pedestrians have the right to cross and vehicles are expected to stop.",
  "self-regard": "An excessively high opinion of oneself; a sense of one's own importance.",
  "fellow feeling": "Sympathy, empathy, or a sense of shared experience with others.",
  associated: "Connected or linked with something.",
};

const phrases = [
  { id: "p1", text: "I have always said that owners of expensive cars are less considerate drivers, and now a study has proved me right.", isConclusion: false },
  { id: "p2", text: "The study showed that they are less likely to stop at a pedestrian crossing to allow someone to cross the road than drivers of less expensive cars – in fact, their likelihood to do so decreased by about 3% for every £800 increase in the vehicle's value.", isConclusion: false },
  { id: "p3", text: "Previous studies have also shown that wealth is associated with greater self-regard and lower levels of fellow feeling.", isConclusion: false },
  { id: "p4", text: "So next time an expensive sports car comes along while you are waiting at a pedestrian crossing, you can be sure that it won't stop.", isConclusion: true },
];

const spotQs = [
  { id: "sq1", prompt: "Look at the evidence. What kind of language does the study use?",
    options: [
      { id: "a", text: "Absolute: drivers of expensive cars never stop", correct: false, fb: "The study doesn't say 'never.' It says 'less likely' and gives a percentage. That's statistical language, not absolute." },
      { id: "b", text: "Statistical: 'less likely', 'about 3%', 'decreased'", correct: true, fb: "" },
      { id: "c", text: "Emotional: designed to make us dislike wealthy drivers", correct: false, fb: "The study itself uses neutral, statistical language. The emotional leap comes in the conclusion, not the evidence." },
    ]},
  { id: "sq2", prompt: "Now look at the conclusion. What kind of language does it use?",
    options: [
      { id: "a", text: "Statistical: it says they're less likely to stop", correct: false, fb: "Read it again carefully. 'You can be sure that it won't stop' is not statistical language at all." },
      { id: "b", text: "Cautious: it says they might not stop", correct: false, fb: "The conclusion doesn't say 'might.' It says 'you can be sure' and 'it won't stop.' That's absolute certainty." },
      { id: "c", text: "Absolute: 'you can be sure', 'it won't stop'", correct: true, fb: "" },
    ]},
  { id: "sq3", prompt: "So what is the flaw?",
    options: [
      { id: "a", text: "The study sample size is too small", correct: false, fb: "The passage gives no reason to doubt the study's methodology. The flaw is in how the author uses the evidence, not in the evidence itself." },
      { id: "b", text: "The argument jumps from a statistical trend to an absolute certainty", correct: true, fb: "" },
      { id: "c", text: "The argument confuses cause and effect", correct: false, fb: "While the passage does mention a correlation, the main flaw is more specific: it's about treating a probability as a certainty." },
    ]},
];

const opts = [
  { letter: "A", text: "It ignores the possibility that the drivers are wealthy because they are selfish, rather than vice versa.", ok: false, flawType: "Irrelevant (cause/effect direction)",
    expl: "This raises an interesting philosophical point about whether selfishness causes wealth or wealth causes selfishness. But the argument doesn't actually claim one causes the other. It just cites a correlation. The main flaw is the leap from 'less likely' to 'definitely won't stop,' which this option doesn't address." },
  { letter: "B", text: "It assumes that owners of expensive cars are unlikely ever to be pedestrians themselves.", ok: false, flawType: "Irrelevant (scope)",
    expl: "Whether expensive car owners are sometimes pedestrians is beside the point. The argument is about their behaviour while driving. Even if they were pedestrians every day, it wouldn't change the flaw in reasoning from a trend to an absolute." },
  { letter: "C", text: "It fails to take account of the greater safety features available in more expensive cars.", ok: false, flawType: "Irrelevant (different topic)",
    expl: "Safety features are about the ability to stop safely, not the willingness to stop for pedestrians. The argument is about driver behaviour (choosing to stop or not), not vehicle capability. This introduces a completely separate issue." },
  { letter: "D", text: "It assumes that just because drivers of expensive cars are less likely to stop, none of them will.", ok: true, flawType: "Generalising from trend to absolute",
    expl: "This is the flaw. The evidence says expensive car drivers are 'less likely' to stop (a statistical tendency). The conclusion says 'you can be sure it won't stop' (an absolute certainty). Being less likely to do something does not mean you will never do it. A 3% decrease per £800 in car value still leaves a significant probability that any given expensive car will stop." },
  { letter: "E", text: "It ignores the fact that pedestrians can take undue risks when trying to cross the road.", ok: false, flawType: "Irrelevant (different subject)",
    expl: "Pedestrian behaviour is a separate issue entirely. The argument is about whether drivers of expensive cars will stop at a crossing. What pedestrians do doesn't affect the logical flaw in jumping from 'less likely' to 'definitely won't.'" },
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

function SmallArrow({ color }) {
  return (<div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3px 0" }}><div style={{ width: 2, height: 12, background: color + "66" }} /><div style={{ width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `6px solid ${color}88` }} /></div>);
}

function PassageRaw() {
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>I have always said that owners of expensive cars are less <Vocab term="considerate">considerate</Vocab> drivers, and now a study has proved me right. The study showed that they are less likely to stop at a <Vocab term="pedestrian crossing">pedestrian crossing</Vocab> to allow someone to cross the road than drivers of less expensive cars, in fact, their likelihood to do so decreased by about 3% for every £800 increase in the vehicle's value. Previous studies have also shown that wealth is <Vocab term="associated">associated</Vocab> with greater <Vocab term="self-regard">self-regard</Vocab> and lower levels of <Vocab term="fellow feeling">fellow feeling</Vocab>. So next time an expensive sports car comes along while you are waiting at a pedestrian crossing, you can be sure that it won't stop.</p>
    </div>
  );
}

function PassageAnnotated() {
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>
        {"I have always said that owners of expensive cars are less considerate drivers, and now a study has proved me right. "}
        <span style={{ color: C.prem, backgroundColor: C.premBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.prem}` }}>The study showed that they are less likely to stop at a pedestrian crossing to allow someone to cross the road than drivers of less expensive cars, in fact, their likelihood to do so decreased by about 3% for every £800 increase in the vehicle's value.</span>
        {" Previous studies have also shown that wealth is associated with greater self-regard and lower levels of fellow feeling. "}
        <span style={{ color: C.concl, backgroundColor: C.conclBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.concl}` }}>So next time an expensive sports car comes along while you are waiting at a pedestrian crossing, you can be sure that it won't stop.</span>
      </p>
      <div style={{ marginTop: 14, background: C.flawBg, border: `1px solid ${C.flaw}44`, borderRadius: 10, padding: "12px 16px" }}>
        <span style={{ background: `${C.flaw}22`, border: `1px solid ${C.flaw}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.flaw, fontWeight: 700 }}>THE LOGICAL LEAP</span>
        <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
          The evidence uses <strong style={{ color: C.prem }}>statistical language</strong>: "less likely", "about 3%", "decreased." The conclusion uses <strong style={{ color: C.concl }}>absolute language</strong>: "you can be sure", "it won't stop." A trend showing something is less likely does not mean it will never happen.
        </p>
      </div>
    </div>
  );
}

function ConclusionFinder({ onFound }) {
  const [hovId, setHovId] = useState(null);
  const [wrongId, setWrongId] = useState(null);
  const [found, setFound] = useState(false);
  const handleClick = (p) => { if (found) return; if (p.isConclusion) { setFound(true); setWrongId(null); onFound(); } else { setWrongId(p.id); } };
  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
          <span style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.concl, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 1</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>First, find the <strong style={{ color: C.concl }}>conclusion</strong>. Before we can spot a flaw, we need to know what the argument is claiming.</p>
        </div>
        <div style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 10, padding: "14px 18px", fontSize: 13, color: C.concl, lineHeight: 1.6 }}><strong>Hint:</strong> The conclusion is the claim the author wants you to accept. What prediction does the author make at the end?</div>
      </div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>Passage</span><span style={{ fontSize: 11, color: C.muted }}> · click on the sentence you think is the conclusion</span></div>
        <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
          {phrases.map(p => {
            const isH = hovId === p.id && !found, isW = wrongId === p.id, isF = found && p.isConclusion;
            return (<p key={p.id} style={{ margin: "0 0 10px", cursor: found ? "default" : "pointer" }} onMouseEnter={() => !found && setHovId(p.id)} onMouseLeave={() => !found && setHovId(null)} onClick={() => handleClick(p)}><span style={{ borderBottom: isF ? `2px solid ${C.concl}` : isH ? `2px solid ${C.muted}` : "2px solid transparent", backgroundColor: isF ? C.conclBg : "transparent", color: isF ? C.concl : isW ? C.fail : "inherit", padding: isF ? "2px 4px" : 0, borderRadius: 3, transition: "all 0.3s" }}>{p.text}</span></p>);
          })}
        </div>
        {(wrongId || found) && (
          <div style={{ background: found ? `${C.concl}0a` : C.failBg, border: `1px solid ${found ? C.concl + "44" : C.fail + "44"}`, borderRadius: 10, padding: "12px 16px", marginTop: 4 }}>
            {found ? (
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ background: `${C.concl}22`, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "3px 10px", fontSize: 11, color: C.concl, fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>CONCLUSION</span>
                <p style={{ margin: 0, fontSize: 13.5, color: C.text, lineHeight: 1.65 }}><strong style={{ color: C.ok }}>Correct!</strong> "So" signals the conclusion. Notice the absolute language: "you can be sure" and "it won't stop." The author is making a definitive prediction based on the study. Now let's check whether the evidence actually supports such a strong claim.</p>
              </div>
            ) : (<p style={{ margin: 0, fontSize: 13, color: C.white }}>Try again. Look for the sentence that makes a prediction or claim based on the evidence. What does the author want you to believe will happen?</p>)}
          </div>
        )}
      </div>
    </div>
  );
}

function SpotTheFlawStep() {
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const stage = (feedback.sq1 === "correct" ? 1 : 0) + (feedback.sq2 === "correct" ? 1 : 0) + (feedback.sq3 === "correct" ? 1 : 0);
  const allDone = stage === 3;

  const handleClick = (qId, optId) => {
    if (feedback[qId] === "correct") return;
    const q = spotQs.find(x => x.id === qId);
    const o = q.options.find(x => x.id === optId);
    setAnswers(p => ({ ...p, [qId]: optId }));
    setFeedback(p => ({ ...p, [qId]: o.correct ? "correct" : "wrong" }));
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.flawBg, border: `1px solid ${C.flaw}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.flaw, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 2</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>The argument uses evidence to support its conclusion. But is the reasoning valid? Compare the <strong style={{ color: C.prem }}>language of the evidence</strong> with the <strong style={{ color: C.concl }}>language of the conclusion</strong>.</p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
        <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
          <p style={{ margin: 0 }}>
            {"I have always said that owners of expensive cars are less considerate drivers, and now a study has proved me right. "}
            <span style={{ color: C.prem, backgroundColor: C.premBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.prem}` }}>The study showed that they are <strong>less likely</strong> to stop at a pedestrian crossing to allow someone to cross the road than drivers of less expensive cars, in fact, their likelihood to do so <strong>decreased by about 3%</strong> for every £800 increase in the vehicle's value.</span>
            {" Previous studies have also shown that wealth is associated with greater self-regard and lower levels of fellow feeling. "}
            <span style={{ color: C.concl, backgroundColor: C.conclBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.concl}` }}>So next time an expensive sports car comes along while you are waiting at a pedestrian crossing, <strong>you can be sure</strong> that <strong>it won't stop</strong>.</span>
          </p>
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}><span><span style={{ color: C.prem }}>■</span> Evidence</span><span><span style={{ color: C.concl }}>■</span> Conclusion</span></div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>The reasoning chain</span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 8, padding: "10px 14px", width: "100%", boxSizing: "border-box" }}>
            <span style={{ background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.prem, fontWeight: 700 }}>EVIDENCE</span>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: C.text, lineHeight: 1.5 }}>Expensive car drivers are <strong style={{ color: C.prem }}>"less likely"</strong> to stop. Likelihood decreases by <strong style={{ color: C.prem }}>"about 3%"</strong> per £800.</p>
            <span style={{ display: "inline-block", marginTop: 6, background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 4, padding: "2px 8px", fontSize: 10, color: C.prem, fontWeight: 600 }}>STATISTICAL / PROBABILISTIC</span>
          </div>
          <SmallArrow color={C.flaw} />
          <div style={{ background: C.flawBg, border: `2px dashed ${C.flaw}`, borderRadius: 10, padding: "10px 14px", width: "100%", boxSizing: "border-box", textAlign: "center" }}>
            <span style={{ fontSize: 12, color: C.flaw, fontWeight: 700 }}>LOGICAL LEAP</span>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: C.text, lineHeight: 1.5 }}>The argument treats "less likely" as "definitely won't"</p>
          </div>
          <SmallArrow color={C.concl} />
          <div style={{ background: C.conclBg, border: `1.5px solid ${C.concl}`, borderRadius: 10, padding: "10px 14px", width: "100%", boxSizing: "border-box" }}>
            <span style={{ background: `${C.concl}22`, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.concl, fontWeight: 700 }}>CONCLUSION</span>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: C.concl, lineHeight: 1.5 }}><strong>"You can be sure"</strong> that <strong>"it won't stop"</strong></p>
            <span style={{ display: "inline-block", marginTop: 6, background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 4, padding: "2px 8px", fontSize: 10, color: C.concl, fontWeight: 600 }}>ABSOLUTE / CERTAIN</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
        {spotQs.map((q, idx) => {
          const fb = feedback[q.id];
          const isC = fb === "correct";
          const prevDone = idx === 0 || feedback[spotQs[idx - 1].id] === "correct";
          if (!prevDone) return null;
          return (
            <div key={q.id} style={{ background: C.card, border: `1px solid ${isC ? C.ok + "44" : C.border}`, borderRadius: 14, padding: "16px 20px" }}>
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
                      border: `1.5px solid ${thisC ? C.ok : thisW ? C.fail : C.border}`,
                      background: thisC ? C.conclBg : thisW ? C.failBg : "transparent",
                      color: thisC ? C.ok : thisW ? C.fail : C.muted,
                      cursor: isC ? "default" : "pointer", opacity: isC && !thisC ? 0.3 : 1,
                    }}>{o.text}</button>
                  );
                })}
              </div>
              {fb === "wrong" && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.fail, lineHeight: 1.5 }}>
                    <strong>Try again.</strong> {q.options.find(o => answers[q.id] === o.id)?.fb}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allDone && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
          <div style={{ background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>KEY SKILL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>This type of error is called <strong style={{ color: C.flaw }}>generalising from a trend to an absolute</strong>. Watch for arguments that use statistical evidence ("less likely", "on average", "tends to") but draw absolute conclusions ("you can be sure", "definitely will", "none of them"). A probability, no matter how strong, never becomes a certainty.</p>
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
              <div style={{ marginBottom: 8 }}><span style={{ background: o.ok ? `${C.concl}22` : C.failBg, border: `1px solid ${o.ok ? C.concl : C.fail}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: o.ok ? C.concl : C.fail, fontWeight: 700 }}>{o.flawType}</span></div>
              <div style={{ padding: "10px 14px", background: o.ok ? C.conclBg : C.failBg, borderRadius: 8, fontSize: 13, color: o.ok ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${o.ok ? C.ok : C.fail}` }}>
                {o.ok && <span style={{ fontWeight: 700 }}>CORRECT: </span>}{o.expl}
              </div>
              {o.ok && (
                <div style={{ background: "#151722", borderRadius: 10, padding: 16, marginTop: 10 }}>
                  <p style={{ fontSize: 12, color: C.assum, fontWeight: 600, margin: "0 0 10px" }}>The language mismatch</p>
                  <div style={{ display: "flex", gap: 10 }}>
                    <div style={{ flex: 1, background: C.premBg, borderRadius: 8, padding: 12, border: `1px solid ${C.prem}` }}>
                      <p style={{ fontSize: 11, color: C.prem, fontWeight: 700, margin: "0 0 6px" }}>EVIDENCE SAYS</p>
                      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.5, margin: "0 0 4px" }}>"less likely"</p>
                      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.5, margin: "0 0 4px" }}>"about 3%"</p>
                      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.5, margin: 0 }}>"decreased"</p>
                      <span style={{ display: "inline-block", marginTop: 6, background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 4, padding: "2px 6px", fontSize: 9, color: C.prem, fontWeight: 700 }}>PROBABILITY</span>
                    </div>
                    <div style={{ flex: 1, background: C.conclBg, borderRadius: 8, padding: 12, border: `1px solid ${C.concl}` }}>
                      <p style={{ fontSize: 11, color: C.concl, fontWeight: 700, margin: "0 0 6px" }}>CONCLUSION SAYS</p>
                      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.5, margin: "0 0 4px" }}>"you can be sure"</p>
                      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.5, margin: 0 }}>"it won't stop"</p>
                      <span style={{ display: "inline-block", marginTop: 6, background: `${C.concl}22`, border: `1px solid ${C.concl}`, borderRadius: 4, padding: "2px 6px", fontSize: 9, color: C.concl, fontWeight: 700 }}>CERTAINTY</span>
                    </div>
                  </div>
                </div>
              )}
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
    if (step === 3) { [0,1,2,3,4].forEach(i => { setTimeout(() => setOptAnim(p => { const n = [...p]; n[i] = true; return n; }), i * 100); }); }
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
            <span style={{ fontSize: 12, color: C.flaw }}>Detecting Reasoning Errors</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.white, margin: "0 0 4px", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", fontStyle: "italic", letterSpacing: 0.5 }}>Interactive Walkthrough</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>TSA 2022 · Question 4</p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {stepsMeta.map(s => (<button key={s.id} onClick={() => setStep(s.id)} style={{ flex: 1, minWidth: 0, background: step === s.id ? C.accent : step > s.id ? "rgba(108,92,231,0.15)" : "#1e2030", border: `1px solid ${step === s.id ? C.accent : step > s.id ? C.accent + "44" : C.border}`, borderRadius: 10, padding: "10px 6px", cursor: "pointer", transition: "all 0.3s", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}><span style={{ fontSize: 14, fontWeight: 700, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, lineHeight: 1 }}>{s.id + 1}</span><span style={{ fontSize: 11, fontWeight: step === s.id ? 700 : 500, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, whiteSpace: "nowrap" }}>{s.label}</span></button>))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}><span style={{ background: C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white }}>{step + 1}</span><h2 style={{ fontSize: 17, fontWeight: 700, color: C.white, margin: 0 }}>{stepsMeta[step].title}</h2></div>

        {step === 0 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageRaw /></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>Read the passage carefully. <span style={{ color: C.vocab }}>Hover yellow terms</span> for definitions. This is a <strong style={{ color: C.white }}>Detecting Reasoning Errors</strong> question:</p>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following best illustrates the flaw in the above argument?"</em></div>
              <div style={{ marginTop: 12, background: C.flawBg, border: `1px solid ${C.flaw}44`, borderRadius: 10, padding: "12px 16px" }}><p style={{ margin: 0, fontSize: 13, color: C.flaw, lineHeight: 1.6 }}><strong>Reasoning Error questions</strong> ask you to find the logical mistake in an argument that might sound convincing. Your job is to identify exactly where the reasoning goes wrong: the point where the conclusion stops following from the evidence.</p></div>
            </div>
          </>
        )}

        {step === 1 && <ConclusionFinder onFound={() => {}} />}
        {step === 2 && <SpotTheFlawStep />}

        {step === 3 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Question</span><div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following best illustrates the flaw in the above argument?"</em></div></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageAnnotated /><div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}><span><span style={{ color: C.prem }}>■</span> Evidence</span><span><span style={{ color: C.concl }}>■</span> Conclusion</span></div></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 14 }}><p style={{ color: C.muted, fontSize: 14, margin: 0 }}><strong style={{ color: C.assum }}>Click each option</strong> to see why it's right or wrong:</p></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {opts.map((o, i) => (<OptionCard key={o.letter} o={o} expanded={expanded === o.letter} animate={optAnim[i]} onClick={() => setExpanded(p => p === o.letter ? null : o.letter)} />))}
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: 12, paddingBottom: 32 }}>
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} style={{ flex: 1, padding: "13px 20px", borderRadius: 10, border: `1px solid ${C.border}`, background: step === 0 ? C.card : "#1e2030", color: step === 0 ? C.muted : C.text, fontSize: 14, fontWeight: 600, cursor: step === 0 ? "not-allowed" : "pointer", opacity: step === 0 ? 0.4 : 1 }}>← Previous</button>
          <button onClick={() => setStep(Math.min(3, step + 1))} disabled={step === 3} style={{ flex: 1, padding: "13px 20px", borderRadius: 10, border: "none", background: step === 3 ? "#1e2030" : `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`, color: step === 3 ? C.muted : C.white, fontSize: 14, fontWeight: 600, cursor: step === 3 ? "not-allowed" : "pointer", opacity: step === 3 ? 0.4 : 1 }}>Next →</button>
        </div>
      </div>
    </div>
  );
}