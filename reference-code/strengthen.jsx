import { useState, useEffect } from "react";

const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3a",
  accent: "#6c5ce7", accentLight: "#a29bfe",
  concl: "#55efc4", conclBg: "rgba(85,239,196,0.10)",
  prem: "#74b9ff", premBg: "rgba(116,185,255,0.10)",
  assum: "#fdcb6e", assumBg: "rgba(253,203,110,0.12)",
  ok: "#55efc4", fail: "#ff7675", failBg: "rgba(255,118,117,0.10)",
  weaken: "#fd79a8", weakenBg: "rgba(253,121,168,0.10)",
  strengthen: "#55efc4", strengthenBg: "rgba(85,239,196,0.10)",
  neutral: "#636e72", neutralBg: "rgba(99,110,114,0.10)",
  vocab: "#ffeaa7", text: "#e2e2e8", muted: "#8b8d9a", white: "#fff",
};

const stepsMeta = [
  { id: 0, label: "Read", title: "Read the Passage" },
  { id: 1, label: "Argument", title: "Map the Argument" },
  { id: 2, label: "Direction", title: "What Would Strengthen This?" },
  { id: 3, label: "Options", title: "Evaluate Each Option" },
];

const vocabDefs = {
  epidemic: "A widespread occurrence of an infectious disease in a community at a particular time.",
  Ebola: "A severe and often fatal viral disease causing fever, internal bleeding, and organ failure. It spreads through direct contact with bodily fluids.",
  contagious: "Able to be spread from one person to another through direct or indirect contact.",
  outlawed: "Made illegal; banned or prohibited by law.",
  collaborating: "Working together with someone on a shared task or goal.",
};

const phrases = [
  { id: "p1", text: "Countries can face various challenges in getting their populations to unite behind government policy during health emergencies.", role: "context" },
  { id: "p2", text: "The world's health agencies could learn from how Sierra Leone met its own challenges during a recent epidemic of Ebola, a dangerous and highly contagious disease.", role: "conclusion" },
  { id: "p3", text: "At the start of the epidemic, the government outlawed the activities of 'traditional' healers, who fulfil roles pertaining to funeral traditions and looking after the sick.", role: "evidence" },
  { id: "p4", text: "When the disease continued to spread, officials changed course and began collaborating with these community leaders.", role: "evidence" },
  { id: "p5", text: "Healers were supplied with protective clothing and trained on how to avoid catching or spreading the disease.", role: "evidence" },
  { id: "p6", text: "Allowed to work again, healers helped bring the epidemic under control by referring potential cases for treatment at 'modern' medical facilities.", role: "evidence" },
];

const dragSentences = [
  { id: "d1", text: "Countries face challenges uniting populations behind health policy.", isEvidence: false, feedback: "This is background context setting up the problem. It's not evidence of what Sierra Leone did." },
  { id: "d2", text: "Sierra Leone first banned traditional healers, but when Ebola kept spreading, they changed course and collaborated with them instead. Healers were trained, given protective clothing, and helped bring the epidemic under control.", isEvidence: true },
  { id: "d3", text: "The world's health agencies could learn from Sierra Leone's approach.", isEvidence: false, feedback: "This IS the conclusion. It's the claim the evidence is trying to support, not the evidence itself." },
];

const directionQs = [
  { id: "dq1", prompt: "The argument says other countries should learn from Sierra Leone's collaboration approach. What gap exists between the evidence and this conclusion?",
    options: [
      { id: "a", text: "We only know it worked in one specific case (Ebola in Sierra Leone)", correct: true, fb: "" },
      { id: "b", text: "We don't know how many healers were involved", correct: false, fb: "The number of healers isn't relevant to whether the approach is worth learning from. The gap is about whether one case is enough to recommend it globally." },
      { id: "c", text: "We don't know how dangerous Ebola is", correct: false, fb: "The passage tells us Ebola is 'dangerous and highly contagious.' This isn't a gap in the argument." },
    ]},
  { id: "dq2", prompt: "A piece of evidence that STRENGTHENS this argument would...",
    options: [
      { id: "a", text: "Show that the collaboration had additional benefits beyond controlling the disease", correct: true, fb: "" },
      { id: "b", text: "Show that Ebola is more dangerous than previously thought", correct: false, fb: "Making Ebola scarier doesn't strengthen the case for collaboration specifically. We need evidence that collaboration itself is more valuable." },
      { id: "c", text: "Show that Sierra Leone has a good healthcare system", correct: false, fb: "This would actually weaken the argument, since it would suggest the success was due to Sierra Leone's system rather than the collaboration approach." },
    ]},
];

