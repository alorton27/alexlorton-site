import json

# Panel content, carried over from the canvas's shared pop-out panel.
P = {
  "career": { "kicker": "Professional background", "accent": "#8A5A00", "glow": "#F0C26B", "title": "Fifteen years building one company.", "intro": "I cofounded Cater2.me in 2010 and ran it as Co-CEO until its sale in 2025. Before that, strategy consulting at Oliver Wyman. Now: boards, advising, and figuring out what to build next.", "stats": [{ "v": "15 yrs", "k": "Cofounder to exit" }, { "v": "3", "k": "Board & advisory seats" }], "rows": [{ "a": "Cater2.me", "b": "Cofounder & Co-CEO · 2010–2025" }, { "a": "Onbrane", "b": "Chairman · 2021–" }, { "a": "Rep’d", "b": "Advisor & Mentor · 2021–" }, { "a": "The Azure", "b": "Board Treasurer · 2023–" }, { "a": "Oliver Wyman", "b": "Engagement Manager · 2006–2010" }, { "a": "Wharton", "b": "B.S. Economics · 2006" }], "cta": "Download résumé" },
  "running": { "kicker": "Running", "accent": "#C2410C", "glow": "#FF8A5B", "title": "2:39, and 35 finish lines.", "intro": "Marathons and ultras are where I learned patience, pacing and how to suffer politely. Most mornings start with a run.", "stats": [{ "v": "2:39", "k": "Marathon PR" }, { "v": "35+", "k": "Marathons & ultras" }], "rows": [{ "a": "Latest run", "b": "[DISTANCE] · [PACE] (Strava)" }, { "a": "This week", "b": "[MILES] mi" }, { "a": "Next race", "b": "[RACE NAME]" }], "cta": "Follow on Strava" },
  "buckeyes": { "kicker": "Ohio State", "accent": "#BB0000", "glow": "#FF6B6B", "title": "O-H! (You say I-O.)", "intro": "New York address, Ohio heart. Fall Saturdays are spoken for.", "stats": [{ "v": "[W–L]", "k": "This season" }, { "v": "[DATE]", "k": "Next kickoff" }], "rows": [{ "a": "Next up", "b": "[OPPONENT]" }, { "a": "Last game", "b": "[RESULT]" }], "cta": "Go Bucks" },
  "writing": { "kicker": "Writing", "accent": "#1D4ED8", "glow": "#8FB4FF", "title": "Notes from the build.", "intro": "I write on Substack about building companies, running, and whatever I’m chewing on.", "stats": [], "rows": [{ "a": "[LATEST POST TITLE]", "b": "[DATE]" }, { "a": "[POST TITLE]", "b": "[DATE]" }, { "a": "[POST TITLE]", "b": "[DATE]" }], "cta": "Read all posts" },
  "contact": { "kicker": "Contact", "accent": "#047857", "glow": "#5FD3A6", "title": "Drop me a line.", "intro": "Building something hard, looking for a board member, or just want to talk running? I read every message.", "stats": [], "rows": [], "cta": "" },
  "lab": { "kicker": "The Lab", "accent": "#6D28D9", "glow": "#B79CFF", "title": "Things I built for fun.", "intro": "Small tools and toys. Some are polished, some are half-baked. I switch them on and off from the admin.", "stats": [], "rows": [{ "a": "Interval Timer", "b": "Plan the day in timed blocks" }, { "a": "Whiteboard", "b": "Sketch an idea" }, { "a": "Pong", "b": "The classic" }, { "a": "Pizza Party", "b": "Pick your pie" }], "cta": "Open the Lab" },
  "about": { "kicker": "Hi, I’m Alex", "accent": "#1D4ED8", "glow": "#8FB4FF", "title": "New Yorker. Ohioan. Builder.", "intro": "I spent fifteen years building Cater2.me with my cofounder, from the first order to the sale in 2025. Before that, Oliver Wyman, and before that, Wharton. Now I chair the board at Onbrane, advise founders at Rep’d, and look for the next hard problem worth working on.", "stats": [{ "v": "15 yrs", "k": "Cofounder to exit" }, { "v": "2:39", "k": "Marathon PR" }], "rows": [{ "a": "Based in", "b": "New York, NY" }, { "a": "From", "b": "Ohio" }, { "a": "Open to", "b": "Boards, advising, new projects" }], "cta": "Get in touch" },
  "education": { "kicker": "Education", "accent": "#011F5B", "glow": "#9DB7E8", "title": "Wharton, Class of 2006.", "intro": "B.S. in Economics from the Wharton School at the University of Pennsylvania.", "stats": [{ "v": "B.S.", "k": "Economics" }, { "v": "2002–06", "k": "The Wharton School" }], "rows": [{ "a": "Degree", "b": "B.S. in Economics" }, { "a": "Years", "b": "2002–2006" }, { "a": "Concentrations", "b": "Accounting, Legal Studies, Entrepreneurship" }, { "a": "Minor", "b": "German" }], "cta": "" },
  "books": { "kicker": "Bookshelf", "accent": "#8A5A00", "glow": "#E9C88E", "title": "What I’m reading.", "intro": "The books on my nightstand right now, and the ones I keep giving to friends.", "stats": [], "rows": [], "sections": [{ "h": "Currently reading", "rows": [{ "a": "[BOOK TITLE]", "b": "[AUTHOR]" }, { "a": "[BOOK TITLE]", "b": "[AUTHOR]" }] }, { "h": "All-time favorites", "rows": [{ "a": "[BOOK TITLE]", "b": "[AUTHOR]" }, { "a": "[BOOK TITLE]", "b": "[AUTHOR]" }, { "a": "[BOOK TITLE]", "b": "[AUTHOR]" }, { "a": "[BOOK TITLE]", "b": "[AUTHOR]" }] }], "cta": "See the full list" },
  "life": { "kicker": "Off the clock", "accent": "#0F766E", "glow": "#5FD3C4", "title": "Dad, New Yorker, crossword person.", "intro": "Father to two great kids, husband to an amazing wife. Daily NYT crossword solver. Collaborator, negotiator, peacemaker.", "stats": [{ "v": "[TIME]", "k": "Today’s crossword" }, { "v": "[DAYS]", "k": "Streak" }], "rows": [], "cta": "" }
}

