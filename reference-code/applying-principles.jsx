import { useState, useEffect } from "react";

const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  prin: "#a29bfe", prinBg: "rgba(162,155,254,0.10)",
  ctx: "#c09875", ctxBg: "rgba(192,152,117,0.10)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
};

const stepsMeta = [
  { id: 0, label: "Read", title: "Read the Passage" },
  { id: 1, label: "Principle", title: "Extract the Principle" },
  { id: 2, label: "Practice", title: "Apply the Principle" },
  { id: 3, label: "Options", title: "Evaluate Each Option" },
];

const vocabDefs = {
  vaping: "The act of inhaling vapour produced by an electronic cigarette or similar device, as an alternative to smoking.",
  aerosol: "A suspension of fine solid particles or liquid droplets in air or another gas.",
  THC: "Tetrahydrocannabinol: the main psychoactive compound in cannabis. Some vaping oils contain THC.",
  fatigue: "Extreme tiredness resulting from physical or mental exertion, or from illness.",
  impose: "To force something to be accepted or put in place, especially a rule, restriction, or law.",
};

// Passage structure:
// - "background" = background information that sets up the situation (caramel brown, C.ctx / #c09875)
// - "principle" = the general "if... then..." rule (purple)
// - "conclusion" = the specific recommendation or claim the author makes (green)
//
// NOTE: Some Applying Principles passages have all three (background + principle + conclusion).
// Others are simpler: just background + principle, or even just a principle with examples.
// Label each phrase according to its actual role. Do NOT call background "evidence"
// unless the sentences genuinely serve as premises supporting the conclusion.

const phrases = [
  { id: "p1", text: "US health authorities have linked at least 18 deaths and more than 1000 cases of a mysterious lung illness with vaping (an alternative to smoking in which users inhale an aerosol, or vapour).", role: "background" },
  { id: "p2", text: "The symptoms include chest pain, fatigue and shortness of breath, and while doctors have not been able to establish what is causing the illness (and it has not been linked to any particular product), vaping oils containing THC appear to pose a greater risk.", role: "background" },
  { id: "p3", text: "However, if the level of risk is not well understood by doctors, people should, for the moment, still have the right to make their own choice.", role: "principle" },
  { id: "p4", text: "The government should not impose a ban on vaping until more research has been completed.", role: "conclusion" },
];

const principleQs = [
  { id: "pq1", prompt: "What is the key condition in this argument? What does the passage say about the level of risk?",
    options: [
      { id: "a", text: "The risk is well understood and proven dangerous", correct: false, fb: "The passage says the opposite. Doctors have not been able to establish what is causing the illness." },
      { id: "b", text: "The risk is not well understood yet", correct: true, fb: "" },
      { id: "c", text: "There is no risk at all", correct: false, fb: "The passage describes deaths and illnesses. There clearly is risk, it's just not fully understood." },
    ]},
  { id: "pq2", prompt: "Given that condition, what does the passage argue should happen?",
    options: [
      { id: "a", text: "Ban vaping immediately to be safe", correct: false, fb: "The passage argues the opposite: no ban while the risk is still unclear." },
      { id: "b", text: "Allow people to choose for themselves", correct: true, fb: "" },
      { id: "c", text: "Wait for more deaths before acting", correct: false, fb: "The passage doesn't argue for inaction on research. It argues against restricting freedom while research is ongoing." },
    ]},
];

const practiceScenarios = [
  { id: "s1", text: "A new food supplement has been linked to some allergic reactions, but scientists haven't identified which ingredient causes them. Someone argues the supplement should remain available until the cause is confirmed.", applies: true, fb: "The risk exists but isn't well understood, and the argument is against restriction. This matches the principle." },
  { id: "s2", text: "Asbestos is known to cause lung cancer with strong scientific evidence. An employer argues workers should still be free to choose whether to use protective equipment.", applies: false, fb: "The risk IS well understood here. The principle only applies when the risk is not yet clear. When harm is established, restricting freedom can be justified." },
  { id: "s3", text: "A theme park ride has caused several injuries, but engineers cannot determine the mechanical fault. The park argues it should stay open until the problem is identified.", applies: true, fb: "The risk is present but not understood. The argument is against closure (restriction) while the cause is unclear. Same principle, even if you might personally disagree with the conclusion." },
];