const opts = [
  { letter: "A", text: "Collaborating with community leaders improves how a country's government is perceived by the citizens of other countries.", ok: false,
    impact: "No effect", impactColor: C.neutral, impactBg: C.neutralBg,
    expl: "The argument is about getting a country's own population to unite behind health policy. How other countries perceive the government is a completely different issue. International reputation doesn't help solve the core problem of domestic public cooperation during a health emergency." },
  { letter: "B", text: "Collaborating with community leaders necessitates transferring some funding away from 'modern' medical facilities.", ok: false,
    impact: "Weakens (if anything)", impactColor: C.weaken, impactBg: C.weakenBg,
    expl: "This introduces a cost to collaboration: it diverts resources from modern medicine. If anything, this is a reason NOT to adopt the approach, making it a potential weakener rather than a strengthener. To know the full impact, we'd need to weigh the cost against the benefit, but it certainly doesn't strengthen the case." },
  { letter: "C", text: "Collaborating with community leaders is more effective for contagious, versus non-contagious, illnesses.", ok: false,
    impact: "No effect", impactColor: C.neutral, impactBg: C.neutralBg,
    expl: "The argument is about whether collaboration works for health emergencies in general. Comparing its effectiveness across disease types is a separate question. Whether it works better for contagious diseases doesn't tell us anything additional about its value for the core problem: uniting populations behind health policy." },
  { letter: "D", text: "Collaborating with community leaders builds trust between health officials and the general public.", ok: true,
    impact: "Strengthens", impactColor: C.strengthen, impactBg: C.strengthenBg,
    expl: "The core challenge is getting populations to unite behind government health policy. If collaboration builds trust between officials and the public, that's an additional mechanism explaining why this approach works. It doesn't just control the disease; it solves the underlying problem the passage identifies. This directly reinforces the argument that other countries should learn from this approach." },
  { letter: "E", text: "Collaborating with community leaders will be welcomed more by some parts of a population than others.", ok: false,
    impact: "No effect", impactColor: C.neutral, impactBg: C.neutralBg,
    expl: "Every policy is welcomed differently by different groups. Saying some people welcome it more than others doesn't tell us whether the approach is effective overall. It doesn't strengthen or weaken the argument that health agencies should learn from this approach." },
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
      <p style={{ margin: 0 }}>Countries can face various challenges in getting their populations to unite behind government policy during health emergencies. The world's health agencies could learn from how Sierra Leone met its own challenges during a recent <Vocab term="epidemic">epidemic</Vocab> of <Vocab term="Ebola">Ebola</Vocab>, a dangerous and highly <Vocab term="contagious">contagious</Vocab> disease. At the start of the epidemic, the government <Vocab term="outlawed">outlawed</Vocab> the activities of 'traditional' healers, who fulfil roles pertaining to funeral traditions and looking after the sick. When the disease continued to spread, officials changed course and began <Vocab term="collaborating">collaborating</Vocab> with these community leaders. Healers were supplied with protective clothing and trained on how to avoid catching or spreading the disease. Allowed to work again, healers helped bring the epidemic under control by referring potential cases for treatment at 'modern' medical facilities.</p>
    </div>
  );
}

