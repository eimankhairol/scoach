// src/pages/Landing.jsx
import { useEffect, useState } from "react";

const STRAVA_AUTH_URL = "http://localhost:5001/auth/strava";

const emojis = ["🏃", "🚴", "🥵", "💨", "🏅", "⚡", "👟", "🫁"];
const taglines = [
  "your runs, but make it data",
  "strava + ai = this",
  "finally understand your own fitness",
  "like having a coach, but free",
];

export default function Landing() {
  const [tagline, setTagline] = useState(0);
  const [emojiIdx, setEmojiIdx] = useState(0);
  const [bouncing, setBouncing] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTagline(i => (i + 1) % taglines.length), 2400);
    return () => clearInterval(t);
  }, []);

  function handleEmojiClick() {
    setBouncing(true);
    setEmojiIdx(i => (i + 1) % emojis.length);
    setTimeout(() => setBouncing(false), 400);
  }

  return (
    <div style={s.root}>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap");
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        @keyframes wiggle { 0%,100% { transform:rotate(0deg) scale(1); } 25% { transform:rotate(-12deg) scale(1.2); } 75% { transform:rotate(10deg) scale(1.2); } }
        @keyframes floatY { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
        @keyframes taglineFade { 0% { opacity:0; transform:translateY(6px); } 15% { opacity:1; transform:translateY(0); } 85% { opacity:1; transform:translateY(0); } 100% { opacity:0; transform:translateY(-6px); } }
        .tagline-text { animation: taglineFade 2.4s ease infinite; }
        .emoji-btn { cursor:pointer; user-select:none; display:inline-block; animation:floatY 3s ease-in-out infinite; }
        .emoji-btn:hover { transform:scale(1.15); }
        .wiggle { animation:wiggle 0.4s ease !important; }
        .connect-btn:hover { opacity:0.88; transform:translateY(-1px); }
        .feature-card:hover { border-color:rgba(252,76,2,0.4); background:#1a1a1a; }
      `}</style>

      <nav style={s.nav}>
        <span style={s.logo}><span style={{color:"#fc4c02"}}>S</span>COACH</span>
        <span style={s.navNote}>a side project 🛠️</span>
      </nav>

      <section style={s.hero}>
        <div className={"emoji-btn" + (bouncing ? " wiggle" : "")} style={s.bigEmoji} onClick={handleEmojiClick}>
          {emojis[emojiIdx]}
        </div>
        <h1 style={s.h1}>
          Strava data visualiser<br/>
          <span style={s.h1Orange}>& AI coach</span>
        </h1>
        <div style={s.taglineWrap}>
          <span key={tagline} className="tagline-text" style={s.tagline}>{taglines[tagline]}</span>
        </div>
        <a href={STRAVA_AUTH_URL} className="connect-btn" style={s.connectBtn}>Connect your strava →</a>
      </section>

      <section style={s.cards}>
        {[
          {emoji:"📊", title:"your stats", desc:"Weekly mileage, pace trends, all that good stuff in one place"},
          {emoji:"🤖", title:"ai coach", desc:"Gives advice based on your actual data"},
          {emoji:"📤", title:"share it", desc:"Generate a card of your month to flex on the group chat"},
        ].map(c => (
          <div key={c.title} className="feature-card" style={s.card}>
            <span style={s.cardEmoji}>{c.emoji}</span>
            <h3 style={s.cardTitle}>{c.title}</h3>
            <p style={s.cardDesc}>{c.desc}</p>
          </div>
        ))}
      </section>

      <footer style={s.footer}>made with too much coffee ☕ · strava api + claude ai</footer>
    </div>
  );
}

const s = {
  root: { fontFamily:"DM Sans, sans-serif", background:"#0a0a0a", minHeight:"100vh", color:"#f0f0f0" },
  nav: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"24px 40px", borderBottom:"1px solid rgba(255,255,255,0.06)" },
  logo: { fontFamily:"Bebas Neue, sans-serif", fontSize:26, letterSpacing:3, color:"#f0f0f0" },
  navNote: { fontSize:13, color:"#444", fontWeight:500 },
  hero: { display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center", padding:"60px 24px", gap:16, animation:"fadeUp 0.7s ease forwards" },
  bigEmoji: { fontSize:72, lineHeight:1, marginBottom:8 },
  h1: { fontFamily:"Bebas Neue, sans-serif", fontSize:"clamp(52px, 9vw, 88px)", lineHeight:1.0, letterSpacing:2, color:"#f0f0f0" },
  h1Orange: { color:"#fc4c02" },
  taglineWrap: { height:28, display:"flex", alignItems:"center", overflow:"hidden" },
  tagline: { fontSize:14, color:"#555", fontWeight:500, display:"block", letterSpacing:0.5 },
  connectBtn: { display:"inline-block", marginTop:8, background:"#fc4c02", color:"#fff", fontWeight:600, fontSize:16, padding:"14px 36px", borderRadius:8, textDecoration:"none", transition:"opacity 0.2s, transform 0.2s", boxShadow:"0 4px 20px rgba(252,76,2,0.3)" },
  hint: { fontSize:12, color:"#333", marginTop:-4 },
  cards: { display:"flex", justifyContent:"center", flexWrap:"wrap", gap:16, padding:"0 32px 80px", maxWidth:860, margin:"0 auto" },
  card: { background:"#111", border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"28px 24px", width:240, transition:"border-color 0.2s, background 0.2s", cursor:"default" },
  cardEmoji: { fontSize:32, display:"block", marginBottom:14 },
  cardTitle: { fontFamily:"Bebas Neue, sans-serif", fontSize:20, letterSpacing:1, color:"#f0f0f0", marginBottom:8 },
  cardDesc: { fontSize:13, color:"#555", lineHeight:1.7, fontWeight:500 },
  footer: { textAlign:"center", padding:"24px", fontSize:13, color:"#2a2a2a", borderTop:"1px solid rgba(255,255,255,0.04)" },
};