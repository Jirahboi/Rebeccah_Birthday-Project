import React, { useEffect, useRef, useState } from "react";

/*
  src/pages/BirthdayPage.jsx
  - 16 slides (button-controlled)
  - Theme: Soft Pink (Theme A)
  - Sound effects via WebAudio (no external files)
  - Uses local SVG assets in /assets
  - Self-injects CSS on mount
*/

export default function BirthdayPage() {
  const [page, setPage] = useState(1);
  const [popped, setPopped] = useState([false,false,false,false]);
  const [decorated, setDecorated] = useState(false);
  const [candleLit, setCandleLit] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const confettiRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    if (document.getElementById("birthday-page-styles")) return;
    const css = `:root{
  --bg1: #fff4fb;
  --card: #fff;
  --pink-1: #ffd6ea;
  --pink-2: #ffb3da;
  --accent: #ff5fa8;
  --muted: rgba(0,0,0,0.6);
  --shadow: 0 10px 30px rgba(255, 95, 155, 0.12);
}
*{box-sizing:border-box}
.bd-page-root{min-height:100vh; display:flex; align-items:center; justify-content:center; background:linear-gradient(180deg, #fff0f8 0%, #ffe9f6 100%); padding:20px; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;}
.bd-card{width:100%; max-width:760px; background: var(--card); border-radius:18px; padding:28px; box-shadow: var(--shadow); text-align:center; position:relative; overflow:hidden;}
.slide { animation: popIn .36s ease both; min-height:320px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; }
@keyframes popIn { from{ transform: scale(.96); opacity: 0 } to { transform: scale(1); opacity: 1 } }

.title { font-size:24px; color: #6a104a; font-weight:700; }
.subtitle { color: var(--muted); max-width:680px; line-height:1.5; }
.big-number { font-size:110px; font-weight:900; color: #ff6fae; text-shadow: 0 6px 18px rgba(255, 80, 150, .12); border-radius:200px; width:170px; height:170px; display:flex; align-items:center; justify-content:center; background: linear-gradient(135deg,var(--pink-1),var(--pink-2)); }
.btn-row { display:flex; gap:12px; margin-top:12px; }
.btn { padding:10px 18px; border-radius:12px; border:none; cursor:pointer; font-weight:700; background:linear-gradient(90deg,var(--pink-2),var(--accent)); color:white; box-shadow:0 6px 18px rgba(255,95,160,0.12); }
.btn.alt { background: linear-gradient(90deg,#ffb3c9,#ff83b3); }
.btn.ghost { background: transparent; color:var(--accent); box-shadow:none; border:2px solid rgba(255,95,160,0.12); }

/* cake */
.cake-box{display:flex;flex-direction:column;align-items:center;gap:8px}
.cake-svg{width:220px;height:160px}
.decorations { display:flex; gap:8px; align-items:center; margin-top:6px; }
.dec-dot{width:16px;height:16px;border-radius:999px;background:linear-gradient(180deg,#fff,#ffd6ea);box-shadow:0 2px 6px rgba(255,80,150,0.14) }

/* candle */
.candle{ width:8px;height:40px;background:#ff6b8f;border-radius:4px; position:relative; margin-top:-20px}
.flame{ width:10px;height:14px;border-radius:50%; background: radial-gradient(circle at 40% 30%, #fff4a3 0%, #ffd86b 30%, #ff9a3a 60%); position:relative; top:-26px; opacity:0; transform:translateY(-6px) scale(.8); transition: all .28s ease }
.flame.on{ opacity:1; transform:translateY(0) scale(1); filter: drop-shadow(0 8px 18px rgba(255,160,120,0.25)); }

/* confetti */
.confetti-layer{ position:absolute; inset:0; pointer-events:none; z-index:4 }
.confetti-piece{ position:absolute; width:10px; height:14px; border-radius:2px; opacity:0; transform:translateY(-20px) rotate(10deg); animation: confettiFall linear forwards; }
@keyframes confettiFall {
  to { transform: translateY(110vh) rotate(720deg); opacity:1 }
}

/* balloons */
.balloon-row{ display:flex; gap:12px; justify-content:center; margin-top:12px; flex-wrap:wrap}
.balloon{ width:78px; height:90px; border-radius:60% 60% 50% 50%; display:flex; align-items:center; justify-content:center; font-weight:700; color:white; cursor:pointer; box-shadow:0 8px 20px rgba(0,0,0,0.08) }
.balloon.pink{ background: linear-gradient(180deg,#ff9fc8,#ff6fae) }
.balloon.yellow{ background: linear-gradient(180deg,#ffdca6,#ffc077); }
.balloon.green{ background: linear-gradient(180deg,#baf3c9,#6ee69f); color:#2c5f45 }
.balloon.blue{ background: linear-gradient(180deg,#bfe7ff,#7fcfff); color:#083a57 }
.balloon.popped{ opacity:0.18; transform: scale(.6) rotate(-8deg); transition: all .28s ease }

/* cards row */
.cards-row{ display:flex; gap:10px; overflow:auto; padding:12px; justify-content:center; margin-top:8px }
.mini-card{ min-width:140px; padding:12px; border-radius:12px; background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.02)); box-shadow: 0 6px 18px rgba(0,0,0,0.04) }

/* gift */
.gift{ font-size:72px; transform-origin:center center; transition: transform .45s ease }
.gift.open{ transform: translateY(-6px) rotate(-6deg) scale(1.06) }

/* small */
.muted{ color:var(--muted); font-size:14px }
.bottom-row{ display:flex; gap:12px; justify-content:center; margin-top:18px }

@media (max-width:640px){
  .big-number{ width:120px;height:120px;font-size:72px }
  .bd-card{ padding:18px }
}
`;
    const s = document.createElement("style");
    s.id = "birthday-page-styles";
    s.innerHTML = css;
    document.head.appendChild(s);
  }, []);

  function ensureAudioContext() {
    if (!audioCtxRef.current) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioContext();
      } catch (e) {
        audioCtxRef.current = null;
      }
    }
  }

  function playPop() {
    ensureAudioContext();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(880 + Math.random() * 120, ctx.currentTime);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.24);
  }

  function playCandle() {
    ensureAudioContext();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(600, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    o.connect(g); g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.95);
  }

  function playConfetti() {
    ensureAudioContext();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    for (let i = 0; i < 4; i++) {
      const o = ctx.createOscillator();
      o.type = ["sine","triangle","square","sawtooth"][i % 4];
      o.frequency.setValueAtTime(300 + Math.random() * 500, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.01 + Math.random()*0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5 + Math.random()*0.6);
      o.connect(g); g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.6 + Math.random()*0.8);
    }
  }

  function playGift() {
    ensureAudioContext();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(420, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    o.connect(g); g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.7);
  }

  function triggerConfetti() {
    setConfetti(true);
    playConfetti();
    const layer = confettiRef.current;
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ff9fc8","#ffb3da","#fff1f8","#ffd6ea","#ffa6c9","#ffd6a8"];
    for (let i = 0; i < 36; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = `${-10 - Math.random() * 10}%`;
      el.style.background = colors[i % colors.length];
      el.style.animationDuration = `${2.2 + Math.random() * 1.2}s`;
      el.style.transform = `rotate(${Math.random()*360}deg)`;
      layer.appendChild(el);
    }
    setTimeout(() => {
      if (layer) layer.innerHTML = "";
      setConfetti(false);
    }, 3000);
  }

  function userGesture(fn) {
    return () => {
      ensureAudioContext();
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().then(fn).catch(fn);
      } else {
        fn();
      }
    };
  }

  function handleDecorate() {
    playPop();
    setDecorated(true);
    setTimeout(() => setPage(4), 700);
  }

  function handleLightCandle() {
    userGesture(() => {
      setCandleLit(true);
      playCandle();
      setTimeout(() => {
        triggerConfetti();
        setTimeout(() => setPage(5), 900);
      }, 600);
    })();
  }

  function handlePop(i) {
    playPop();
    const copy = [...popped];
    if (!copy[i]) {
      copy[i] = true;
      setPopped(copy);
      if (copy.every(Boolean)) {
        setTimeout(() => {
          triggerConfetti();
          setTimeout(() => setPage(11), 900);
        }, 500);
      }
    }
  }

  function handleOpenGift() {
    playGift();
    setGiftOpen(true);
    setTimeout(() => triggerConfetti(), 500);
  }

  function goNext() {
    playPop();
    setPage((p) => Math.min(16, p + 1));
  }
  function goPrev() {
    playPop();
    setPage((p) => Math.max(1, p - 1));
  }
  function replay() {
    setPage(1);
    setPopped([false,false,false,false]);
    setDecorated(false);
    setCandleLit(false);
    setGiftOpen(false);
    setConfetti(false);
  }

  function Cake({ lit }) {
    return (
      <div className="cake-box" aria-hidden>
        <img src="/assets/cake.svg" className="cake-svg" alt="cake" />
        <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: -16 }}>
          <div className="candle" aria-hidden>
            <div className={`flame ${lit ? "on" : ""}`} />
          </div>
        </div>
        {decorated && (
          <div className="decorations" aria-hidden>
            <div className="dec-dot" />
            <div className="dec-dot" />
            <div className="dec-dot" />
            <div className="dec-dot" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bd-page-root" onClick={() => {}}>
      <div className="bd-card" role="main" aria-live="polite">
        <div ref={confettiRef} className="confetti-layer" aria-hidden />

        {page === 1 && (
          <div className="slide">
            <div className="big-number">3</div>
            <div className="title">Crafting your special moment…</div>
            <div className="subtitle muted">Get ready — a little surprise is being prepared just for you.</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(2)}>Next</button>
            </div>
          </div>
        )}

        {page === 2 && (
          <div className="slide">
            <img src="/assets/panda.svg" alt="panda" style={{ width: 140, height: 140 }} />
            <div className="title">A Cutiepie was born today, 21 years ago! Yes, it's YOU!</div>
            <div className="subtitle">A little surprise awaits…</div>
            <div className="btn-row">
              <button className="btn" onClick={() => { playPop(); setPage(3); }}>Start the surprise</button>
            </div>
          </div>
        )}

        {page === 3 && (
          <div className="slide">
            <Cake lit={false} />
            <div className="title">Time to Decorate!</div>
            <div className="subtitle muted">Add cute decorations to the cake.</div>
            <div className="btn-row">
              <button className="btn" onClick={() => handleDecorate()}>🎉 Decorate</button>
              <button className="btn alt" onClick={() => setPage(4)}>Skip</button>
            </div>
          </div>
        )}

        {page === 4 && (
          <div className="slide">
            <Cake lit={false} />
            <div className="title">Light the Candle</div>
            <div className="subtitle muted">Now let's light the candle for the wish.</div>
            <div className="btn-row">
              <button className="btn" onClick={() => handleLightCandle()}>🔥 Light the Candle</button>
              <button className="btn ghost" onClick={() => setPage(5)}>Skip</button>
            </div>
          </div>
        )}

        {page === 5 && (
          <div className="slide">
            <Cake lit={candleLit} />
            <div style={{ fontSize: 24, fontWeight: 800, color: "#6a1050" }}>Happy Birthday, Cutiepiee!</div>
            <div className="subtitle muted">Make a wish and enjoy the moment.</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(6)}>Next</button>
            </div>
          </div>
        )}

        {page === 6 && (
          <div className="slide">
            <div className="title">The Sweetest Wish</div>
            <div className="subtitle">Happy Birthday, Cutiepiee!</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(7)}>Next</button>
            </div>
          </div>
        )}

        {page === 7 && (
          <div className="slide">
            <div className="title">Pop the Balloons!</div>
            <div className="balloon-row" aria-hidden>
              <button className={`balloon pink ${popped[0] ? "popped" : ""}`} onClick={() => handlePop(0)}>{popped[0] ? "💥" : "You"}</button>
              <button className={`balloon yellow ${popped[1] ? "popped" : ""}`} onClick={() => handlePop(1)}>{popped[1] ? "💥" : "are"}</button>
              <button className={`balloon green ${popped[2] ? "popped" : ""}`} onClick={() => handlePop(2)}>{popped[2] ? "💥" : "a"}</button>
              <button className={`balloon blue ${popped[3] ? "popped" : ""}`} onClick={() => handlePop(3)}>{popped[3] ? "💥" : "Cutiee"}</button>
            </div>
            <div className="subtitle muted">Pop all 4 balloons</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(8)}>Start Challenge</button>
            </div>
          </div>
        )}

        {page === 8 && (
          <div className="slide">
            <div className="title">Balloon Challenge Begins</div>
            <div className="subtitle">Click each balloon to reveal the words.</div>
            <div className="balloon-row small" style={{ marginTop: 12 }}>
              {[0,1,2,3].map(i => (
                <button key={i} className={`balloon ${i===0?'pink':''} ${i===1?'yellow':''} ${i===2?'green':''} ${i===3?'blue':''} ${popped[i] ? 'popped':''}`} onClick={() => handlePop(i)}>{popped[i] ? "💥" : (i===0?'You':i===1?'are':i===2?'a':'Cutiee')}</button>
              ))}
            </div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(9)}>Next</button>
            </div>
          </div>
        )}

        {page === 9 && (
          <div className="slide">
            <div className="title">You Are…</div>
            <div className="subtitle muted">One step closer to the surprise.</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(10)}>Next</button>
            </div>
          </div>
        )}

        {page === 10 && (
          <div className="slide">
            <div className="title">You Are a…</div>
            <div className="subtitle muted">Almost there…</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(11)}>Pop Last Balloon</button>
            </div>
          </div>
        )}

        {page === 11 && (
          <div className="slide">
            <div className="title big">You Are a Cutiee! 💫</div>
            <div className="subtitle muted">All balloons revealed — here's your message.</div>
            <div className="btn-row">
              <button className="btn primary" onClick={() => setPage(12)}>Next →</button>
            </div>
          </div>
        )}

        {page === 12 && (
          <div className="slide">
            <div className="title">Some Sweet Moments</div>
            <div className="subtitle muted">(Swipe the cards)</div>
            <div className="cards-row" aria-hidden>
              <div className="mini-card">💗 Moment 1</div>
              <div className="mini-card">💛 Moment 2</div>
              <div className="mini-card">💜 Moment 3</div>
            </div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(13)}>Open My Message</button>
            </div>
          </div>
        )}

        {page === 13 && (
          <div className="slide">
            <div className="title">A Special Message Awaits</div>
            <div className="card-message" style={{ marginTop: 8, fontWeight: 700 }}>🎈 Happy BIRTHDAY To you</div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(14)}>Next →</button>
            </div>
          </div>
        )}

        {page === 14 && (
          <div className="slide">
            <div className="message-block">
              "Happy Birthday, Cutiepie! You deserve all the happiness, love, and smiles
              in the world today and always. You make everything brighter with your
              kindness and smile. I hope your day is filled with laughter, surprises,
              and moments that make your heart happy."
            </div>
            <div className="btn-row">
              <button className="btn" onClick={() => setPage(15)}>Next →</button>
            </div>
          </div>
        )}

        {page === 15 && (
          <div className="slide">
            <img src="/assets/gift.svg" alt="gift" className={`gift ${giftOpen? 'open':''}`} style={{width:92,height:92}} />
            <div className="subtitle muted">Tap the gift</div>
            <div className="btn-row">
              <button className="btn" onClick={() => { handleOpenGift(); setTimeout(()=>setPage(16),1200); }}>Tap the Gift</button>
            </div>
          </div>
        )}

        {page === 16 && (
          <div className="slide">
            <div className="title">Lots of Love for You ❤️</div>
            <div className="subtitle muted" style={{ maxWidth: 640 }}>
              Once again, Happy Birthday! Hope you loved your surprise.
            </div>
            <div className="btn-row">
              <button className="btn alt" onClick={() => replay()}>Replay</button>
              <button className="btn ghost" onClick={() => setPage(1)}>Start Over</button>
            </div>
          </div>
        )}

        <div style={{ marginTop: 18 }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
            {page > 1 && page < 16 && <button className="btn ghost" onClick={() => goPrev()}>Back</button>}
            {page < 16 && <button className="btn ghost" onClick={() => goNext()}>Next</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