BLURB = {
  "about": "The view from the study. Who I am, in short.",
  "buckeyes": "Ohio State, always. Fall Saturdays are spoken for.",
  "life": "A drawing from the kids. Life off the clock.",
  "running": "A framed bib and a row of medals. 2:39 marathon PR.",
  "career": "The bookshelf: Wharton, Cater2.me, Onbrane and more.",
  "writing": "Notes from the build, my writing on Substack.",
  "contact": "An envelope on the desk. Get in touch.",
  "lab": "The Lab: small tools and games I built for fun.",
  "lamp": "The desk lamp. Flip it to change the light.",
  "books": "A row of books: what I’m reading and my favorites.",
  "education": "The Wharton diploma: my education.",
}

LABEL = {
  "about": "Hi, I’m Alex", "buckeyes": "Ohio State", "life": "Off the clock",
  "running": "Running", "career": "Professional background", "writing": "Writing",
  "contact": "Get in touch", "lab": "The Lab", "lamp": "Lamp", "books": "Reading list", "education": "Education",
}


def logic(spots, extra="() => ({})", blurbs=None, labels=None, poverride=None):
    """spots: list of (id, x, y, w, h, dx, dy) in 1440x900 px."""
    B = {**BLURB, **(blurbs or {})}
    LB = {**LABEL, **(labels or {})}
    PP = {k: {**v, **((poverride or {}).get(k, {}))} for k, v in P.items()}
    S = [[sid, LB[sid], x, y, w, h, B[sid], dx, dy] for (sid, x, y, w, h, dx, dy) in spots]
    return """class Component extends DCLogic {
  constructor(p) { super(p); this.state = { open: null, hover: null, lamp: true }; }
  renderVals() {
    const P = %s;
    const S = %s;
    const lamp = this.state.lamp;
    const hov = this.state.hover;
    const h = {};
    S.forEach((s) => { h[s[0]] = hov === s[0] ? 'on' : ''; });
    const cur = this.state.open ? P[this.state.open] : null;
    const empty = { kicker: '', accent: '#000000', glow: '#FFFFFF', title: '', intro: '', stats: [], rows: [], sections: [], cta: '' };
    const c = cur || empty;
    const p = { ...c, sections: c.sections || [], hasSections: !!(c.sections && c.sections.length), hasStat: c.stats.length > 0, isForm: this.state.open === 'contact', hasRows: c.rows.length > 0, hasCta: !!c.cta };
    const hs = S.find((s) => s[0] === hov);
    const lampLabel = lamp ? 'Lights off' : 'Lights on';
    const base = {
      h, p,
      spots: S.map(([id, label, x, y, w, hh, blurb, dx, dy]) => ({
        id, label: id === 'lamp' ? lampLabel : label, blurb, x, y, w, h: hh,
        dl: dx - x, dt: dy - y, mx: Math.round((dx / 1440) * 1000) / 10, my: Math.round((dy / 900) * 1000) / 10,
        cls: hov === id ? 'on' : '',
        enter: () => this.setState({ hover: id }),
        pick: () => id === 'lamp' ? this.setState({ lamp: !this.state.lamp }) : this.setState({ open: id })
      })),
      leave: () => this.setState({ hover: null }),
      lampOn: lamp ? 1 : 0,
      lampOff: lamp ? 0 : 1,
      lampHint: lamp ? '' : 'Lights off. Try the lamp.',
      hoverOn: !!hs,
      notHover: !hs,
      hoverLabel: hs ? (hs[0] === 'lamp' ? lampLabel : hs[1]) : '',
      hoverBlurb: hs ? hs[6] : '',
      isOpen: !!this.state.open,
      openContact: () => this.setState({ open: 'contact' }),
      close: () => this.setState({ open: null })
    };
    const extra = (%s)(this, base);
    return { ...base, ...extra };
  }
}""" % (json.dumps(PP, ensure_ascii=False), json.dumps(S, ensure_ascii=False), extra)


def page(title, fonts, css, body, script, w=1440, h=900, props=None):
    dp = {"$preview": {"width": w, "height": h}}
    if props:
        dp = {**props, **dp}
    dps = json.dumps(dp, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="{fonts}" rel="stylesheet">
<style>
body{{margin:0}}
{css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{dps}'>
{script}
</script>
</body>
</html>
"""
