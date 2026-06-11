import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'

// ─────────────────────────────────────────────────────────────────────────────
// VERSION TOGGLE — change this one line to switch between FREE and PREMIUM
// true  = Free version  (shows premium wall, blurred sections)
// false = Premium version (all sections fully unlocked)
// ─────────────────────────────────────────────────────────────────────────────
const IS_FREE = process.env.REACT_APP_PREMIUM !== 'true'

// ─── Types ────────────────────────────────────────────────────────────────────
interface LRUser { name: string; generated_at: string; report_id: string }
interface StrategicDirection { label: string; date_hint: string; content: string }
interface WealthTiming { label: string; date_range: string; content: string }
interface ImmediateAction { content: string; type: 'success' | 'warn' | 'risk' }
interface WindowItem {
  label: string; window_number: string; date_range: string
  tag_type: string; favours: string; planetary_basis: string; action: string
}
interface RiskItem {
  label: string; risk_number: string; risk_type: string; date_range: string
  what_triggers_it: string; navigation_strategy: string
}

export interface LRData {
  disclaimer: string
  user: LRUser
  executive_summary: string
  emotional_opening: { current_theme?: string; opening_message: string }
  cosmic_identity_blueprint: {
    core_type: string
    personality_deep_dive: string
    hidden_strengths: string[]
    growth_edges: string[]
  }
  core_strengths_intelligence: {
    archetype: string
    analysis: string
    dominant_influences: string[]
    innate_advantages: string[]
  }
  career_intelligence: {
    archetype: string
    analysis: string[]
    optimal_domains: string[]
    draining_environments: string[]
    strategic_direction: StrategicDirection
    timing_windows: string
  }
  relationship_intelligence: {
    archetype: string
    analysis: string[]
    compatibility_strengths: string[]
    watch_points: string[]
    partner_needs: string[]
  }
  financial_patterns: {
    archetype: string
    analysis: string[]
    prosperity_triggers: string[]
    caution_triggers: string[]
    wealth_timing: WealthTiming
  }
  life_cycle_phase: {
    archetype: string
    tags: string[]
    analysis: string[]
    phase_dates: string
    next_phase: string
    outlook_12m: string
  }
  high_leverage_windows: WindowItem[]
  risk_periods: RiskItem[]
  decision_intelligence: {
    synthesis: string[]
    core_insight: string
    immediate_actions: ImmediateAction[]
  }
}