const opts = [
  { letter: "A", text: "More needs to be done to prosecute those who create scam emails as they always result in significant damage to those who respond.", ok: false,
    riskKnown: true, action: "Restrict (prosecute)", principle: "Risk IS known → restrict",
    expl: "The damage from scam emails is described as well understood: they 'always result in significant damage.' Because the risk is known and proven, calling for prosecution is justified by that knowledge. The passage's principle only applies when the risk is NOT well understood." },
  { letter: "B", text: "Planned passenger trips into space should not be cancelled on safety grounds, as we have not yet fully investigated the dangers involved.", ok: true,
    riskKnown: false, action: "Don't restrict (don't cancel)", principle: "Risk NOT known → don't restrict",
    expl: "The dangers of space travel have not been fully investigated (risk not understood), and the argument is against cancellation (don't restrict freedom). This is the exact same principle: when the risk is unclear, don't restrict people's choices." },
  { letter: "C", text: "We should not impose limits on gambling even though people who gamble more than a certain amount every month are almost certain to find themselves in financial difficulty in the future.", ok: false,
    riskKnown: true, action: "Don't restrict (no limits)", principle: "Risk IS known → don't restrict",
    expl: "This is the trickiest distractor. It argues against restriction, which looks similar. But the risk IS well understood: people who gamble heavily are 'almost certain' to face financial difficulty. The passage's principle requires that the risk be unclear. Here the risk is known and the argument ignores it." },
  { letter: "D", text: "It is right that speed limits are in place as they help to prevent accidents, which have a higher chance of causing serious injury when at greater speeds.", ok: false,
    riskKnown: true, action: "Restrict (speed limits)", principle: "Risk IS known → restrict",
    expl: "The risk of speeding is well understood: higher speeds cause more serious injuries. This supports restriction based on known risk. The passage's principle is the opposite: don't restrict when risk is unknown." },
  { letter: "E", text: "The rules preventing publication of incorrect information in the media are justified as such information causes considerable damage to the people reported on.", ok: false,
    riskKnown: true, action: "Restrict (prevent publication)", principle: "Risk IS known → restrict",
    expl: "The harm is clearly established: incorrect information 'causes considerable damage.' This justifies restriction based on known harm. The passage's principle only applies when harm is NOT yet established." },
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
      <p style={{ margin: 0 }}>US health authorities have linked at least 18 deaths and more than 1000 cases of a mysterious lung illness with <Vocab term="vaping">vaping</Vocab> (an alternative to smoking in which users inhale an <Vocab term="aerosol">aerosol</Vocab>, or vapour). The symptoms include chest pain, <Vocab term="fatigue">fatigue</Vocab> and shortness of breath, and while doctors have not been able to establish what is causing the illness (and it has not been linked to any particular product), vaping oils containing <Vocab term="THC">THC</Vocab> appear to pose a greater risk. However, if the level of risk is not well understood by doctors, people should, for the moment, still have the right to make their own choice. The government should not <Vocab term="impose">impose</Vocab> a ban on vaping until more research has been completed.</p>
    </div>
  );
}

function PassageAnnotated() {
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>
        <span style={{ color: C.ctx, backgroundColor: C.ctxBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.ctx}` }}>US health authorities have linked at least 18 deaths and more than 1000 cases of a mysterious lung illness with vaping (an alternative to smoking in which users inhale an aerosol, or vapour). The symptoms include chest pain, fatigue and shortness of breath, and while doctors have not been able to establish what is causing the illness (and it has not been linked to any particular product), vaping oils containing THC appear to pose a greater risk.</span>
        {" "}
        <span style={{ color: C.prin, backgroundColor: C.prinBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.prin}` }}>However, if the level of risk is not well understood by doctors, people should, for the moment, still have the right to make their own choice.</span>
        {" "}
        <span style={{ color: C.concl, backgroundColor: C.conclBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.concl}` }}>The government should not impose a ban on vaping until more research has been completed.</span>
      </p>
    </div>
  );
}

function PrincipleCard({ mini }) {
  const fs = mini ? 11 : 13;
  const pad = mini ? "8px 12px" : "14px 18px";
  return (
    <div style={{ background: C.prinBg, border: `1.5px solid ${C.prin}`, borderRadius: 10, padding: pad }}>
      <span style={{ background: `${C.prin}22`, border: `1px solid ${C.prin}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.prin, fontWeight: 700 }}>THE PRINCIPLE</span>
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "4px 10px" }}>
          <span style={{ fontSize: fs, color: C.prem, fontWeight: 600 }}>Risk NOT well understood</span>
        </div>
        <span style={{ fontSize: 16, color: C.prin }}>→</span>
        <div style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "4px 10px" }}>
          <span style={{ fontSize: fs, color: C.concl, fontWeight: 600 }}>Don't restrict personal freedom</span>
        </div>
      </div>
      {!mini && <p style={{ margin: "8px 0 0", fontSize: 12, color: C.muted, lineHeight: 1.5 }}>If the condition on the left is NOT met (risk IS known), the principle does not apply.</p>}
    </div>
  );
}

