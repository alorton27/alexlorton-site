import json

NAV = [
    ["home", "Home intro", "Intro card"],
    ["about", "Hi, I’m Alex", "The window"],
    ["career", "Professional background", "The laptop"],
    ["education", "Education", "Wharton diploma"],
    ["running", "Running", "Bib and medals"],
    ["buckeyes", "Ohio State", "The pennant"],
    ["life", "Off the clock", "Kids’ drawing"],
    ["writing", "Blog", "Notebook"],
    ["books", "Reading list", "Bookshelf"],
    ["lab", "Projects", "Filing cabinet"],
    ["contact", "Get in touch", "Inbox tray"],
]

INP = "height:44px;box-sizing:border-box;border:1px solid #D9D6CE;border-radius:10px;padding:0 12px;font:15px Inter,sans-serif;color:#16161A;background:#FFFFFF;min-width:0"
LBL = "display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#45433D"
CARD = "background:#FFFFFF;border:1px solid #E6E2DA;border-radius:16px;padding:22px 24px;display:flex;flex-direction:column;gap:16px"
ICON_BTN = "width:40px;height:44px;flex:none;border:1px solid #E2DED4;border-radius:10px;background:#FBFAF7;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0"
ADD_BTN = "align-self:flex-start;height:40px;padding:0 16px;border:1px dashed #BDB8AE;border-radius:10px;background:transparent;font:600 13px Inter,sans-serif;color:#45433D;cursor:pointer"
UP = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 9l4-4 4 4" stroke="#45433D" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
DOWN = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" stroke="#45433D" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
TRASH = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 4h9M5.5 4V2.5h3V4M4 4l.6 7.5h4.8L10 4" stroke="#9A4A3A" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def row_editor(var, label_a, label_b):
    return f"""<div style="display:flex;gap:8px;align-items:center">
                  <span style="width:20px;flex:none;color:#A39E94;font-size:12px;text-align:right">{{{{{var}.n}}}}</span>
                  <input aria-label="{label_a} {{{{{var}.n}}}}" placeholder="{label_a}" value="{{{{{var}.a}}}}" onChange="{{{{{var}.setA}}}}" style="{INP};flex:1">
                  <input aria-label="{label_b} {{{{{var}.n}}}}" placeholder="{label_b}" value="{{{{{var}.b}}}}" onChange="{{{{{var}.setB}}}}" style="{INP};flex:1.4">
                  <button aria-label="Move up" onClick="{{{{{var}.up}}}}" style="{ICON_BTN};opacity:{{{{{var}.upOp}}}}">{UP}</button>
                  <button aria-label="Move down" onClick="{{{{{var}.down}}}}" style="{ICON_BTN};opacity:{{{{{var}.downOp}}}}">{DOWN}</button>
                  <button aria-label="Remove" onClick="{{{{{var}.del}}}}" style="{ICON_BTN}">{TRASH}</button>
                </div>"""