// ─── Static fallback data ─────────────────────────────────────────────────────
const SD: LRData = {
  disclaimer: "For informational and entertainment purposes only.",
  user: { name: "Aditya", generated_at: "May 27, 2026", report_id: "ORC-TEST-0001" },
  executive_summary: "Right now, you are entering the most consequential decision window of this decade. The Jupiter MD running through 2039 is not a slow drift upward. It is a structural expansion engine. The next 18 months determine how much of that engine you actually use. Act with the precision your Cosmic DNA Blueprint demands.",
  emotional_opening: {
    opening_message: "Aditya operates at the intersection of vision and precision — a rare combination that most people spend a lifetime trying to build artificially."
  },
  cosmic_identity_blueprint: {
    core_type: "The Compassionate Architect of Systems",
    personality_deep_dive: "You process the world through pattern synthesis, not linear logic. Sun in Pisces, placed in Purva Bhadrapada nakshatra, gives you an almost uncomfortable capacity to perceive outcomes before events fully unfold. This is not intuition in the casual sense — it is a form of pattern recognition that integrates emotional data, structural signals, and long-cycle trends simultaneously.\n\nTo the outside world, Taurus Rising presents as composed, measured, and grounded. There is a quiet authority in how you occupy a room — people assume competence before you have said a word. But internally, Moon in Virgo operating in Hasta nakshatra creates a constant analytical pressure.\n\nUnder pressure, Water dominant element takes full control. Your decision-making becomes fluid, absorptive, and deeply contextual — you read the emotional architecture of a room and adjust strategy accordingly.\n\nThe shadow pattern lives in House 5 Weak (H5 scores 3.7). Your relationship with your own creative output is complicated. The growth edge is not creating better — it is releasing sooner.",
    hidden_strengths: [
      "Synthesis under ambiguity — Sun in Pisces in Purva Bhadrapada nakshatra gives you the rare ability to hold contradictory data streams simultaneously and produce coherent strategic direction where others produce paralysis.",
      "Nonverbal empathy — Moon in Virgo in Hasta nakshatra lets you diagnose the actual need beneath what people express, making you exceptionally effective in advisory, teaching, and healing roles.",
      "Multi-scale intuition — You notice the figure in complexity under pressure that most colleagues only generate under crisis conditions."
    ],
    growth_edges: [
      "Completion resistance — Mercury debilitated in Pisces creates a loop where refinement replaces release; awareness of this pattern is the first intervention.",
      "Emotional distancing at stakes — Venus in Capricorn sometimes produces detachment precisely when relational vulnerability would most advance your strategic influence."
    ]
  },
  core_strengths_intelligence: {
    archetype: "The Precision Visionary",
    analysis: "Your cognitive architecture is built for synthesis at scale. Mercury debilitated in Pisces in Revati nakshatra is a counterintuitive strength: because conventional linear articulation does not come automatically, you have developed a richer internal modelling system.\n\nMoon in Virgo in Hasta nakshatra at 23.18 degrees anchors your emotional intelligence to precision. You feel things exactly — not approximately.\n\nThe Raja Yoga (Sun-Saturn) at Moderate strength is your most durable cognitive asset. You are not a sprinter. You are an architect.",
    dominant_influences: [
      "Moon in Virgo — acute emotional precision that reads subtext, diagnoses unspoken needs, and maintains analytical clarity under emotional pressure.",
      "Saturn in Pisces (House 11) — structural ambition channelled through humanitarian and collective frameworks; slow-building but highly durable outcomes.",
      "Mars in Pisces (House 11) — assertive energy expressed through service and vision rather than confrontation.",
      "Jupiter in Aquarius (House 10) — expansion through community, knowledge systems, and institutional frameworks."
    ],
    innate_advantages: [
      "You can hold a fifteen-variable problem in working memory and return a coherent recommendation faster than colleagues who need a spreadsheet to begin thinking.",
      "Your service orientation is not performative — it is structural; clients, students, and patients receive materially different outcomes when you are involved.",
      "You build trust without trying to build trust, which makes you effective in advisory, consultative, and leadership roles."
    ]
  },
  career_intelligence: {
    archetype: "The Humanitarian Systems Builder",
    analysis: [
      "House 10 Weak (H10 scores 3.7) is the most important number to understand about your career. It does not indicate low potential — it indicates that conventional career metrics undercount your actual contribution.",
      "Saturn as Yogakaraka is your single most powerful career asset. As House 10 lord in Revati nakshatra within House 11, Saturn builds professional reputation through networks and collective causes.",
      "The five Raja Yogas concentrated in career are not simultaneous activations — they are sequential leverage points. Raja Yoga (Sun-Saturn) and Raja Yoga (Mars-Saturn), both at Moderate strength, are the active drivers right now."
    ],
    optimal_domains: [
      "Education and knowledge systems",
      "Global humanitarian operations",
      "Strategic consulting and advisory",
      "Health and healing services",
      "Law, policy, and public interest work"
    ],
    draining_environments: [
      "High-velocity sales cultures — reward structures built on short cycles contradict your long-arc intelligence pattern.",
      "Visibility-first hierarchies — environments where self-promotion is the primary advancement mechanism suppress your most differentiated capabilities.",
      "Fragmented execution contexts — roles requiring constant context-switching without sustained depth erode your structural thinking advantage."
    ],
    strategic_direction: {
      label: "Strategic Direction 2026",
      date_hint: "Saturn AD · Dec 2027",
      content: "The five Raja Yogas concentrated in career are not simultaneous activations — they are sequential leverage points. Raja Yoga (Sun-Saturn) and Raja Yoga (Mars-Saturn), both at Moderate strength, are the active drivers right now. Teaching, consulting, and global humanitarian work are the highest-leverage deployments of your actual Cosmic DNA Blueprint."
    },
    timing_windows: "The five Raja Yogas concentrated in career are not simultaneous activations — they are sequential leverage points. Raja Yoga (Sun-Saturn) and Raja Yoga (Mars-Saturn), both at Moderate strength, are the active drivers right now."
  },
  relationship_intelligence: {
    archetype: "The Devoted Analytical Partner",
    analysis: [
      "Venus in Capricorn in Shravana nakshatra at 14.83 degrees in House 9 defines your relational identity precisely: you love through reliability, through showing up consistently over long timescales.",
      "House 7 Moderate (H7 scores 5.5) with Mars as lord reflects a partnership dynamic that is capable and resilient but not without friction.",
      "Soul Urge Number 2 places relational harmony at the core of your motivational architecture."
    ],
    compatibility_strengths: [
      "Deep listening as a relational practice — Venus in Shravana nakshatra makes you a partner who genuinely tracks the emotional arc of the people you love.",
      "Long-game loyalty — Capricorn Venus builds love like infrastructure: slowly, deliberately, and with the intention that it outlasts every difficulty.",
      "Intellectual intimacy — you create environments where partners feel safe being complex, uncertain, and evolving."
    ],
    watch_points: [
      "Withdrawal as self-protection — when Water dominant processing becomes overwhelming, you go quiet in a way that reads as disinterest.",
      "Perfectionism projected outward — the same Virgo Moon precision that makes you extraordinarily capable can become a relational audit function."
    ],
    partner_needs: [
      "A partner who communicates with precision and follows through — vague commitment and inconsistent action are fundamentally incompatible with how you process trust.",
      "Intellectual depth as a baseline — you need someone who can engage your synthesising mind as a participant, not just an audience.",
      "Patience with your processing rhythms — you need a partner who understands that your silence is not absence."
    ]
  },
  financial_patterns: {
    archetype: "The Ethical Long-Arc Builder",
    analysis: [
      "House 2 Challenged (H2 scores 2.1) is the most direct signal in your financial pattern. Cash flow, immediate liquidity, and short-term accumulation are structurally difficult — not because you lack earning capacity.",
      "Personal Year 1 is a seeding year. Every financial decision made in a Personal Year 1 carries disproportionate influence over the following nine-year cycle.",
      "Venus in Capricorn in House 9 governs your relationship with wealth through the lens of dharma — rightness, purpose, and long-cycle ethics."
    ],
    prosperity_triggers: [
      "Expertise monetisation — converting accumulated domain knowledge into consulting, teaching, or advisory income.",
      "Community-anchored ventures — financial projects embedded in networks you genuinely serve.",
      "Long-cycle investments with ethical screening — patient capital deployed in alignment with your values."
    ],
    caution_triggers: [
      "Short-cycle speculation — House 2 Challenged combined with Mercury debilitated in Pisces creates elevated risk in rapid-return financial instruments.",
      "Emotional financial decisions during H5 activation — House 5 Weak means periods of heightened creativity can cloud financial judgement."
    ],
    wealth_timing: {
      label: "Action",
      date_range: "Oct 14 – Dec 26, 2026",
      content: "High-Leverage Window: October 14 - December 26, 2026 — Venus PD concludes October 12 and Saturn AD's structuring energy reaches its most productive financial expression. This window favours formalising professional income streams and initiating long-cycle investments."
    }
  },
  life_cycle_phase: {
    archetype: "The Foundation Forging Phase",
    tags: ["Transition Phase", "Jupiter MD · Through 2039", "Saturn AD · Through Dec 2027", "Venus PD · Through Oct 2026"],
    analysis: [
      "You are inside one of the most structurally significant triples in your Dasha sequence: Jupiter MD layered with Saturn AD layered with Venus PD.",
      "Saturn transit through Pisces in House 11, conjunct natal Saturn, is a once-in-30-year event.",
      "Ketu in Shatabhisha nakshatra in House 10 is a release mechanism. Career identity built on external validation is being systematically dissolved — not as punishment, but as preparation."
    ],
    phase_dates: "Transition phase active: December 17, 2022 (Saturn enters Pisces transit) through March 29, 2025 (Saturn AD start anchor) — consolidating through December 26, 2027 (Saturn AD end).",
    next_phase: "Mercury AD begins December 27, 2027 and initiates a communication, articulation, and intellectual leadership phase within the Jupiter MD. The work built during Saturn AD becomes the content that Mercury AD broadcasts at scale.",
    outlook_12m: "The window from June 2026 through May 2027 is the single most consequential construction period of this decade. Begin the structural work between June 15 - August 31, 2026 while both Saturn and Jupiter support the foundation."
  },
  high_leverage_windows: [
    {
      label: "Career Architecture Window", window_number: "01", date_range: "Jun 15 – Aug 31, 2026", tag_type: "success",
      favours: "Formalising professional structures, launching consulting or teaching frameworks, entering advisory roles, initiating long-cycle career commitments",
      planetary_basis: "Saturn AD structuring energy peaks in productive expression; Jupiter in House 10 direct motion amplifies institutional recognition; Raja Yoga (Sun-Saturn) and Raja Yoga (Mars-Saturn) both active",
      action: "Begin the formal development of your consultancy, course, or advisory framework between June 15 - July 15, 2026 while both Saturn and Jupiter signals are aligned."
    },
    {
      label: "Financial Positioning Window", window_number: "02", date_range: "Oct 14 – Dec 15, 2026", tag_type: "blue",
      favours: "Long-cycle investment decisions, formalising income streams, revenue structure agreements, ethical financial commitments aligned with professional domain",
      planetary_basis: "Venus PD concludes October 12 clearing relational fog; Saturn AD enters its final and most productive 14-month run; Jupiter MD wealth pattern fully active",
      action: "Formalise at least one long-cycle income stream or investment position between October 14 - November 30, 2026."
    },
    {
      label: "Network Expansion Phase", window_number: "03", date_range: "Jan 10 – Mar 20, 2027", tag_type: "violet",
      favours: "Building high-value professional relationships, community leadership, collaborative ventures, institutional partnerships",
      planetary_basis: "Saturn AD structuring energy peaks in productive expression; Jupiter in House 10 direct motion amplifies institutional recognition; Raja Yoga (Sun-Saturn) and Raja Yoga (Mars-Saturn) both active",
      action: "Reach out to three to five high-leverage professional contacts or institutions between January 10 - February 28, 2027."
    }
  ],
  risk_periods: [
    {
      label: "Venus PD Completion Turbulence", risk_number: "01", risk_type: "Relational", date_range: "Jun 15 – Aug 31, 2026",
      what_triggers_it: "Venus PD approaching its October 12 conclusion creates a destabilising sub-cycle in relational and creative domains; House 5 Weak (H5 scores 3.7) amplifies sensitivity around creative output and emotional expression",
      navigation_strategy: "Hold all major relational decisions — commitments, separations, or significant confrontations — until after October 13, 2026. This risk period is not a signal that relationships are failing; it is a signal that emotional clarity is temporarily reduced."
    },
    {
      label: "House 2 Liquidity Pressure", risk_number: "02", risk_type: "Financial", date_range: "Jun 01 – Jul 13, 2026",
      what_triggers_it: "House 2 Challenged (H2 scores 2.1) with Mercury debilitated as lord creates elevated cash flow pressure as Personal Year 1 seeding demands capital before returns materialise",
      navigation_strategy: "Avoid committing to any financial instrument or business investment requiring liquidity before July 14, 2026. This risk period is a timing issue, not a viability issue."
    },
    {
      label: "Saturn Ketu House 10 Dissolution", risk_number: "03", risk_type: "Career", date_range: "Mar 01 – May 31, 2027",
      what_triggers_it: "Ketu in Shatabhisha nakshatra in House 10 conjunct natal Jupiter creates a dissolution pattern for career structures built on external validation",
      navigation_strategy: "Pause all career expansion moves between March 1 - April 30, 2027 and treat this risk period as a strategic audit rather than a crisis."
    }
  ],
  decision_intelligence: {
    synthesis: [
      "The pattern connecting every section of this report is the same: you are a long-arc builder operating in a culture that rewards short-arc performers.",
      "The most important strategic move in the next six months is beginning the thing you keep preparing to begin — before July 15, 2026.",
      "In two to three years, if you act on this report, you will be in the Mercury AD. By late 2028, the gap between your actual capability and your external position will have closed significantly."
    ],
    core_insight: '"You are not behind — you are building at a timescale most people cannot hold."',
    immediate_actions: [
      { content: "Begin the formal structure of your primary expertise offering — course, consultancy, or practice framework — before July 15, 2026.", type: "success" },
      { content: "Review all current professional commitments against the Jupiter MD career pattern and identify one role or obligation to release before August 31, 2026.", type: "warn" },
      { content: "Avoid committing capital to any speculative or short-cycle financial instrument before October 14, 2026.", type: "risk" }
    ]
  }
}