function PrincipleExtractor() {
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const [conclFound, setConclFound] = useState(false);
  const [prinFound, setPrinFound] = useState(false);
  const [hovId, setHovId] = useState(null);
  const [wrongClick, setWrongClick] = useState(null);

  const clickPhase = !conclFound ? "conclusion" : !prinFound ? "principle" : "done";
  const stage = (feedback.pq1 === "correct" ? 1 : 0) + (feedback.pq2 === "correct" ? 1 : 0);
  const allDone = stage === 2;

  const handlePhraseClick = (p) => {
    if (clickPhase === "done") return;
    if (clickPhase === "conclusion" && p.role === "conclusion") { setConclFound(true); setWrongClick(null); }
    else if (clickPhase === "principle" && p.role === "principle") { setPrinFound(true); setWrongClick(null); }
    else { setWrongClick(p.id); }
  };

  const handleQ = (qId, optId) => {
    if (feedback[qId] === "correct") return;
    const q = principleQs.find(x => x.id === qId);
    const o = q.options.find(x => x.id === optId);
    setAnswers(p => ({ ...p, [qId]: optId }));
    setFeedback(p => ({ ...p, [qId]: o.correct ? "correct" : "wrong" }));
  };

  const getColor = (p) => {
    if (conclFound && p.role === "conclusion") return { c: C.concl, bg: C.conclBg };
    if (prinFound && p.role === "principle") return { c: C.prin, bg: C.prinBg };
    if (prinFound && p.role === "background") return { c: C.ctx, bg: C.ctxBg };
    return null;
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
          <span style={{ background: C.prinBg, border: `1px solid ${C.prin}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prin, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 1</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            {clickPhase === "conclusion" && <>First, find the <strong style={{ color: C.concl }}>conclusion</strong>. What is the passage arguing should (or should not) happen?</>}
            {clickPhase === "principle" && <><strong style={{ color: C.ok }}>Conclusion found.</strong> Now find the <strong style={{ color: C.prin }}>principle</strong>. What general rule does the author use to justify their conclusion?</>}
            {clickPhase === "done" && <><strong style={{ color: C.ok }}>Both found.</strong> Now answer the questions below to build the principle.</>}
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>Passage</span>
          {clickPhase !== "done" && <span style={{ fontSize: 11, color: C.muted }}> · click the {clickPhase === "conclusion" ? "conclusion" : "principle"}</span>}
        </div>
        <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
          {phrases.map((p) => {
            const cl = getColor(p);
            const isH = hovId === p.id && clickPhase !== "done";
            const isW = wrongClick === p.id;
            return (
              <span key={p.id} style={{ cursor: clickPhase === "done" ? "default" : "pointer" }}
                onMouseEnter={() => clickPhase !== "done" && setHovId(p.id)}
                onMouseLeave={() => setHovId(null)}
                onClick={() => handlePhraseClick(p)}>
                <span style={{
                  color: cl ? cl.c : isW ? C.fail : "inherit",
                  backgroundColor: cl ? cl.bg : "transparent",
                  padding: cl ? "2px 4px" : 0, borderRadius: 3,
                  borderBottom: cl ? `2px solid ${cl.c}` : isH ? `2px solid ${C.muted}` : "none",
                  transition: "all 0.3s",
                }}>{p.text}</span>{" "}
              </span>
            );
          })}
        </div>
        {(conclFound || prinFound) && (
          <div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}>
            {prinFound && <span><span style={{ color: C.ctx }}>■</span> Context</span>}
            {prinFound && <span><span style={{ color: C.prin }}>■</span> Principle</span>}
            {conclFound && <span><span style={{ color: C.concl }}>■</span> Conclusion</span>}
          </div>
        )}
        {wrongClick && clickPhase !== "done" && (
          <div style={{ marginTop: 8, background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.fail }}>
              <strong>Try again.</strong> {clickPhase === "conclusion" ? "Look for the sentence that states what the government should or should not do." : "Look for the sentence that gives a general reason why people's freedom should be preserved."}
            </p>
          </div>
        )}
        {conclFound && !prinFound && !wrongClick && (
          <div style={{ marginTop: 8, background: `${C.concl}0a`, border: `1px solid ${C.concl}44`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.text }}><strong style={{ color: C.ok }}>Correct!</strong> The conclusion is that the government should not ban vaping yet. Now find the principle: the general rule that justifies this.</p>
          </div>
        )}
        {prinFound && (
          <div style={{ marginTop: 8, background: `${C.prin}0a`, border: `1px solid ${C.prin}44`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.text }}><strong style={{ color: C.prin }}>Correct!</strong> This is the underlying principle: if risk is not understood, freedom should be preserved.</p>
          </div>
        )}
      </div>

      {prinFound && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
          {principleQs.map((q, idx) => {
            const fb = feedback[q.id];
            const isC = fb === "correct";
            const prevDone = idx === 0 || feedback[principleQs[idx - 1].id] === "correct";
            if (!prevDone) return null;
            return (
              <div key={q.id} style={{ background: C.card, border: `1px solid ${isC ? C.prin + "44" : C.border}`, borderRadius: 14, padding: "16px 20px" }}>
                <p style={{ margin: "0 0 10px", fontSize: 14, color: C.text, lineHeight: 1.6 }}>
                  <span style={{ color: C.muted, fontSize: 12, marginRight: 8 }}>{idx + 1}.</span>{q.prompt}
                </p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {q.options.map(o => {
                    const sel = answers[q.id] === o.id;
                    const thisC = isC && o.correct;
                    const thisW = sel && !o.correct && fb === "wrong";
                    return (
                      <button key={o.id} onClick={() => handleQ(q.id, o.id)} style={{
                        padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                        border: `1.5px solid ${thisC ? C.prin : thisW ? C.fail : C.border}`,
                        background: thisC ? C.prinBg : thisW ? C.failBg : "transparent",
                        color: thisC ? C.prin : thisW ? C.fail : C.muted,
                        cursor: isC ? "default" : "pointer", opacity: isC && !thisC ? 0.3 : 1,
                        fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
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
      )}

      {allDone && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 24px", marginBottom: 18 }}>
          <PrincipleCard />
          <div style={{ marginTop: 14, background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>KEY SKILL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              For "Applying Principles" questions, the correct answer must match <strong style={{ color: C.prin }}>both parts</strong> of the principle: the same <strong style={{ color: C.prem }}>condition</strong> (risk not understood) and the same <strong style={{ color: C.concl }}>response</strong> (don't restrict). If the risk in an option IS well understood, the principle doesn't apply, regardless of whether the option argues for or against restriction.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function PracticeStep() {
  const [answers, setAnswers] = useState({});
  const [locked, setLocked] = useState({});
  const allDone = practiceScenarios.every(s => locked[s.id]);

  const handleClick = (sId, val) => {
    if (locked[sId]) return;
    const s = practiceScenarios.find(x => x.id === sId);
    setAnswers(p => ({ ...p, [sId]: val }));
    if (val === s.applies) setLocked(p => ({ ...p, [sId]: true }));
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.prinBg, border: `1px solid ${C.prin}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.prin, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 2</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            Before seeing the real options, practice applying the principle. For each scenario below, decide: does the principle apply?
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 20px", marginBottom: 18 }}>
        <PrincipleCard mini />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
        {practiceScenarios.map((s, i) => {
          const ans = answers[s.id];
          const isLocked = locked[s.id];
          const isWrong = ans !== undefined && ans !== s.applies && !isLocked;
          return (
            <div key={s.id} style={{ background: C.card, border: `1px solid ${isLocked ? C.ok + "44" : C.border}`, borderRadius: 14, padding: "16px 20px" }}>
              <p style={{ margin: "0 0 12px", fontSize: 14, color: C.text, lineHeight: 1.6 }}>
                <span style={{ color: C.muted, fontSize: 12, marginRight: 8 }}>Scenario {i + 1}</span>{s.text}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => handleClick(s.id, true)} style={{
                  padding: "8px 16px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                  border: `1.5px solid ${isLocked && s.applies ? C.ok : ans === true && isWrong ? C.fail : C.border}`,
                  background: isLocked && s.applies ? C.conclBg : ans === true && isWrong ? C.failBg : "transparent",
                  color: isLocked && s.applies ? C.ok : ans === true && isWrong ? C.fail : C.muted,
                  cursor: isLocked ? "default" : "pointer",
                  fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
                }}>Principle applies</button>
                <button onClick={() => handleClick(s.id, false)} style={{
                  padding: "8px 16px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                  border: `1.5px solid ${isLocked && !s.applies ? C.ok : ans === false && isWrong ? C.fail : C.border}`,
                  background: isLocked && !s.applies ? C.conclBg : ans === false && isWrong ? C.failBg : "transparent",
                  color: isLocked && !s.applies ? C.ok : ans === false && isWrong ? C.fail : C.muted,
                  cursor: isLocked ? "default" : "pointer",
                  fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
                }}>Does not apply</button>
              </div>
              {isWrong && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.fail, lineHeight: 1.5 }}><strong>Try again.</strong> Think about whether the risk is well understood or not.</p>
                </div>
              )}
              {isLocked && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: `${C.ok}0a`, border: `1px solid ${C.ok}44`, borderRadius: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.5 }}><strong style={{ color: C.ok }}>Correct!</strong> {s.fb}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allDone && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
          <div style={{ background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>PATTERN</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              The key test is always: <strong style={{ color: C.prem }}>is the risk well understood?</strong> If yes, the principle doesn't apply. If no, it does. Now apply this to the real options.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function MatchVisual({ o }) {
  return (
    <div style={{ background: "#151722", borderRadius: 10, padding: 16, marginTop: 10 }}>
      <p style={{ fontSize: 12, color: C.assum, fontWeight: 600, margin: "0 0 12px" }}>Does this match the principle?</p>
      <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200, background: "#1e2030", borderRadius: 8, padding: 12, border: `1px solid ${C.prin}44` }}>
          <p style={{ fontSize: 11, color: C.prin, fontWeight: 700, margin: "0 0 8px" }}>THE PRINCIPLE REQUIRES</p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <span style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 4, padding: "2px 6px", fontSize: 10, color: C.prem, fontWeight: 700 }}>RISK UNKNOWN</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 4, padding: "2px 6px", fontSize: 10, color: C.concl, fontWeight: 700 }}>DON'T RESTRICT</span>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 200, background: "#1e2030", borderRadius: 8, padding: 12, border: `1px solid ${o.ok ? C.ok : C.fail}44` }}>
          <p style={{ fontSize: 11, color: o.ok ? C.ok : C.fail, fontWeight: 700, margin: "0 0 8px" }}>OPTION {o.letter}</p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <span style={{ background: o.riskKnown ? C.failBg : C.premBg, border: `1px solid ${o.riskKnown ? C.fail : C.prem}`, borderRadius: 4, padding: "2px 6px", fontSize: 10, color: o.riskKnown ? C.fail : C.prem, fontWeight: 700 }}>
              {o.riskKnown ? "RISK KNOWN" : "RISK UNKNOWN"}
            </span>
            {o.riskKnown ? <span style={{ fontSize: 12, color: C.fail }}>✗</span> : <span style={{ fontSize: 12, color: C.ok }}>✓</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ background: o.action.includes("Don't") ? C.conclBg : C.failBg, border: `1px solid ${o.action.includes("Don't") ? C.concl : C.fail}`, borderRadius: 4, padding: "2px 6px", fontSize: 10, color: o.action.includes("Don't") ? C.concl : C.fail, fontWeight: 700 }}>
              {o.action.toUpperCase()}
            </span>
            {o.action.includes("Don't") ? <span style={{ fontSize: 12, color: C.ok }}>✓</span> : <span style={{ fontSize: 12, color: C.fail }}>✗</span>}
          </div>
        </div>
      </div>
      <div style={{ background: o.ok ? C.conclBg : C.failBg, borderRadius: 8, padding: "8px 12px", borderLeft: `3px solid ${o.ok ? C.ok : C.fail}` }}>
        <p style={{ margin: 0, fontSize: 12, color: o.ok ? C.ok : C.fail, lineHeight: 1.5, fontWeight: 600 }}>{o.principle}</p>
      </div>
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
              <div style={{ padding: "10px 14px", background: o.ok ? C.conclBg : C.failBg, borderRadius: 8, fontSize: 13, color: o.ok ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${o.ok ? C.ok : C.fail}` }}>
                {o.ok ? <span style={{ fontWeight: 700 }}>CORRECT: </span> : <span style={{ fontWeight: 700 }}>DOES NOT MATCH: </span>}
                {o.expl}
              </div>
              <div onClick={e => e.stopPropagation()}><MatchVisual o={o} /></div>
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
    if (step === 3) {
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
            <span style={{ fontSize: 12, color: "#9b8ec9" }}>Applying Principles</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.white, margin: "0 0 4px", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", fontStyle: "italic", letterSpacing: 0.5 }}>Interactive Walkthrough</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Practice Paper · Question 7</p>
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
              <span style={{ fontSize: 11, fontWeight: step === s.id ? 700 : 500, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, whiteSpace: "nowrap" }}>{s.label}</span>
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
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>Read the passage carefully. <span style={{ color: C.vocab }}>Hover yellow terms</span> for definitions. This is an <strong style={{ color: C.white }}>Applying Principles</strong> question:</p>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following best illustrates the principle underlying the argument?"</em></div>
              <div style={{ marginTop: 12, background: "rgba(155,142,201,0.10)", border: "1px solid #9b8ec944", borderRadius: 10, padding: "12px 16px" }}>
                <p style={{ margin: 0, fontSize: 13, color: "#9b8ec9", lineHeight: 1.6 }}>
                  <strong>Applying Principles questions</strong> ask you to find another situation where the same general rule from the passage applies. Ignore the topic entirely. The correct answer will have the same condition and the same response as the principle in the passage.
                </p>
              </div>
            </div>
          </>
        )}

        {step === 1 && <PrincipleExtractor />}
        {step === 2 && <PracticeStep />}

        {step === 3 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Question</span>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following best illustrates the principle underlying the argument?"</em></div>
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span>
              <PassageAnnotated />
              <div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}>
                <span><span style={{ color: C.ctx }}>■</span> Context</span>
                <span><span style={{ color: C.prin }}>■</span> Principle</span>
                <span><span style={{ color: C.concl }}>■</span> Conclusion</span>
              </div>
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 20px", marginBottom: 18 }}><PrincipleCard mini /></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 14 }}><p style={{ color: C.muted, fontSize: 14, margin: 0 }}><strong style={{ color: C.assum }}>Click each option</strong> to see whether it matches the principle:</p></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {opts.map((o, i) => (<OptionCard key={o.letter} o={o} expanded={expanded === o.letter} animate={optAnim[i]} onClick={() => setExpanded(p => p === o.letter ? null : o.letter)} />))}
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
          <button onClick={() => setStep(Math.min(3, step + 1))} disabled={step === 3} style={{
            flex: 1, padding: "13px 20px", borderRadius: 10, border: "none",
            background: step === 3 ? "#1e2030" : `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`,
            color: step === 3 ? C.muted : C.white,
            fontSize: 14, fontWeight: 600,
            cursor: step === 3 ? "not-allowed" : "pointer",
            opacity: step === 3 ? 0.4 : 1,
            fontFamily: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
          }}>Next →</button>
        </div>
      </div>
    </div>
  );
}