def body():
    return f"""<div style="width:1440px;height:900px;position:relative;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#16161A;background:#F4F2EE">

<sc-if value="{{{{showLogin}}}}" hint-placeholder-val="{{{{ false }}}}">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 30% 20%,#2C3037 0%,#131417 70%);display:flex;align-items:center;justify-content:center">
    <form style="width:420px;box-sizing:border-box;background:#FBFAF7;border-radius:22px;padding:40px 40px 32px;display:flex;flex-direction:column;gap:18px;box-shadow:0 40px 100px rgba(0,0,0,0.45)">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;border-radius:50%;background:#16161A;display:flex;align-items:center;justify-content:center">
          <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><rect x="2" y="8" width="14" height="11" rx="2.5" fill="#E9C88E"/><path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#E9C88E" stroke-width="2" fill="none"/><circle cx="9" cy="13" r="1.6" fill="#16161A"/></svg>
        </div>
        <span style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#8A5A00">alexlorton.com</span>
      </div>
      <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:36px;line-height:1.05">Admin sign-in</h1>
      <p style="margin:0;font-size:15px;line-height:1.55;color:#5A574F">Edit what the study says. Changes go live when you publish.</p>
      <label style="{LBL}">Email<input type="email" autocomplete="username" style="{INP}"></label>
      <label style="{LBL}">Password<input type="password" autocomplete="current-password" style="{INP}"></label>
      <button type="button" onClick="{{{{signIn}}}}" style="height:48px;border:0;border-radius:999px;background:#16161A;color:#FBFAF7;font:600 15px Inter,sans-serif;cursor:pointer;margin-top:4px">Sign in</button>
      <button type="button" onClick="{{{{exit}}}}" style="height:44px;border:0;background:transparent;color:#45433D;font:500 14px Inter,sans-serif;cursor:pointer;text-decoration:underline">Back to the study</button>
    </form>
  </div>
</sc-if>

<sc-if value="{{{{showDash}}}}" hint-placeholder-val="{{{{ true }}}}">
  <div style="position:absolute;inset:0;display:flex">
    <aside style="width:268px;flex:none;box-sizing:border-box;background:#16161A;color:#F3ECDF;display:flex;flex-direction:column;padding:26px 14px 20px;gap:22px">
      <div style="padding:0 12px;display:flex;flex-direction:column;gap:4px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#E9C88E">alexlorton.com</span>
        <span style="font-family:Newsreader,Georgia,serif;font-size:26px;line-height:1.1">Study admin</span>
      </div>
      <nav aria-label="Sections" style="display:flex;flex-direction:column;gap:2px">
        <sc-for list="{{{{nav}}}}" as="n" hint-placeholder-count="11">
          <button onClick="{{{{n.pick}}}}" aria-current="{{{{n.current}}}}" style="height:50px;border:0;border-radius:10px;background:{{{{n.bg}}}};box-shadow:inset 3px 0 0 {{{{n.bar}}}};display:flex;align-items:center;gap:10px;padding:0 12px;cursor:pointer;text-align:left">
            <span style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0">
              <span style="font:600 14px Inter,sans-serif;color:{{{{n.fg}}}}">{{{{n.label}}}}</span>
              <span style="font:12px Inter,sans-serif;color:#A8A397">{{{{n.where}}}}</span>
            </span>
            <span aria-hidden="true" style="width:8px;height:8px;border-radius:50%;background:{{{{n.dot}}}};flex:none"></span>
          </button>
        </sc-for>
      </nav>
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;padding:0 4px">
        <button onClick="{{{{exit}}}}" style="height:44px;border:1px solid rgba(243,236,223,0.25);border-radius:10px;background:transparent;color:#F3ECDF;font:600 14px Inter,sans-serif;cursor:pointer">View the study</button>
        <button onClick="{{{{signOut}}}}" style="height:44px;border:0;border-radius:10px;background:transparent;color:#C9C3B6;font:500 14px Inter,sans-serif;cursor:pointer">Sign out</button>
      </div>
    </aside>

    <main style="flex:1;min-width:0;display:flex;flex-direction:column">
      <div style="height:92px;flex:none;box-sizing:border-box;padding:0 32px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid #E2DED4;background:#FBFAF7">
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0">
          <span style="font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#7A756B">Opens from · {{{{where}}}}</span>
          <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:32px;line-height:1.05">{{{{secLabel}}}}</h1>
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex:none">
          <span style="height:32px;display:inline-flex;align-items:center;gap:8px;padding:0 14px;border-radius:999px;background:{{{{statusBg}}}};color:{{{{statusFg}}}};font-size:13px;font-weight:600"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:{{{{statusFg}}}}"></span>{{{{status}}}}</span>
          <button onClick="{{{{discard}}}}" style="height:44px;padding:0 18px;border:1px solid #D9D6CE;border-radius:999px;background:#FFFFFF;color:#45433D;font:600 14px Inter,sans-serif;cursor:pointer">Discard</button>
          <button onClick="{{{{save}}}}" style="height:44px;padding:0 22px;border:0;border-radius:999px;background:{{{{saveBg}}}};color:#FBFAF7;font:600 14px Inter,sans-serif;cursor:pointer">Save and publish</button>
        </div>
      </div>

      <div style="flex:1;min-height:0;display:flex">
        <div style="flex:1;min-width:0;overflow:auto;padding:28px 32px 40px;display:flex;flex-direction:column;gap:20px">

          <section style="{CARD}">
            <div style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0;font-size:16px;font-weight:600">Text</h2><p style="margin:0;font-size:13px;color:#6B675F">{{{{textHelp}}}}</p></div>
            <label style="{LBL}">{{{{kickerLabel}}}}<input value="{{{{f.kicker}}}}" onChange="{{{{f.setKicker}}}}" style="{INP}"></label>
            <label style="{LBL}">Title<input value="{{{{f.title}}}}" onChange="{{{{f.setTitle}}}}" style="{INP};font-family:Newsreader,Georgia,serif;font-size:18px"></label>
            <label style="{LBL}">Intro<textarea rows="4" onChange="{{{{f.setIntro}}}}" value="{{{{f.intro}}}}" style="{INP};height:auto;padding:10px 12px;line-height:1.5;resize:vertical"></textarea></label>
          </section>

          <sc-if value="{{{{showStats}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <div style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0;font-size:16px;font-weight:600">Highlights</h2><p style="margin:0;font-size:13px;color:#6B675F">The big numbers at the top of the pop-out. Two fit best.</p></div>
              <sc-for list="{{{{stats}}}}" as="st" hint-placeholder-count="2">
                <div style="display:flex;gap:8px;align-items:center">
                  <input aria-label="Highlight value" placeholder="Value" value="{{{{st.v}}}}" onChange="{{{{st.setV}}}}" style="{INP};width:140px;flex:none;font-family:Newsreader,Georgia,serif;font-size:18px">
                  <input aria-label="Highlight label" placeholder="Label" value="{{{{st.k}}}}" onChange="{{{{st.setK}}}}" style="{INP};flex:1">
                  <button aria-label="Remove highlight" onClick="{{{{st.del}}}}" style="{ICON_BTN}">{TRASH}</button>
                </div>
              </sc-for>
              <button onClick="{{{{addStat}}}}" style="{ADD_BTN}">+ Add highlight</button>
            </section>
          </sc-if>

          <sc-if value="{{{{showRows}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <div style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0;font-size:16px;font-weight:600">{{{{rowsTitle}}}}</h2><p style="margin:0;font-size:13px;color:#6B675F">{{{{rowsHelp}}}}</p></div>
              <sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="5">
                {row_editor("r", "Name", "Detail")}
              </sc-for>
              <button onClick="{{{{addRow}}}}" style="{ADD_BTN}">+ Add item</button>
            </section>
          </sc-if>

          <sc-if value="{{{{showSections}}}}" hint-placeholder-val="{{{{ false }}}}">
            <sc-for list="{{{{sections}}}}" as="sec" hint-placeholder-count="2">
              <section style="{CARD}">
                <label style="{LBL}">List name<input value="{{{{sec.h}}}}" onChange="{{{{sec.setH}}}}" style="{INP};font-weight:600"></label>
                <sc-for list="{{{{sec.rows}}}}" as="br" hint-placeholder-count="3">
                  {row_editor("br", "Title", "Author")}
                </sc-for>
                <button onClick="{{{{sec.add}}}}" style="{ADD_BTN}">+ Add book</button>
              </section>
            </sc-for>
          </sc-if>

          <sc-if value="{{{{showCta}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <div style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0;font-size:16px;font-weight:600">Button</h2><p style="margin:0;font-size:13px;color:#6B675F">Leave the label empty to hide the button.</p></div>
              <div style="display:flex;gap:12px">
                <label style="{LBL};flex:1">Label<input value="{{{{f.cta}}}}" onChange="{{{{f.setCta}}}}" style="{INP}"></label>
                <label style="{LBL};flex:1.4">Link<input type="url" placeholder="https://" value="{{{{f.ctaUrl}}}}" onChange="{{{{f.setCtaUrl}}}}" style="{INP}"></label>
              </div>
            </section>
          </sc-if>
        </div>

        <div style="width:420px;flex:none;box-sizing:border-box;background:#1B1C1F;padding:22px 26px 32px;overflow:auto;display:flex;flex-direction:column;gap:16px">
          <span style="font-size:12px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#B9B0A0">Live preview</span>
          <sc-if value="{{{{pv.isHome}}}}" hint-placeholder-val="{{{{ false }}}}">
            <div style="border-radius:20px;padding:26px 26px;background:rgba(40,40,44,0.9);border:1px solid rgba(255,255,255,0.14);color:#F6F4EF;display:flex;flex-direction:column;gap:10px">
              <span style="font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#E9C88E">{{{{pv.kicker}}}}</span>
              <span style="font-family:Newsreader,Georgia,serif;font-size:34px;line-height:1.05">{{{{pv.title}}}}</span>
              <span style="font-size:14px;line-height:1.6;color:#D9D6CF">{{{{pv.intro}}}}</span>
            </div>
          </sc-if>
          <sc-if value="{{{{pv.isPanel}}}}" hint-placeholder-val="{{{{ true }}}}">
            <div style="border-radius:18px;background:#141210;border:1px solid rgba(255,236,206,0.12);color:#F3ECDF;padding:24px 24px 28px;display:flex;flex-direction:column;gap:16px">
              <span style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{{{pv.glow}}}}">{{{{pv.kicker}}}}</span>
              <span style="font-family:Newsreader,Georgia,serif;font-size:30px;line-height:1.05">{{{{pv.title}}}}</span>
              <span style="font-size:14px;line-height:1.6;color:#CFC6B6">{{{{pv.intro}}}}</span>
              <sc-if value="{{{{pv.hasStat}}}}" hint-placeholder-val="{{{{ true }}}}">
                <div style="display:flex;gap:10px">
                  <sc-for list="{{{{pv.stats}}}}" as="ps" hint-placeholder-count="2">
                    <div style="flex:1;border:1px solid rgba(255,236,206,0.14);border-radius:12px;padding:12px 14px;background:rgba(255,255,255,0.04)">
                      <div style="font-family:Newsreader,Georgia,serif;font-size:26px;line-height:1;color:{{{{pv.glow}}}}">{{{{ps.v}}}}</div>
                      <div style="font-size:12px;color:#B9B0A0;margin-top:6px">{{{{ps.k}}}}</div>
                    </div>
                  </sc-for>
                </div>
              </sc-if>
              <sc-for list="{{{{pv.sections}}}}" as="psec" hint-placeholder-count="0">
                <div style="display:flex;flex-direction:column">
                  <span style="font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:{{{{pv.glow}}}};padding:6px 0 8px">{{{{psec.h}}}}</span>
                  <sc-for list="{{{{psec.rows}}}}" as="pb" hint-placeholder-count="3">
                    <div style="padding:10px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:12px"><span style="font-family:Newsreader,Georgia,serif;font-size:16px">{{{{pb.a}}}}</span><span style="font-size:12px;color:#B9B0A0;text-align:right">{{{{pb.b}}}}</span></div>
                  </sc-for>
                </div>
              </sc-for>
              <sc-if value="{{{{pv.isForm}}}}" hint-placeholder-val="{{{{ false }}}}">
                <div style="display:flex;flex-direction:column;gap:8px"><div style="height:36px;border-radius:8px;border:1px solid rgba(255,236,206,0.2)"></div><div style="height:36px;border-radius:8px;border:1px solid rgba(255,236,206,0.2)"></div><div style="height:72px;border-radius:8px;border:1px solid rgba(255,236,206,0.2)"></div></div>
              </sc-if>
              <div style="display:flex;flex-direction:column">
                <sc-for list="{{{{pv.rows}}}}" as="pr" hint-placeholder-count="4">
                  <div style="padding:11px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:12px"><span style="font-weight:600;font-size:13px">{{{{pr.a}}}}</span><span style="font-size:12px;color:#B9B0A0;text-align:right">{{{{pr.b}}}}</span></div>
                </sc-for>
              </div>
              <sc-if value="{{{{pv.hasCta}}}}" hint-placeholder-val="{{{{ true }}}}">
                <span style="align-self:flex-start;color:#17130F;background:#F3ECDF;border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600">{{{{pv.cta}}}}</span>
              </sc-if>
            </div>
          </sc-if>
        </div>
      </div>
    </main>
  </div>
</sc-if>
</div>"""