// ─── API ──────────────────────────────────────────────────────────────────────
const API_BASE = process.env.REACT_APP_API_URL ?? 'http://localhost:8000'
const API_URL = `${API_BASE}/api/life-report/`

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
:root{
  --gold:#C9A84C;--gold-light:#E8C97A;--obsidian:#08080D;--deep:#0C0C16;
  --panel:#111120;--surface:#16162A;--elevated:#1C1C38;
  --text-primary:#F0EAD6;--text-secondary:#A89F8C;--text-muted:#5C5650;
  --text-dim:#3A3632;--text-read:#D4CCB8;
  --blue:#4A7CFF;--violet:#8B5CF6;--teal:#2DD4BF;
  --rose:#F43F5E;--success:#22C55E;--warn:#F59E0B;
  --border:rgba(201,168,76,0.12);--border-hover:rgba(201,168,76,0.28);
  --border-strong:rgba(201,168,76,0.4);
  --shadow-md:0 4px 12px rgba(0,0,0,0.4);
  --shadow-glow:0 0 40px rgba(201,168,76,0.1);
  --nav-bg:rgba(8,8,13,0.85)
}
*{-webkit-font-smoothing:antialiased;box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--obsidian);color:var(--text-primary);font-family:"Syne",sans-serif;overflow-x:hidden}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--obsidian)}
::-webkit-scrollbar-thumb{background:var(--border-strong);border-radius:9999px}
#cosmicCanvas{position:fixed;inset:0;z-index:0;pointer-events:none}
.cosmic-overlay{position:fixed;inset:0;z-index:0;pointer-events:none;
  background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(201,168,76,.06),transparent 65%),
  radial-gradient(ellipse 45% 45% at 10% 80%,rgba(74,124,255,.05),transparent 60%),
  radial-gradient(ellipse 40% 40% at 90% 25%,rgba(139,92,246,.04),transparent 60%)}