function PassageAnnotated() {
  return (
    <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
      <p style={{ margin: 0 }}>
        {"Countries can face various challenges in getting their populations to unite behind government policy during health emergencies. "}
        <span style={{ color: C.concl, backgroundColor: C.conclBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.concl}` }}>The world's health agencies could learn from how Sierra Leone met its own challenges during a recent epidemic of Ebola, a dangerous and highly contagious disease.</span>
        {" "}
        <span style={{ color: C.prem, backgroundColor: C.premBg, padding: "2px 4px", borderRadius: 3, borderBottom: `2px solid ${C.prem}` }}>At the start of the epidemic, the government outlawed the activities of 'traditional' healers, who fulfil roles pertaining to funeral traditions and looking after the sick. When the disease continued to spread, officials changed course and began collaborating with these community leaders. Healers were supplied with protective clothing and trained on how to avoid catching or spreading the disease. Allowed to work again, healers helped bring the epidemic under control by referring potential cases for treatment at 'modern' medical facilities.</span>
      </p>
    </div>
  );
}

function ArgumentMapper() {
  const [conclFound, setConclFound] = useState(false);
  const [hovId, setHovId] = useState(null);
  const [wrongClick, setWrongClick] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [placedIds, setPlacedIds] = useState([]);
  const [wrongDrag, setWrongDrag] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const allEvPlaced = dragSentences.filter(s => s.isEvidence).every(s => placedIds.includes(s.id));

  const handlePhraseClick = (p) => {
    if (conclFound) return;
    if (p.role === "conclusion") { setConclFound(true); setWrongClick(null); }
    else { setWrongClick(p.id); }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const id = e.dataTransfer.getData("text/plain");
    const s = dragSentences.find(x => x.id === id);
    if (!s) return;
    if (s.isEvidence) { setPlacedIds(p => [...p, id]); setWrongDrag(null); }
    else { setWrongDrag({ id, text: s.feedback }); }
    setDraggingId(null);
  };

  const getColor = (p) => {
    if (conclFound && p.role === "conclusion") return { c: C.concl, bg: C.conclBg };
    if (allEvPlaced && p.role === "evidence") return { c: C.prem, bg: C.premBg };
    return null;
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.concl, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 1</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            {!conclFound ? <>Find the <strong style={{ color: C.concl }}>conclusion</strong>. What is the author recommending that other countries do?</> :
            !allEvPlaced ? <><strong style={{ color: C.ok }}>Conclusion found.</strong> Now drag the <strong style={{ color: C.prem }}>key evidence</strong> into the box below.</> :
            <><strong style={{ color: C.ok }}>Argument mapped.</strong> Review the argument structure and the gap it needs to bridge.</>}
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>Passage</span>
          {!conclFound && <span style={{ fontSize: 11, color: C.muted }}> · click the conclusion</span>}
        </div>
        <div style={{ fontSize: 15.5, lineHeight: 2, color: C.text }}>
          {phrases.map((p) => {
            const cl = getColor(p);
            const isH = hovId === p.id && !conclFound;
            const isW = wrongClick === p.id;
            return (
              <span key={p.id} style={{ cursor: conclFound ? "default" : "pointer" }}
                onMouseEnter={() => !conclFound && setHovId(p.id)}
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
        {(conclFound || allEvPlaced) && (
          <div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}>
            <span><span style={{ color: C.concl }}>■</span> Conclusion</span>
            {allEvPlaced && <span><span style={{ color: C.prem }}>■</span> Evidence</span>}
          </div>
        )}
        {wrongClick && !conclFound && (
          <div style={{ marginTop: 8, background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.fail }}><strong>Try again.</strong> Which sentence makes a recommendation about what other countries should do? Look for the sentence that goes beyond describing Sierra Leone's experience.</p>
          </div>
        )}
        {conclFound && !allEvPlaced && !wrongClick && (
          <div style={{ marginTop: 8, background: `${C.concl}0a`, border: `1px solid ${C.concl}44`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.text }}><strong style={{ color: C.ok }}>Correct!</strong> The conclusion is that health agencies worldwide could learn from Sierra Leone's collaborative approach. The rest of the passage provides the evidence for why. Now identify that evidence.</p>
          </div>
        )}
      </div>

      {conclFound && !allEvPlaced && (
        <>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 24px", marginBottom: 18 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 12 }}>Passage sentences</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {dragSentences.map(s => {
                const placed = placedIds.includes(s.id);
                return (
                  <div key={s.id} draggable={!placed}
                    onDragStart={e => { e.dataTransfer.setData("text/plain", s.id); setDraggingId(s.id); }}
                    style={{ background: placed ? C.premBg : "#1e2030", border: `1.5px solid ${placed ? C.prem : C.border}`, borderRadius: 8, padding: "10px 14px", cursor: placed ? "default" : "grab", opacity: draggingId === s.id ? 0.4 : placed ? 0.5 : 1, transition: "all 0.3s", fontSize: 13, color: placed ? C.prem : C.text, lineHeight: 1.6, position: "relative" }}>
                    {placed && <span style={{ position: "absolute", top: 6, right: 10, fontSize: 10, color: C.ok, fontWeight: 700 }}>PLACED</span>}
                    {s.text}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Reasoning chain</span>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                style={{ width: "100%", minHeight: 70, boxSizing: "border-box", background: dragOver ? "rgba(116,185,255,0.08)" : "#151722", border: `2px dashed ${dragOver ? C.prem : C.border}`, borderRadius: 10, padding: "12px 16px", transition: "all 0.3s" }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.muted }}>EVIDENCE</span>
                {placedIds.length === 0 && !dragOver && <p style={{ margin: "6px 0 0", fontSize: 13, color: C.muted, fontStyle: "italic" }}>Drag a sentence here</p>}
                {dragOver && placedIds.length === 0 && <p style={{ margin: "6px 0 0", fontSize: 13, color: C.prem }}>Drop here</p>}
                {placedIds.map(id => { const s = dragSentences.find(x => x.id === id); return <p key={id} style={{ margin: "6px 0 0", fontSize: 13, color: C.prem, lineHeight: 1.5 }}>{s.text}</p>; })}
              </div>
              {wrongDrag && (
                <div style={{ width: "100%", background: C.failBg, border: `1px solid ${C.fail}44`, borderRadius: 10, padding: "10px 16px", marginTop: 8, boxSizing: "border-box" }}>
                  <p style={{ margin: 0, fontSize: 13, color: C.white, lineHeight: 1.6 }}><strong style={{ color: C.fail }}>Try again.</strong> {wrongDrag.text}</p>
                </div>
              )}
              <SmallArrow color={C.prem} />
              <div style={{ background: C.conclBg, border: `1.5px solid ${C.concl}`, borderRadius: 10, padding: "10px 16px", width: "100%", boxSizing: "border-box" }}>
                <span style={{ background: `${C.concl}22`, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.concl, fontWeight: 700 }}>CONCLUSION</span>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: C.concl, lineHeight: 1.5 }}>The world's health agencies could learn from Sierra Leone's collaboration approach.</p>
              </div>
            </div>
          </div>
        </>
      )}

      {allEvPlaced && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Reasoning chain</span>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ background: "#1e2030", border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 16px", width: "100%", boxSizing: "border-box", textAlign: "center" }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: C.muted }}>THE PROBLEM</span>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: C.text, lineHeight: 1.4 }}>Countries struggle to unite populations behind health policy</p>
            </div>
            <SmallArrow color={C.prem} />
            <div style={{ background: C.premBg, border: `1.5px solid ${C.prem}`, borderRadius: 10, padding: "10px 16px", width: "100%", boxSizing: "border-box" }}>
              <span style={{ background: `${C.prem}22`, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.prem, fontWeight: 700 }}>EVIDENCE</span>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: C.text, lineHeight: 1.5 }}>Sierra Leone banned healers → disease kept spreading → switched to collaboration → healers trained and equipped → epidemic brought under control</p>
            </div>
            <SmallArrow color={C.assum} />
            <div style={{ background: C.assumBg, border: `2px dashed ${C.assum}`, borderRadius: 10, padding: "10px 16px", width: "100%", boxSizing: "border-box", textAlign: "center" }}>
              <span style={{ fontSize: 12, color: C.assum, fontWeight: 700 }}>THE GAP</span>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: C.text, lineHeight: 1.5 }}>We know collaboration helped control the disease. But does it also help solve the <strong style={{ color: C.assum }}>core problem</strong>: uniting populations behind government policy?</p>
            </div>
            <SmallArrow color={C.concl} />
            <div style={{ background: C.conclBg, border: `1.5px solid ${C.concl}`, borderRadius: 10, padding: "10px 16px", width: "100%", boxSizing: "border-box" }}>
              <span style={{ background: `${C.concl}22`, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.concl, fontWeight: 700 }}>CONCLUSION</span>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: C.concl, lineHeight: 1.5 }}>The world's health agencies could learn from this approach.</p>
            </div>
          </div>

          <div style={{ marginTop: 14, background: C.assumBg, border: `1px solid ${C.assum}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>THE ARGUMENT IN A NUTSHELL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              <span style={{ color: C.prem }}>Sierra Leone collaborated with traditional healers and brought Ebola under control</span> → <span style={{ color: C.assum }}>but does collaboration also help unite populations behind policy?</span> → <span style={{ color: C.concl }}>the world should learn from this approach.</span>
            </p>
          </div>

          <div style={{ marginTop: 12, background: C.strengthenBg, border: `1px solid ${C.strengthen}44`, borderRadius: 10, padding: "12px 16px" }}>
            <span style={{ background: `${C.strengthen}22`, border: `1px solid ${C.strengthen}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.strengthen, fontWeight: 700 }}>KEY SKILL</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              To <strong style={{ color: C.strengthen }}>strengthen</strong> this argument, you need evidence that <strong style={{ color: C.assum }}>bridges the gap</strong>: something showing collaboration doesn't just control disease, but also helps solve the broader challenge of getting populations to cooperate with government health policy.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function DirectionStep() {
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const stage = (feedback.dq1 === "correct" ? 1 : 0) + (feedback.dq2 === "correct" ? 1 : 0);
  const allDone = stage === 2;

  const handleClick = (qId, optId) => {
    if (feedback[qId] === "correct") return;
    const q = directionQs.find(x => x.id === qId);
    const o = q.options.find(x => x.id === optId);
    setAnswers(p => ({ ...p, [qId]: optId }));
    setFeedback(p => ({ ...p, [qId]: o.correct ? "correct" : "wrong" }));
  };

  return (
    <div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ background: C.strengthenBg, border: `1px solid ${C.strengthen}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.strengthen, fontWeight: 700, whiteSpace: "nowrap" }}>STEP 2</span>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            Before seeing the real options, think about what kind of evidence would <strong style={{ color: C.strengthen }}>strengthen</strong> this argument.
          </p>
        </div>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 20px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ background: C.premBg, border: `1px solid ${C.prem}`, borderRadius: 6, padding: "4px 10px" }}>
            <span style={{ fontSize: 12, color: C.prem, fontWeight: 600 }}>Collaboration worked</span>
          </div>
          <span style={{ fontSize: 14, color: C.muted }}>→</span>
          <div style={{ background: C.assumBg, border: `1px dashed ${C.assum}`, borderRadius: 6, padding: "4px 10px" }}>
            <span style={{ fontSize: 12, color: C.assum, fontWeight: 600 }}>Gap: does it unite populations?</span>
          </div>
          <span style={{ fontSize: 14, color: C.muted }}>→</span>
          <div style={{ background: C.conclBg, border: `1px solid ${C.concl}`, borderRadius: 6, padding: "4px 10px" }}>
            <span style={{ fontSize: 12, color: C.concl, fontWeight: 600 }}>World should learn</span>
          </div>
          <span style={{ fontSize: 14, color: C.muted }}>←</span>
          <div style={{ background: C.strengthenBg, border: `1px dashed ${C.strengthen}`, borderRadius: 6, padding: "4px 10px" }}>
            <span style={{ fontSize: 12, color: C.strengthen, fontWeight: 600 }}>Bridge here</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
        {directionQs.map((q, idx) => {
          const fb = feedback[q.id];
          const isC = fb === "correct";
          const prevDone = idx === 0 || feedback[directionQs[idx - 1].id] === "correct";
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
            <span style={{ background: `${C.assum}22`, border: `1px solid ${C.assum}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: C.assum, fontWeight: 700 }}>PATTERN</span>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: C.text, lineHeight: 1.6 }}>
              For strengthen questions, find the <strong style={{ color: C.assum }}>gap</strong> between the evidence and the conclusion. The correct answer will provide a new piece of information that bridges that gap, making the conclusion more likely to follow from the evidence. Here, any evidence that collaboration helps <em>unite populations behind health policy</em> (not just control disease) would strengthen the argument.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function ImpactVisual({ o }) {
  const ic = o.impactColor;
  return (
    <div style={{ background: "#151722", borderRadius: 10, padding: 16, marginTop: 10 }}>
      <p style={{ fontSize: 12, color: C.assum, fontWeight: 600, margin: "0 0 12px" }}>Impact on the argument</p>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        <div style={{ background: C.assumBg, border: `1px dashed ${C.assum}`, borderRadius: 8, padding: "8px 12px", width: "100%", boxSizing: "border-box", textAlign: "center" }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: C.assum }}>THE GAP</span>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: C.text, lineHeight: 1.4 }}>Does collaboration help unite populations behind health policy?</p>
        </div>
        <div style={{ padding: "4px 0", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 2, height: 8, background: ic + "66" }} />
          <span style={{ fontSize: 9, fontWeight: 700, color: ic }}>{o.impact === "Strengthens" ? "BRIDGED BY" : o.impact.includes("Weakens") ? "WIDENED BY" : "NOT ADDRESSED BY"}</span>
          <div style={{ width: 2, height: 8, background: ic + "66" }} />
          <div style={{ width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `6px solid ${ic}88` }} />
        </div>
        <div style={{ background: o.impactBg, border: `1.5px solid ${ic}`, borderRadius: 8, padding: "8px 12px", width: "100%", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ background: `${ic}22`, border: `1px solid ${ic}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: ic, fontWeight: 700 }}>{o.impact.toUpperCase()}</span>
            <span style={{ fontSize: 11, color: C.text }}>Option {o.letter}</span>
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: C.muted, lineHeight: 1.4 }}>{o.text}</p>
        </div>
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
              <div style={{ marginBottom: 8 }}>
                <span style={{ background: `${o.impactColor}22`, border: `1px solid ${o.impactColor}`, borderRadius: 6, padding: "2px 8px", fontSize: 10, color: o.impactColor, fontWeight: 700 }}>{o.impact.toUpperCase()}</span>
              </div>
              <div style={{ padding: "10px 14px", background: o.ok ? C.conclBg : C.failBg, borderRadius: 8, fontSize: 13, color: o.ok ? C.concl : C.fail, lineHeight: 1.6, borderLeft: `3px solid ${o.ok ? C.ok : C.fail}` }}>
                {o.ok ? <span style={{ fontWeight: 700 }}>CORRECT: </span> : <span style={{ fontWeight: 700 }}>DOES NOT STRENGTHEN: </span>}
                {o.expl}
              </div>
              <div onClick={e => e.stopPropagation()}><ImpactVisual o={o} /></div>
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
            <span style={{ fontSize: 12, color: "#00b894" }}>Strengthening an Argument</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.white, margin: "0 0 4px", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", fontStyle: "italic", letterSpacing: 0.5 }}>Interactive Walkthrough</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Practice Paper · Question 20</p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {stepsMeta.map(s => (<button key={s.id} onClick={() => setStep(s.id)} style={{ flex: 1, minWidth: 0, background: step === s.id ? C.accent : step > s.id ? "rgba(108,92,231,0.15)" : "#1e2030", border: `1px solid ${step === s.id ? C.accent : step > s.id ? C.accent + "44" : C.border}`, borderRadius: 10, padding: "10px 6px", cursor: "pointer", transition: "all 0.3s", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}><span style={{ fontSize: 14, fontWeight: 700, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, lineHeight: 1 }}>{s.id + 1}</span><span style={{ fontSize: 11, fontWeight: step === s.id ? 700 : 500, color: step === s.id ? C.white : step > s.id ? C.accentLight : C.muted, whiteSpace: "nowrap" }}>{s.label}</span></button>))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}><span style={{ background: C.accent, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.white }}>{step + 1}</span><h2 style={{ fontSize: 17, fontWeight: 700, color: C.white, margin: 0 }}>{stepsMeta[step].title}</h2></div>

        {step === 0 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageRaw /></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 18 }}>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>Read the passage carefully. <span style={{ color: C.vocab }}>Hover yellow terms</span> for definitions. This is a <strong style={{ color: C.white }}>Strengthening an Argument</strong> question:</p>
              <div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following, if true, most strengthens the argument?"</em></div>
              <div style={{ marginTop: 12, background: "rgba(0,184,148,0.10)", border: "1px solid #00b89444", borderRadius: 10, padding: "12px 16px" }}>
                <p style={{ margin: 0, fontSize: 13, color: "#00b894", lineHeight: 1.6 }}>
                  <strong>Strengthen questions</strong> introduce new information that isn't in the passage. Your job is to find the one piece of information that, if true, would most support the argument by bridging the gap between the evidence and the conclusion.
                </p>
              </div>
            </div>
          </>
        )}

        {step === 1 && <ArgumentMapper />}
        {step === 2 && <DirectionStep />}

        {step === 3 && (
          <>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Question</span><div style={{ background: "#252839", border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 18px", fontSize: 14, color: C.white, lineHeight: 1.6 }}><em>"Which one of the following, if true, most strengthens the argument?"</em></div></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}><span style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 14 }}>Passage</span><PassageAnnotated /><div style={{ marginTop: 12, display: "flex", gap: 10, fontSize: 11, color: C.muted }}><span><span style={{ color: C.prem }}>■</span> Evidence</span><span><span style={{ color: C.concl }}>■</span> Conclusion</span></div></div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 20px", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>THE GAP:</span>
                <div style={{ background: C.assumBg, border: `1px dashed ${C.assum}`, borderRadius: 6, padding: "4px 10px" }}>
                  <span style={{ fontSize: 12, color: C.assum, fontWeight: 600 }}>Does collaboration help unite populations behind health policy?</span>
                </div>
              </div>
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 24px", marginBottom: 14 }}><p style={{ color: C.muted, fontSize: 14, margin: 0 }}><strong style={{ color: C.assum }}>Click each option</strong> to assess its impact on the argument:</p></div>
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