LOGIC = r"""class Component extends DCLogic {
  constructor(p) {
    super(p);
    const src = JSON.parse(JSON.stringify(p.content || DEFAULT));
    this.state = { authed: (p.screen || 'dashboard') !== 'login', saved: src, draft: JSON.parse(JSON.stringify(src)), sec: 'career', flash: '' };
  }
  upd(fn) {
    const d = JSON.parse(JSON.stringify(this.state.draft));
    fn(d);
    this.setState({ draft: d, flash: '' });
  }
  renderVals() {
    const D = this.state.draft, S = this.state.saved, id = this.state.sec;
    const c = D[id] || {};
    const mv = (arr, i, dir) => { const j = i + dir; if (j < 0 || j >= arr.length) return; const t = arr[i]; arr[i] = arr[j]; arr[j] = t; };
    const set = (k) => (e) => { const v = e.target.value; this.upd((d) => { d[id][k] = v; }); };
    const listItems = (arr, path) => arr.map((r, i) => ({
      a: r.a, b: r.b, n: i + 1,
      setA: (e) => { const v = e.target.value; this.upd((d) => { path(d)[i].a = v; }); },
      setB: (e) => { const v = e.target.value; this.upd((d) => { path(d)[i].b = v; }); },
      up: () => this.upd((d) => mv(path(d), i, -1)),
      down: () => this.upd((d) => mv(path(d), i, 1)),
      del: () => this.upd((d) => { path(d).splice(i, 1); }),
      upOp: i === 0 ? 0.3 : 1,
      downOp: i === arr.length - 1 ? 0.3 : 1
    }));
    const nav = NAV.map(([nid, label, where]) => {
      const on = nid === id;
      const changed = JSON.stringify(D[nid]) !== JSON.stringify(S[nid]);
      return { label, where, current: on ? 'page' : 'false', bg: on ? '#2A2B30' : 'transparent', fg: on ? '#FFFFFF' : '#D9D3C6', bar: on ? '#E9C88E' : 'transparent', dot: changed ? '#E9C88E' : 'transparent', pick: () => this.setState({ sec: nid }) };
    });
    const here = NAV.find((n) => n[0] === id) || NAV[0];
    const isHome = id === 'home', isBooks = id === 'books', isContact = id === 'contact';
    const dirty = JSON.stringify(D) !== JSON.stringify(S);
    const stats = (c.stats || []).map((s, i) => ({
      v: s.v, k: s.k,
      setV: (e) => { const v = e.target.value; this.upd((d) => { d[id].stats[i].v = v; }); },
      setK: (e) => { const v = e.target.value; this.upd((d) => { d[id].stats[i].k = v; }); },
      del: () => this.upd((d) => { d[id].stats.splice(i, 1); })
    }));
    const sections = (c.sections || []).map((s, si) => ({
      h: s.h,
      setH: (e) => { const v = e.target.value; this.upd((d) => { d[id].sections[si].h = v; }); },
      rows: listItems(s.rows, (d) => d[id].sections[si].rows),
      add: () => this.upd((d) => { d[id].sections[si].rows.push({ a: '', b: '' }); })
    }));
    const rowsTitle = { career: 'Roles', education: 'Details', lab: 'Projects', writing: 'Posts', running: 'Running log' }[id] || 'List';
    return {
      showLogin: !this.state.authed,
      showDash: !!this.state.authed,
      nav,
      where: here[2],
      secLabel: here[1],
      textHelp: isHome ? 'The card in the lower-left corner of the study.' : 'What the pop-out says when someone clicks this in the study.',
      kickerLabel: isHome ? 'Small label' : 'Heading',
      f: {
        kicker: c.kicker || '', title: c.title || '', intro: c.intro || '', cta: c.cta || '', ctaUrl: c.ctaUrl || '',
        setKicker: set('kicker'), setTitle: set('title'), setIntro: set('intro'), setCta: set('cta'), setCtaUrl: set('ctaUrl')
      },
      showStats: !isHome && !isContact,
      showRows: !isHome && !isContact && !isBooks,
      showSections: isBooks,
      showCta: !isHome && !isContact,
      stats,
      addStat: () => this.upd((d) => { d[id].stats = d[id].stats || []; d[id].stats.push({ v: '', k: '' }); }),
      rows: listItems(c.rows || [], (d) => d[id].rows),
      addRow: () => this.upd((d) => { d[id].rows = d[id].rows || []; d[id].rows.push({ a: '', b: '' }); }),
      rowsTitle,
      rowsHelp: 'Shown as a list in the pop-out. Use the arrows to reorder.',
      sections,
      status: dirty ? 'Unsaved changes' : (this.state.flash ? 'Published to the study' : 'Up to date'),
      statusBg: dirty ? '#FFF1D6' : '#E4F3EA',
      statusFg: dirty ? '#8A5A00' : '#1F6B43',
      saveBg: dirty ? '#16161A' : '#7D7A73',
      save: () => {
        const s = JSON.parse(JSON.stringify(D));
        this.setState({ saved: s, flash: 'published' });
        if (this.props.onSave) this.props.onSave(s);
      },
      discard: () => this.setState({ draft: JSON.parse(JSON.stringify(S)), flash: '' }),
      signIn: () => this.setState({ authed: true }),
      signOut: () => this.setState({ authed: false }),
      exit: () => { if (this.props.onExit) this.props.onExit(); },
      pv: {
        isHome, isPanel: !isHome,
        kicker: c.kicker || '', title: c.title || '', intro: c.intro || '', glow: c.glow || '#E9C88E',
        stats: c.stats || [], hasStat: !isHome && (c.stats || []).length > 0,
        rows: isHome ? [] : (c.rows || []),
        sections: c.sections || [],
        isForm: isContact,
        cta: c.cta || '', hasCta: !isHome && !isContact && !!c.cta
      }
    };
  }
}"""


def build(content):
    script = "const DEFAULT = " + json.dumps(content, ensure_ascii=False) + ";\nconst NAV = " + json.dumps(NAV, ensure_ascii=False) + ";\n" + LOGIC
    props = {"content": {"editor": None}, "onSave": {"editor": None}, "onExit": {"editor": None},
             "screen": {"editor": "enum", "options": ["dashboard", "login"], "default": "dashboard"},
             "$preview": {"width": 1440, "height": 900}}
    dps = json.dumps(props, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Study admin</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&amp;family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<style>
body{{margin:0}}
</style>
</helmet>
{body()}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{dps}'>
{script}
</script>
</body>
</html>
"""