.noise-layer{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.7;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E")}
.layer{position:relative;z-index:1}
.snav{position:sticky;top:0;z-index:150;background:var(--nav-bg);backdrop-filter:blur(16px);
  border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:center;
  gap:2px;padding:0 16px;overflow-x:auto;scrollbar-width:none;height:44px}
.snav::-webkit-scrollbar{display:none}
section[id]{scroll-margin-top:60px}
@keyframes cardGlow{0%{box-shadow:var(--shadow-md)}30%{box-shadow:0 0 0 2px var(--gold),0 0 40px rgba(201,168,76,0.5)}100%{box-shadow:var(--shadow-md)}}
.report-card.highlighted{animation:cardGlow 2s ease forwards}
.snav-btn{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.14em;text-transform:uppercase;
  color:var(--text-muted);cursor:pointer;padding:6px 12px;border-radius:9999px;border:none;
  background:transparent;white-space:nowrap;transition:color .2s,background .2s}
.snav-btn:hover,.snav-btn.active{color:var(--gold);background:rgba(201,168,76,.08)}
.tag{font-family:"JetBrains Mono",monospace;font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;
  border-radius:9999px;padding:0 12px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;height:24px}
.tag-gold{background:rgba(201,168,76,.10);color:var(--gold);border:1px solid rgba(201,168,76,.22)}
.tag-success{background:rgba(34,197,94,.10);color:var(--success);border:1px solid rgba(34,197,94,.22)}
.tag-warn{background:rgba(245,158,11,.10);color:var(--warn);border:1px solid rgba(245,158,11,.22)}
.tag-danger{background:rgba(244,63,94,.10);color:var(--rose);border:1px solid rgba(244,63,94,.22)}
.tag-blue{background:rgba(74,124,255,.10);color:var(--blue);border:1px solid rgba(74,124,255,.22)}
.tag-violet{background:rgba(139,92,246,.10);color:var(--violet);border:1px solid rgba(139,92,246,.22)}
.lr-main{max-width:1100px;margin:0 auto;padding:28px 20px 96px}
@media(min-width:640px){.lr-main{padding:28px 40px 96px}}
.pg-header{margin-bottom:36px}
.pg-h1{font-family:"Cormorant Garamond",serif;font-size:clamp(44px,8vw,72px);line-height:1.1;
  font-weight:300;letter-spacing:-.02em;margin:0 0 12px;color:#F0EAD6}
.pg-h1 span{color:#C9A84C}
.pg-meta-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:0}
.pg-btn-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:20px 0 32px}
.pg-meta-dot{width:4px;height:4px;border-radius:50%;background:#A89F8C;flex-shrink:0}
.pg-meta-date{font-family:"JetBrains Mono",monospace;font-size:11px;color:#A89F8C}
.report-id{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.18em;color:#A89F8C}
.btn-secondary{background:transparent;border:1px solid #C9A84C;color:#C9A84C;border-radius:9999px;
  font-family:"Syne",sans-serif;font-weight:600;font-size:11.5px;cursor:pointer;padding:0 24px;
  transition:all .2s;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;white-space:nowrap}
.btn-secondary:hover{background:rgba(201,168,76,.08)}
.btn-primary{background:#C9A84C;color:#0C0C16;border-radius:9999px;font-family:"Syne",sans-serif;
  font-weight:700;font-size:11.5px;border:none;cursor:pointer;padding:0 24px;
  transition:transform .2s,filter .2s;display:inline-flex;align-items:center;justify-content:center;
  gap:8px;height:44px;white-space:nowrap}
.btn-primary:hover{transform:translateY(-1px);filter:brightness(1.08)}
.btn-primary svg,.btn-secondary svg{width:16px;height:16px;flex-shrink:0}
.report-card{background:var(--panel);border:1px solid var(--border);border-radius:20px;
  box-shadow:var(--shadow-md);overflow:hidden;transition:border-color .3s;margin-bottom:16px}
.report-card:hover{border-color:var(--border-hover)}
.report-card.premium{background:linear-gradient(135deg,rgba(201,168,76,.05),rgba(201,168,76,.01)),var(--panel);
  border:1px solid var(--border-hover);box-shadow:var(--shadow-glow)}
.report-card.card-blue{border-color:rgba(74,124,255,.22);
  box-shadow:0 4px 12px rgba(0,0,0,0.4),0 0 30px rgba(74,124,255,.08)}
.report-card.card-blue:hover{border-color:rgba(74,124,255,.45)}
.card-header{display:flex;align-items:center;justify-content:space-between;padding:20px 40px;
  cursor:pointer;user-select:none;transition:background .2s;min-height:96px}
.card-header:hover{background:rgba(201,168,76,.02)}
.card-body-inner{padding:8px 40px 32px}
.section-number{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.14em;
  color:rgba(201,168,76,0.3);margin-right:8px;font-weight:400}
.card-label{font-family:"Cormorant Garamond",serif;font-size:22px;font-weight:700;line-height:32px;height:32px;
  letter-spacing:0.03em;text-transform:uppercase;color:#F0EAD6;white-space:nowrap;display:block}
.card-label.gold{font-family:"Cormorant Garamond",serif;color:#C9A84C;font-weight:600;letter-spacing:0.03em;font-style:normal;height:32px;line-height:32px;display:block}
.card-label.sm{font-family:"Cormorant Garamond",serif;font-size:22px;line-height:32px;height:32px;font-weight:700;letter-spacing:0.03em;color:#C9A84C;display:block}
.card-label.xs{font-family:"Cormorant Garamond",serif;font-size:22px;line-height:32px;height:32px;font-weight:700;letter-spacing:0.03em;color:#C9A84C;display:block}
.card-label.md{font-family:"Cormorant Garamond",serif;font-size:22px;line-height:32px;height:32px;font-weight:700;letter-spacing:0.03em;color:#F0EAD6;white-space:nowrap;display:block}
.open-tag{font-family:"JetBrains Mono",monospace;font-size:9px;font-weight:500;letter-spacing:.16em;
  text-transform:uppercase;border-radius:9999px;padding:0 14px;display:inline-flex;align-items:center;
  height:26px;white-space:nowrap;background:rgba(184,107,11,.10);border:1px solid rgba(184,107,11,.55);
  color:#D4860F;cursor:pointer;transition:all .2s}
.open-tag.tag-transition{background:rgba(212,124,15,.12);border:1px solid rgba(212,124,15,.6);color:#E8920A}
.open-tag.tag-active{background:rgba(34,197,94,.10);border:1px solid rgba(34,197,94,.55);color:#22C55E}
.card-subtitle{font-family:"Cormorant Garamond",serif;font-size:13px;font-weight:400;font-style:italic;
  line-height:1.3;color:#C9A84C;margin-top:3px}
.card-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:14px 40px;
  border-top:1px solid var(--border);background:rgba(0,0,0,.10);justify-content:flex-start}
.action-btn{display:inline-flex;align-items:center;gap:6px;font-family:"JetBrains Mono",monospace;
  font-size:9px;letter-spacing:.12em;text-transform:uppercase;padding:0 14px;border-radius:9999px;
  border:1px solid rgba(201,168,76,.5);background:rgba(201,168,76,.06);color:var(--gold);
  cursor:pointer;transition:all .2s;height:32px;width:104px;white-space:nowrap;justify-content:center;flex-shrink:0}
.action-btn:hover{border-color:var(--gold);background:rgba(201,168,76,.14)}
.action-btn.primary{padding:0 14px;border-color:rgba(201,168,76,.5);color:var(--gold);
  background:rgba(201,168,76,.06);height:32px;width:133px;justify-content:center;flex-shrink:0}
.action-btn.primary:hover{background:rgba(201,168,76,.14);border-color:var(--gold)}
.action-btn svg{width:11px;height:11px;flex-shrink:0;color:var(--gold)}
.action-btn.wide{width:auto;padding:0 18px}
.ml-auto{margin-left:auto}
.sub-label{font-family:"Syne",sans-serif;font-size:11px;letter-spacing:.18em;text-transform:uppercase;
  color:var(--text-muted);margin-bottom:14px;margin-top:20px;display:block;line-height:25px;font-weight:600}
.body-text{font-family:"Syne",sans-serif;font-size:14px;line-height:29px;color:var(--text-read);margin:0 0 18px}
.body-text:last-child{margin-bottom:0}
.quote{border-left:2px solid var(--gold);padding-left:20px;margin:20px 0;min-height:88px;display:flex;align-items:center}
.archetype{font-family:"Cormorant Garamond",serif;font-size:clamp(1.9rem,4vw,2.8rem);font-weight:300;
  line-height:1.1;letter-spacing:-.01em;color:var(--gold);margin:0 0 16px}
.divider{height:1px;background:linear-gradient(90deg,transparent,var(--border-strong),transparent);margin:24px 0}
.list-item{display:flex;gap:14px;padding:12px 0;border-bottom:1px solid var(--border)}
.list-item:last-child{border-bottom:none}
.list-dot{width:6px;height:6px;border-radius:9999px;background:var(--gold);flex-shrink:0;margin-top:8px}
.list-dot-rose{background:var(--rose)}.list-dot-success{background:var(--success)}.list-dot-warn{background:var(--warn)}
.list-text{font-family:"Syne",sans-serif;font-size:14px;line-height:1.7;color:var(--text-read);margin:0}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px}
@media(max-width:640px){.two-col{grid-template-columns:1fr}}
.row{display:flex;align-items:center;gap:12px}
.row-wrap{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.row-between{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px}
.action-block{border-radius:12px;padding:16px 20px;margin:16px 0;border:1px solid}
.action-block.success{background:rgba(34,197,94,.08);border-color:rgba(34,197,94,.25)}
.action-block.blue{background:rgba(74,124,255,.08);border-color:rgba(74,124,255,.28)}
.action-block.violet{background:rgba(139,92,246,.08);border-color:rgba(139,92,246,.25)}
.action-block.warn{background:rgba(245,158,11,.07);border-color:rgba(245,158,11,.25)}
.action-block.risk{background:rgba(244,63,94,.06);border-color:rgba(244,63,94,.22)}
.action-block-label{font-family:"Syne",sans-serif;font-size:9px;letter-spacing:.18em;
  text-transform:uppercase;font-weight:700;margin-bottom:6px;display:block}
.infl-row{display:flex;align-items:flex-start;gap:14px;padding:14px 0;border-bottom:1px solid var(--border)}
.infl-row:last-child{border-bottom:none}
.infl-dot{width:8px;height:8px;border-radius:9999px;background:var(--gold);flex-shrink:0;margin-top:6px}
.date-range{font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.1em;color:var(--text-muted)}
.win-title{font-family:"Cormorant Garamond",serif;font-size:1.25rem;font-weight:400;color:var(--text-primary);margin:0}
/* Free tier blur */
.blurred{filter:blur(5px);user-select:none;pointer-events:none;opacity:0.45}
/* Premium badge */
.premium-badge{font-family:"JetBrains Mono",monospace;font-size:8px;letter-spacing:.16em;
  text-transform:uppercase;background:linear-gradient(135deg,rgba(201,168,76,.18),rgba(201,168,76,.06));
  border:1px solid rgba(201,168,76,.32);color:var(--gold);border-radius:9999px;
  padding:3px 10px;display:inline-flex;align-items:center;gap:4px}
/* Locked cards — 413x158 */
.locked-grid{display:grid;grid-template-columns:repeat(3,413px);gap:13px;margin-bottom:13px;justify-content:center}
@media(max-width:1340px){.locked-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:768px){.locked-grid{grid-template-columns:1fr}}
.locked-card{background:var(--panel);border:1px solid var(--border);border-radius:16px;
  padding:16px 20px;width:100%;height:158px;box-sizing:border-box;
  display:flex;flex-direction:column;justify-content:space-between;
  text-align:left;transition:border-color .2s}
.locked-card:hover{border-color:var(--border-hover)}
.locked-card-num{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.14em;
  color:rgba(201,168,76,0.3);font-weight:400;margin-bottom:6px;display:block}
.locked-card-label{font-family:"Syne",sans-serif;font-size:11px;font-weight:700;
  letter-spacing:.10em;text-transform:uppercase;color:var(--text-secondary);
  margin-bottom:4px;display:block}
.locked-card-subtitle{font-family:"Cormorant Garamond",serif;font-size:15px;font-style:italic;
  color:var(--gold);line-height:1.3;display:block}
.locked-card-actions{display:flex;gap:8px;flex-wrap:wrap}
/* Upsell — no box, transparent */
.upsell-section{text-align:center;padding:48px 20px 24px;background:transparent;border:none}
.upsell-crown{font-size:40px;margin-bottom:16px;display:block}
.upsell-h{font-family:"Cormorant Garamond",serif;font-size:clamp(1.8rem,4vw,2.8rem);
  font-weight:300;color:var(--text-primary);margin:0 0 12px;line-height:1.2}
.upsell-h span{color:var(--gold)}
.upsell-sub{font-family:"Syne",sans-serif;font-size:14px;color:var(--text-secondary);
  margin:0 auto;line-height:1.6;max-width:460px}
.upsell-cards-wrap{margin:28px 0 20px}
.upsell-btn-wrap{text-align:center;margin-top:4px}
.upsell-btn{background:var(--gold);color:#0C0C16;border-radius:9999px;font-family:"Syne",sans-serif;
  font-weight:700;font-size:13px;border:none;cursor:pointer;padding:0 36px;height:46px;
  display:inline-flex;align-items:center;justify-content:center;letter-spacing:.06em;
  transition:transform .2s,filter .2s}
.upsell-btn:hover{transform:translateY(-2px);filter:brightness(1.1)}
.toast{position:fixed;bottom:30px;left:50%;transform:translateX(-50%) translateY(20px);
  background:var(--elevated);border:1px solid var(--border-strong);border-radius:12px;
  padding:12px 20px;font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.1em;
  color:var(--gold);z-index:999;opacity:0;transition:all .3s;pointer-events:none;white-space:nowrap}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
@media print{canvas,#cosmicCanvas,.cosmic-overlay,.noise-layer,.snav{display:none!important}
  body{background:#fff!important;color:#000!important}
  .report-card{break-inside:avoid;border:1px solid #ddd!important;box-shadow:none!important}
  .card-actions,.upsell-section,.locked-grid{display:none!important}
  @page{margin:20mm;size:A4}}
`

// ─── Constants ─────────────────────────────────────────────────────────────────
const SECTION_IDS    = ['s0','s1','s2','s3','s4','s5','s6','s7','s8','s9']
const SECTION_LABELS = ['Overview','Cosmic Identity','Core Strengths','Career','Relationships','Financial','Life Cycles','High-Leverage','Risk Periods','Decision Intel']
const TAG_MAP: Record<string,string> = { success:'tag-success', warn:'tag-warn', risk:'tag-danger', blue:'tag-blue', violet:'tag-violet' }
const WIN_COLOR: Record<string,{action:string}> = {
  success:{ action:'var(--success)' },
  blue:   { action:'var(--blue)' },
  violet: { action:'var(--violet)' },
}

// ─── Icons ─────────────────────────────────────────────────────────────────────
const IcoShare  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={11} height={11}><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 12.7 7.6 3.8M15.6 7.5 8 11.3" strokeLinecap="round"/></svg>
const IcoDl     = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={11} height={11}><path d="M12 5v10M12 15l-3-3m3 3 3-3M5 20h14" strokeLinecap="round" strokeLinejoin="round"/></svg>
const IcoDlLg   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={16} height={16}><path d="M12 5v10M12 15l-3-3m3 3 3-3M5 20h14" strokeLinecap="round" strokeLinejoin="round"/></svg>
const IcoShareLg= () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={16} height={16}><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 12.7 7.6 3.8M15.6 7.5 8 11.3" strokeLinecap="round"/></svg>
const IcoLock   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={10} height={10}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round"/></svg>

// ─── Hooks ─────────────────────────────────────────────────────────────────────
function useCSS() {
  useEffect(() => {
    const id = 'lr-css'
    if (document.getElementById(id)) return
    const s = document.createElement('style'); s.id = id; s.textContent = CSS
    document.head.appendChild(s)
  }, [])
}

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '')
  useEffect(() => {
    const update = () => {
      const navH = 60; let cur = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= navH + 32) cur = id
      }
      setActive(cur)
    }
    window.addEventListener('scroll', update, { passive: true }); update()
    return () => window.removeEventListener('scroll', update)
  }, [ids])
  return active
}

function useToast() {
  const [msg, setMsg] = useState('')
  const [vis, setVis] = useState(false)
  const t = useRef<ReturnType<typeof setTimeout>|null>(null)
  const show = useCallback((m: string) => {
    if (t.current) clearTimeout(t.current)
    setMsg(m); setVis(true)
    t.current = setTimeout(() => setVis(false), 2800)
  }, [])
  return { msg, vis, show }
}

function useStarfield(ref: React.RefObject<HTMLCanvasElement|null>) {
  useEffect(() => {
    const c = ref.current; if (!c) return
    const x = c.getContext('2d'); if (!x) return
    let W = 0, H = 0, st: {x:number;y:number;r:number;a:number;va:number;ph:number;g:boolean}[] = [], id = 0
    const rs = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight }
    const ini = () => {
      st = []
      for (let i=0;i<280;i++) st.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.2,a:Math.random()*.7+.1,va:Math.random()*.003+.001,ph:Math.random()*Math.PI*2,g:Math.random()<.12})
      for (let i=0;i<18;i++) st.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*.8+1,a:Math.random()*.5+.4,va:.001,ph:Math.random()*Math.PI*2,g:true})
    }
    const draw = (ts: number) => {
      x.clearRect(0,0,W,H)
      st.forEach(s => { const a=s.a*(.6+.4*Math.sin(ts*s.va+s.ph)); x.beginPath(); x.arc(s.x,s.y,s.r,0,Math.PI*2); x.fillStyle=s.g?`rgba(201,168,76,${a})`:`rgba(240,234,214,${a})`; x.fill() })
      id = requestAnimationFrame(draw)
    }
    rs(); ini()
    const onR = () => { rs(); ini() }
    window.addEventListener('resize', onR); id = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', onR) }
  }, [ref])
}

// ─── SectionNav ────────────────────────────────────────────────────────────────
function SectionNav() {
  const scrollActive = useScrollSpy(SECTION_IDS)
  const [clickActive, setClickActive] = useState<string|null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>|null>(null)
  const active = clickActive || scrollActive
  const go = (id: string) => {
    if (timer.current) clearTimeout(timer.current)
    setClickActive(id)
    const el = document.getElementById(id); if (!el) return
    const navH = (document.querySelector('.snav') as HTMLElement)?.offsetHeight || 44
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH - 16, behavior: 'smooth' })
    timer.current = setTimeout(() => setClickActive(null), 1500)
  }
  return (
    <div className="snav">
      {SECTION_IDS.map((id,i) => (
        <button key={id} className={`snav-btn${active===id?' active':''}`} onClick={() => go(id)}>
          {SECTION_LABELS[i]}
        </button>
      ))}
    </div>
  )
}

// ─── ReportCard ────────────────────────────────────────────────────────────────
interface RCProps {
  id: string; num: string; label: string; subtitle?: string
  premium?: boolean; labelGold?: boolean; cardColor?: 'blue'
  labelSize?: 'sm'|'md'|'xs'; statusTag?: string; defaultOpen?: boolean
  onShare:(id:string,n:string)=>void; onDl:(id:string,n:string)=>void
  footerRight?: React.ReactNode; hideActions?: boolean
  children: React.ReactNode
}
function ReportCard({ id, num, label, subtitle, premium, labelGold, cardColor, labelSize, statusTag, defaultOpen, onShare, onDl, footerRight, hideActions, children }: RCProps) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  const cls = `report-card${premium?' premium':''}${cardColor?` card-${cardColor}`:''}`
  const labelCls = `card-label${labelGold?' gold':''}${labelSize==='sm'?' sm':labelSize==='md'?' md':labelSize==='xs'?' xs':''}`
  return (
    <div className={cls} id={`card-${id}`}>
      <div className="card-header" onClick={() => setOpen(o => !o)}>
        <div style={{ display:'flex', alignItems:'center', gap:12, flex:1 }}>
          <span className="section-number">{num}</span>
          <div>
            {label && <div className={labelCls}>{label}</div>}
            {subtitle && !open && <div className="card-subtitle">{subtitle}</div>}
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
          <span className={`open-tag${statusTag?.includes('PHASE')||statusTag?.includes('TRANSITION')?' tag-transition':statusTag?.includes('ACTIVE')?' tag-active':''}`}>
            {statusTag ?? (open?'CLOSE':'OPEN')}
          </span>
          <motion.svg animate={{ rotate:open?180:0 }} transition={{ duration:.3 }}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={18} height={18}
            style={{ color:'var(--text-muted)', flexShrink:0 }}>
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
          </motion.svg>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="body" initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }}
            exit={{ height:0, opacity:0 }} transition={{ duration:.5, ease:[.4,0,.2,1] }} style={{ overflow:'hidden' }}>
            <div className="card-body-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
      {!hideActions && (
        <div className="card-actions">
          <button className="action-btn" onClick={() => onDl(id,label)}><IcoDl />Download</button>
          <button className="action-btn primary" onClick={() => onShare(id,label)}><IcoShare />Share Section</button>
          {footerRight}
        </div>
      )}
    </div>
  )
}

// ─── Section fade-in ───────────────────────────────────────────────────────────
const fadeUp = { hidden:{opacity:0,y:20}, visible:{opacity:1,y:0,transition:{duration:.7,ease:[.2,.8,.2,1]}} }
function Sec({ id, children }: { id:string; children:React.ReactNode }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once:true, margin:'-80px' })
  return <motion.section id={id} ref={ref} initial="hidden" animate={inView?'visible':'hidden'} variants={fadeUp}>{children}</motion.section>
}

// ─── BlurList — shows freeCount items clearly, rest blurred (free tier only) ───
function BlurList({ items, dotClass, freeCount=1 }: { items:string[]; dotClass:string; freeCount?:number }) {
  return (
    <>
      {items.map((text, i) => (
        <div key={i} className={`list-item${IS_FREE && i>=freeCount?' blurred':''}`}>
          <span className={`list-dot ${dotClass}`} />
          <p className="list-text">{text}</p>
        </div>
      ))}
    </>
  )
}

// ─── BlurInflRows — same pattern for influence rows ───────────────────────────
function BlurInflRows({ items, freeCount=1 }: { items:string[]; freeCount?:number }) {
  return (
    <>
      {items.map((text, i) => (
        <div key={i} className={`infl-row${IS_FREE && i>=freeCount?' blurred':''}`}>
          <div className="infl-dot" />
          <p className="body-text" style={{ margin:0 }}>{text}</p>
        </div>
      ))}
    </>
  )
}

// ─── PremiumBadge ─────────────────────────────────────────────────────────────
function PremiumBadge() {
  return <span className="premium-badge"><IcoLock />PREMIUM</span>
}

// ─── LockedCard — FREE tier preview card for premium sections ─────────────────
interface LockedCardProps {
  num: string; label: string; subtitle: string
  onShare:(id:string,n:string)=>void; onDl:(id:string,n:string)=>void
}
function LockedCard({ num, label, subtitle, onShare, onDl }: LockedCardProps) {
  const id = `locked-${num}`
  return (
    <div className="locked-card">
      <div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
          <span className="locked-card-num">{num}</span>
          <PremiumBadge />
        </div>
        <span className="locked-card-label">{label}</span>
        <span className="locked-card-subtitle">{subtitle}</span>
      </div>
      <div className="locked-card-actions">
        <button className="action-btn" onClick={() => onDl(id,label)}><IcoLock />Download</button>
        <button className="action-btn primary" onClick={() => onShare(id,label)}><IcoLock />Share Section</button>
      </div>
    </div>
  )
}

// ─── UpsellBanner — FREE tier only ────────────────────────────────────────────
function UpsellBanner({ onUpgrade, children }: { onUpgrade:()=>void; children: React.ReactNode }) {
  return (
    <div className="upsell-section">
      <span className="upsell-crown">👑</span>
      <h2 className="upsell-h">Unlock the Full Power<br/>with <span>Premium</span></h2>
      <p className="upsell-sub">You&apos;ve unlocked a preview. Upgrade to access the complete report with deep insights and advanced analysis.</p>
      <div className="upsell-cards-wrap">{children}</div>
      <div className="upsell-btn-wrap">
        <button className="upsell-btn" onClick={onUpgrade}>UPGRADE TO PREMIUM</button>
      </div>
    </div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function LifeReport() {
  useCSS()
  const cvs = useRef<HTMLCanvasElement>(null)
  useStarfield(cvs)
  const [d, setD] = useState<LRData>(SD)
  const { msg, vis, show } = useToast()

  useEffect(() => {
    fetch(API_URL)
      .then(r => r.ok ? r.json() : null)
      .then((json: LRData|null) => { if (json) setD(json) })
      .catch(() => {})
  }, [])

  const shareCard = (id:string, name:string) => {
    const url = `${window.location.href.split('#')[0]}#${id}`
    navigator.clipboard?.writeText(url).then(() => show(`"${name}" link copied`))
  }
  const dlCard = (_id:string, name:string) => { show(`Preparing "${name}"…`); setTimeout(() => window.print(), 400) }
  const dlPDF  = () => { show('Preparing full report…'); setTimeout(() => window.print(), 600) }
  const shareReport = () => { navigator.clipboard?.writeText(window.location.href).then(() => show('Report link copied!')) }
  const handleUpgrade = () => { show('Redirecting to upgrade…') }

  const sp = { onShare: shareCard, onDl: dlCard }

  // Locked section configs — driven from JSON
  const lockedSections = [
    { num:'04', label:'Relationship Intelligence',    subtitle: d.relationship_intelligence.archetype },
    { num:'05', label:'Financial Timing Patterns',    subtitle: d.financial_patterns.archetype },
    { num:'06', label:'Life Cycle Current Phase',     subtitle: d.life_cycle_phase.archetype },
    { num:'07', label:'High Leverage Windows',        subtitle: `${d.high_leverage_windows.length} Active Windows` },
    { num:'08', label:'Risk Periods Navigation',      subtitle: `${d.risk_periods.length} Risk Periods` },
    { num:'09', label:'Decision Intelligence Summary',subtitle: 'Strategic Actions' },
  ]

  return (
    <>
      <canvas ref={cvs} id="cosmicCanvas" />
      <div className="cosmic-overlay" /><div className="noise-layer" />
      <div className="layer">
        <SectionNav />
        <main className="lr-main">

          {/* ── S0: Hero ── */}
          <motion.header id="s0" className="pg-header" initial="hidden" animate="visible" variants={fadeUp}>
            <h1 className="pg-h1">{d.user.name}'s <span>Life Intelligence</span> Report</h1>
            <div className="pg-meta-row">
              <span className="pg-meta-date">{d.user.generated_at}</span>
              <span className="pg-meta-dot" />
              <span className="report-id">{d.user.report_id}</span>
            </div>
            <div className="pg-btn-row">
              <button className="btn-secondary" onClick={dlPDF}><IcoDlLg />Download Full PDF</button>
              <button className="btn-primary" onClick={shareReport}><IcoShareLg />Share Report</button>
            </div>
            <ReportCard {...sp} id="exec" num="00" label="Executive Summary" premium defaultOpen labelGold labelSize="sm">
              <div className="quote">
                <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'clamp(1.1rem,2vw,1.4rem)', lineHeight:1.5, color:'var(--text-primary)', fontStyle:'italic', margin:0 }}>
                  "{d.emotional_opening.opening_message}"
                </p>
              </div>
              <p className="body-text" style={{ marginTop:16 }}>{d.executive_summary}</p>
            </ReportCard>
          </motion.header>

          {/* ── S1: Cosmic Identity Blueprint ── */}
          <Sec id="s1">
            <ReportCard {...sp} id="identity" num="01" label="Cosmic Identity Blueprint" subtitle={d.cosmic_identity_blueprint.core_type} labelSize="md">
              <div className="divider" />
              <p className="archetype">{d.cosmic_identity_blueprint.core_type}</p>
              <span className="sub-label">Personality Deep Dive</span>
              {d.cosmic_identity_blueprint.personality_deep_dive.split('\n\n').filter(Boolean).map((p,i) => (
                <p key={i} className="body-text">{p}</p>
              ))}
              <div className="divider" />
              <span className="sub-label">Hidden Strengths</span>
              <BlurList items={d.cosmic_identity_blueprint.hidden_strengths} dotClass="list-dot-success" freeCount={1} />
              <div className="divider" />
              <span className="sub-label">Growth Edges</span>
              <BlurList items={d.cosmic_identity_blueprint.growth_edges} dotClass="list-dot-warn" freeCount={1} />
            </ReportCard>
          </Sec>

          {/* ── S2: Core Strengths Intelligence ── */}
          <Sec id="s2">
            <ReportCard {...sp} id="strengths" num="02" label="Core Strengths Intelligence" subtitle={d.core_strengths_intelligence.archetype} labelSize="md">
              <div className="divider" />
              <p className="archetype">{d.core_strengths_intelligence.archetype}</p>
              {d.core_strengths_intelligence.analysis.split('\n\n').filter(Boolean).map((p,i) => (
                <p key={i} className="body-text">{p}</p>
              ))}
              <div className="divider" />
              <span className="sub-label">Dominant Influences</span>
              <BlurInflRows items={d.core_strengths_intelligence.dominant_influences} freeCount={1} />
              <div className="divider" />
              <span className="sub-label">Innate Advantages</span>
              <BlurList items={d.core_strengths_intelligence.innate_advantages} dotClass="list-dot-success" freeCount={1} />
            </ReportCard>
          </Sec>

          {/* ── S3: Career & Purpose Intelligence ── */}
          <Sec id="s3">
            <ReportCard {...sp} id="career" num="03" label="Career & Purpose Intelligence" subtitle={d.career_intelligence.archetype} cardColor="blue">
              <div className="divider" />
              <p className="archetype">{d.career_intelligence.archetype}</p>
              {d.career_intelligence.analysis.map((p,i) => (
                <p key={i} className="body-text">{p}</p>
              ))}
              <div className="divider" />
              <div className="two-col">
                <div>
                  <span className="sub-label">Optimal Domains</span>
                  <BlurList items={d.career_intelligence.optimal_domains} dotClass="list-dot-success" freeCount={1} />
                </div>
                <div>
                  <span className="sub-label">Draining Environments</span>
                  <BlurList items={d.career_intelligence.draining_environments} dotClass="list-dot-rose" freeCount={1} />
                </div>
              </div>
              <div className="action-block success">
                <div className="row" style={{ marginBottom:8 }}>
                  <span className="action-block-label" style={{ color:'rgba(34,197,94,.9)' }}>{d.career_intelligence.strategic_direction.label}</span>
                  <span className="date-range">{d.career_intelligence.strategic_direction.date_hint}</span>
                </div>
                <p className="body-text" style={{ margin:0 }}>{d.career_intelligence.strategic_direction.content}</p>
              </div>
              <div className="action-block blue">
                <span className="action-block-label" style={{ color:'rgba(74,124,255,.9)' }}>Timing Windows</span>
                <p className="body-text">{d.career_intelligence.timing_windows}</p>
              </div>
            </ReportCard>
          </Sec>

          {/* ── S4–S9: PREMIUM sections ── */}
          {IS_FREE ? (
            // FREE VERSION — premium wall with locked preview cards
            <Sec id="s4">
              <UpsellBanner onUpgrade={handleUpgrade}>
                <div className="locked-grid">
                  {lockedSections.slice(0,3).map(sec => <LockedCard key={sec.num} {...sp} {...sec} />)}
                </div>
                <div className="locked-grid">
                  {lockedSections.slice(3,6).map(sec => <LockedCard key={sec.num} {...sp} {...sec} />)}
                </div>
              </UpsellBanner>
              {['s5','s6','s7','s8','s9'].map(id => <div key={id} id={id} style={{ height:0, overflow:'hidden' }} />)}
            </Sec>
          ) : (
            // PREMIUM VERSION — all sections fully unlocked
            <>
              <Sec id="s4">
                <ReportCard {...sp} id="relationship" num="04" label="Relationship Intelligence" subtitle={d.relationship_intelligence.archetype} cardColor="blue">
                  <div className="divider" />
                  <p className="archetype">{d.relationship_intelligence.archetype}</p>
                  {d.relationship_intelligence.analysis.map((p,i) => <p key={i} className="body-text">{p}</p>)}
                  <div className="divider" />
                  <div className="two-col">
                    <div>
                      <span className="sub-label">Compatibility Strengths</span>
                      {d.relationship_intelligence.compatibility_strengths.map((s,i) => (
                        <div key={i} className="list-item"><span className="list-dot list-dot-success" /><p className="list-text">{s}</p></div>
                      ))}
                    </div>
                    <div>
                      <span className="sub-label">Watch Points</span>
                      {d.relationship_intelligence.watch_points.map((w,i) => (
                        <div key={i} className="list-item"><span className="list-dot list-dot-warn" /><p className="list-text">{w}</p></div>
                      ))}
                    </div>
                  </div>
                  <div className="divider" />
                  <span className="sub-label">Partner Needs</span>
                  {d.relationship_intelligence.partner_needs.map((n,i) => (
                    <div key={i} className="list-item"><span className="list-dot" /><p className="list-text">{n}</p></div>
                  ))}
                </ReportCard>
              </Sec>

              <Sec id="s5">
                <ReportCard {...sp} id="financial" num="05" label="Financial Timing Patterns" subtitle={d.financial_patterns.archetype} cardColor="blue">
                  <div className="divider" />
                  <p className="archetype">{d.financial_patterns.archetype}</p>
                  {d.financial_patterns.analysis.map((p,i) => <p key={i} className="body-text">{p}</p>)}
                  <div className="divider" />
                  <div className="two-col">
                    <div>
                      <span className="sub-label">Prosperity Triggers</span>
                      {d.financial_patterns.prosperity_triggers.map((t,i) => (
                        <div key={i} className="list-item"><span className="list-dot list-dot-success" /><p className="list-text">{t}</p></div>
                      ))}
                    </div>
                    <div>
                      <span className="sub-label">Caution Triggers</span>
                      {d.financial_patterns.caution_triggers.map((t,i) => (
                        <div key={i} className="list-item"><span className="list-dot list-dot-rose" /><p className="list-text">{t}</p></div>
                      ))}
                    </div>
                  </div>
                  <div className="action-block success">
                    <div className="row" style={{ marginBottom:8 }}>
                      <span className="action-block-label" style={{ color:'rgba(34,197,94,.9)' }}>{d.financial_patterns.wealth_timing.label}</span>
                      <span className="date-range">{d.financial_patterns.wealth_timing.date_range}</span>
                    </div>
                    <p className="body-text" style={{ margin:0 }}>{d.financial_patterns.wealth_timing.content}</p>
                  </div>
                </ReportCard>
              </Sec>

              <Sec id="s6">
                <ReportCard {...sp} id="cycles" num="06" label="Life Cycles · Current Phase" subtitle={d.life_cycle_phase.archetype} cardColor="blue" statusTag="TRANSITION PHASE">
                  <div className="divider" />
                  <p className="archetype">{d.life_cycle_phase.archetype}</p>
                  {d.life_cycle_phase.analysis.map((p,i) => <p key={i} className="body-text">{p}</p>)}
                  <div style={{ margin:'24px 0', background:'rgba(245,158,11,0.07)', border:'1px solid rgba(245,158,11,.25)', borderRadius:12, padding:'16px 20px' }}>
                    <span className="sub-label">Phase Dates</span>
                    <p className="body-text" style={{ margin:0 }}>{d.life_cycle_phase.phase_dates}</p>
                  </div>
                  <div className="divider" />
                  <span className="sub-label">Next Phase Preview</span>
                  <div style={{ marginBottom:24, background:'rgba(74,124,255,0.08)', border:'1px solid rgba(74,124,255,.28)', borderRadius:12, padding:'16px 20px' }}>
                    <p className="body-text" style={{ margin:0 }}>{d.life_cycle_phase.next_phase}</p>
                  </div>
                  <span className="sub-label">12-Month Outlook</span>
                  <p className="body-text">{d.life_cycle_phase.outlook_12m}</p>
                </ReportCard>
              </Sec>

              <Sec id="s7">
                <ReportCard {...sp} id="windows" num="07" label="High-Leverage Windows" cardColor="blue" statusTag={`${d.high_leverage_windows.length} ACTIVE`}>
                  <div className="divider" />
                  {d.high_leverage_windows.map((win,i) => {
                    const boxBorder = win.tag_type==='success'?'rgba(34,197,94,.22)':win.tag_type==='blue'?'rgba(74,124,255,.22)':'rgba(139,92,246,.22)'
                    const accentColor = WIN_COLOR[win.tag_type]?.action || 'var(--success)'
                    return (
                      <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${boxBorder}`, borderRadius:12, padding:20, marginBottom:i<d.high_leverage_windows.length-1?16:0 }}>
                        <div className="row-between">
                          <div><span className="sub-label" style={{ marginTop:0 }}>Window {win.window_number}</span><p className="win-title">{win.label}</p></div>
                          <span className={`tag ${TAG_MAP[win.tag_type]||'tag-gold'}`}>{win.date_range}</span>
                        </div>
                        <span className="sub-label">Favours</span><p className="body-text">{win.favours}</p>
                        <span className="sub-label">Planetary Basis</span><p className="body-text">{win.planetary_basis}</p>
                        <div style={{ borderLeft:`3px solid ${accentColor}`, paddingLeft:16, margin:'16px 0 0' }}>
                          <span className="action-block-label" style={{ color:accentColor }}>Action</span>
                          <p className="body-text" style={{ margin:0 }}>{win.action}</p>
                        </div>
                      </div>
                    )
                  })}
                </ReportCard>
              </Sec>

              <Sec id="s8">
                <ReportCard {...sp} id="risks" num="08" label="Risk Periods · Navigation">
                  <div className="divider" />
                  {d.risk_periods.map((rp,i) => (
                    <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(244,63,94,.22)', borderRadius:12, padding:20, marginBottom:i<d.risk_periods.length-1?16:0 }}>
                      <div className="row-between">
                        <div>
                          <span className="sub-label" style={{ color:'var(--rose)', marginTop:0 }}>{rp.risk_type}</span>
                          <p className="win-title">{rp.label}</p>
                        </div>
                        <span className="tag tag-danger">{rp.date_range}</span>
                      </div>
                      <span className="sub-label">What Triggers It</span>
                      <p className="body-text">{rp.what_triggers_it}</p>
                      <div style={{ borderLeft:'3px solid var(--rose)', paddingLeft:16, margin:'16px 0 0' }}>
                        <span className="action-block-label" style={{ color:'var(--rose)' }}>Navigation Strategy</span>
                        <p className="body-text" style={{ margin:0 }}>{rp.navigation_strategy}</p>
                      </div>
                    </div>
                  ))}
                </ReportCard>
              </Sec>

              <Sec id="s9">
                <ReportCard {...sp} id="decision" num="09" label="Decision Intelligence Summary" premium labelGold labelSize="xs">
                  <div className="divider" />
                  {d.decision_intelligence.synthesis.map((p,i) => <p key={i} className="body-text">{p}</p>)}
                  <div className="quote" style={{ margin:'24px 0' }}>
                    <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'clamp(1.2rem,2.5vw,1.65rem)', lineHeight:1.5, color:'var(--gold)', fontStyle:'italic', margin:0 }}>
                      {d.decision_intelligence.core_insight}
                    </p>
                  </div>
                  <div className="divider" />
                  <span className="sub-label">Immediate Actions</span>
                  {d.decision_intelligence.immediate_actions.map((a,i) => (
                    <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(201,168,76,0.30)', borderRadius:12, padding:'14px 18px', marginBottom:i<d.decision_intelligence.immediate_actions.length-1?12:0 }}>
                      <div style={{ display:'flex', gap:12 }}>
                        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:'var(--gold)', flexShrink:0, paddingTop:2 }}>
                          {String(i+1).padStart(2,'0')}
                        </span>
                        <p className="body-text" style={{ margin:0 }}>{a.content}</p>
                      </div>
                    </div>
                  ))}
                </ReportCard>
              </Sec>
            </>
          )}

          <p style={{ textAlign:'center', marginTop:40, marginBottom:24, fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:'0.1em', color:'var(--text-dim)' }}>
            {d.disclaimer} · {d.user.report_id} · Generated {d.user.generated_at}
          </p>
        </main>
      </div>
      <div className={`toast${vis?' show':''}`}>{msg}</div>
    </>
  )
}
