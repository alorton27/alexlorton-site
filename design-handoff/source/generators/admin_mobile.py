"""Mobile admin (390x844), sharing the desktop admin's logic."""
import json
import admin as A

INP = A.INP
LBL = A.LBL
CARD = "background:#FFFFFF;border:1px solid #E6E2DA;border-radius:16px;padding:18px 16px;display:flex;flex-direction:column;gap:14px"
CHEV = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="#8F8A80" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
BACK = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3L5 9l6 6" stroke="#16161A" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def row_editor(var, la, lb):
    return f"""<div style="border:1px solid #ECE8E0;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;background:#FBFAF7">
                  <div style="display:flex;align-items:center;gap:6px">
                    <span style="flex:1;font-size:12px;font-weight:600;color:#8F8A80">#{{{{{var}.n}}}}</span>
                    <button aria-label="Move up" onClick="{{{{{var}.up}}}}" style="{A.ICON_BTN};opacity:{{{{{var}.upOp}}}}">{A.UP}</button>
                    <button aria-label="Move down" onClick="{{{{{var}.down}}}}" style="{A.ICON_BTN};opacity:{{{{{var}.downOp}}}}">{A.DOWN}</button>
                    <button aria-label="Remove" onClick="{{{{{var}.del}}}}" style="{A.ICON_BTN}">{A.TRASH}</button>
                  </div>
                  <input aria-label="{la} {{{{{var}.n}}}}" placeholder="{la}" value="{{{{{var}.a}}}}" onChange="{{{{{var}.setA}}}}" style="{INP};width:100%;font-weight:600">
                  <input aria-label="{lb} {{{{{var}.n}}}}" placeholder="{lb}" value="{{{{{var}.b}}}}" onChange="{{{{{var}.setB}}}}" style="{INP};width:100%">
                </div>"""


def body():
    return f"""<div style="width:390px;height:844px;position:relative;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#16161A;background:#F4F2EE">

<sc-if value="{{{{showLogin}}}}" hint-placeholder-val="{{{{ false }}}}">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 30% 10%,#2C3037 0%,#131417 70%);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box">
    <form style="width:100%;box-sizing:border-box;background:#FBFAF7;border-radius:22px;padding:30px 24px 22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(0,0,0,0.45)">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;border-radius:50%;background:#16161A;display:flex;align-items:center;justify-content:center">
          <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><rect x="2" y="8" width="14" height="11" rx="2.5" fill="#E9C88E"/><path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#E9C88E" stroke-width="2" fill="none"/><circle cx="9" cy="13" r="1.6" fill="#16161A"/></svg>
        </div>
        <span style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#8A5A00">alexlorton.com</span>
      </div>
      <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:32px;line-height:1.05">Admin sign-in</h1>
      <p style="margin:0;font-size:15px;line-height:1.55;color:#5A574F">Edit what the study says. Changes go live when you publish.</p>
      <label style="{LBL}">Email<input type="email" autocomplete="username" style="{INP};width:100%"></label>
      <label style="{LBL}">Password<input type="password" autocomplete="current-password" style="{INP};width:100%"></label>
      <button type="button" onClick="{{{{signIn}}}}" style="height:50px;border:0;border-radius:999px;background:#16161A;color:#FBFAF7;font:600 15px Inter,sans-serif;cursor:pointer;margin-top:4px">Sign in</button>
      <button type="button" onClick="{{{{exit}}}}" style="height:44px;border:0;background:transparent;color:#45433D;font:500 14px Inter,sans-serif;cursor:pointer;text-decoration:underline">Back to the study</button>
    </form>
  </div>
</sc-if>

<sc-if value="{{{{showList}}}}" hint-placeholder-val="{{{{ true }}}}">
  <div style="position:absolute;inset:0;display:flex;flex-direction:column">
    <div style="flex:none;background:#16161A;color:#F3ECDF;padding:20px 20px 18px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px">
      <div style="display:flex;flex-direction:column;gap:4px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#E9C88E">alexlorton.com</span>
        <span style="font-family:Newsreader,Georgia,serif;font-size:28px;line-height:1.05">Study admin</span>
      </div>
      <span style="height:28px;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-radius:999px;background:{{{{statusBg}}}};color:{{{{statusFg}}}};font-size:12px;font-weight:600"><span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:{{{{statusFg}}}}"></span>{{{{status}}}}</span>
    </div>
    <div style="flex:1;overflow:auto;padding:16px 16px 24px;display:flex;flex-direction:column;gap:14px">
      <p style="margin:0;font-size:14px;line-height:1.5;color:#5A574F">Pick what to edit. Everything you change goes live when you publish.</p>
      <nav aria-label="Sections" style="background:#FFFFFF;border:1px solid #E6E2DA;border-radius:16px;overflow:hidden;display:flex;flex-direction:column">
        <sc-for list="{{{{nav}}}}" as="n" hint-placeholder-count="11">
          <button onClick="{{{{n.pick}}}}" style="min-height:62px;border:0;border-bottom:1px solid #EFECE6;background:#FFFFFF;display:flex;align-items:center;gap:12px;padding:10px 16px;cursor:pointer;text-align:left">
            <span style="flex:1;display:flex;flex-direction:column;gap:3px;min-width:0">
              <span style="font:600 16px Inter,sans-serif;color:#16161A">{{{{n.label}}}}</span>
              <span style="font:13px Inter,sans-serif;color:#7A756B">{{{{n.where}}}}</span>
            </span>
            <span aria-hidden="true" style="width:8px;height:8px;border-radius:50%;background:{{{{n.mdot}}}};flex:none"></span>
            {CHEV}
          </button>
        </sc-for>
      </nav>
      <div style="display:flex;gap:10px">
        <button onClick="{{{{exit}}}}" style="flex:1;height:46px;border:1px solid #D9D6CE;border-radius:12px;background:#FFFFFF;color:#16161A;font:600 14px Inter,sans-serif;cursor:pointer">View the study</button>
        <button onClick="{{{{signOut}}}}" style="flex:1;height:46px;border:0;border-radius:12px;background:transparent;color:#5A574F;font:500 14px Inter,sans-serif;cursor:pointer">Sign out</button>
      </div>
    </div>
    <sc-if value="{{{{dirty}}}}" hint-placeholder-val="{{{{ false }}}}">
      <div style="flex:none;padding:12px 16px 18px;background:#FBFAF7;border-top:1px solid #E2DED4;display:flex;gap:10px">
        <button onClick="{{{{discard}}}}" style="height:48px;padding:0 18px;border:1px solid #D9D6CE;border-radius:999px;background:#FFFFFF;color:#45433D;font:600 14px Inter,sans-serif;cursor:pointer">Discard</button>
        <button onClick="{{{{save}}}}" style="flex:1;height:48px;border:0;border-radius:999px;background:#16161A;color:#FBFAF7;font:600 15px Inter,sans-serif;cursor:pointer">Save and publish</button>
      </div>
    </sc-if>
  </div>
</sc-if>

<sc-if value="{{{{showEdit}}}}" hint-placeholder-val="{{{{ false }}}}">
  <div style="position:absolute;inset:0;display:flex;flex-direction:column">
    <div style="flex:none;background:#FBFAF7;border-bottom:1px solid #E2DED4;padding:10px 12px 12px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;align-items:center;gap:6px">
        <button onClick="{{{{back}}}}" aria-label="Back to sections" style="width:44px;height:44px;border:0;border-radius:12px;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center">{BACK}</button>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px">
          <span style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#7A756B">{{{{where}}}}</span>
          <span style="font-family:Newsreader,Georgia,serif;font-size:22px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{{{secLabel}}}}</span>
        </div>
      </div>
      <div role="group" aria-label="Edit or preview" style="display:flex;padding:3px;border-radius:12px;background:#ECE8E0">
        <button onClick="{{{{tabEdit}}}}" aria-pressed="{{{{editPressed}}}}" style="flex:1;height:40px;border:0;border-radius:10px;background:{{{{editBg}}}};color:#16161A;font:600 14px Inter,sans-serif;cursor:pointer">Edit</button>
        <button onClick="{{{{tabPreview}}}}" aria-pressed="{{{{previewPressed}}}}" style="flex:1;height:40px;border:0;border-radius:10px;background:{{{{previewBg}}}};color:#16161A;font:600 14px Inter,sans-serif;cursor:pointer">Preview</button>
      </div>
    </div>

    <div style="flex:1;overflow:auto">
      <sc-if value="{{{{showForm}}}}" hint-placeholder-val="{{{{ true }}}}">
        <div style="padding:16px 14px 24px;display:flex;flex-direction:column;gap:14px">
          <section style="{CARD}">
            <h2 style="margin:0;font-size:15px;font-weight:600">Text</h2>
            <label style="{LBL}">{{{{kickerLabel}}}}<input value="{{{{f.kicker}}}}" onChange="{{{{f.setKicker}}}}" style="{INP};width:100%"></label>
            <label style="{LBL}">Title<input value="{{{{f.title}}}}" onChange="{{{{f.setTitle}}}}" style="{INP};width:100%;font-family:Newsreader,Georgia,serif;font-size:18px"></label>
            <label style="{LBL}">Intro<textarea rows="6" onChange="{{{{f.setIntro}}}}" value="{{{{f.intro}}}}" style="{INP};width:100%;height:auto;padding:10px 12px;line-height:1.5"></textarea></label>
          </section>
          <sc-if value="{{{{showStats}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <h2 style="margin:0;font-size:15px;font-weight:600">Highlights</h2>
              <sc-for list="{{{{stats}}}}" as="st" hint-placeholder-count="2">
                <div style="display:flex;gap:8px;align-items:center">
                  <input aria-label="Highlight value" placeholder="Value" value="{{{{st.v}}}}" onChange="{{{{st.setV}}}}" style="{INP};width:92px;flex:none;font-family:Newsreader,Georgia,serif;font-size:17px">
                  <input aria-label="Highlight label" placeholder="Label" value="{{{{st.k}}}}" onChange="{{{{st.setK}}}}" style="{INP};flex:1">
                  <button aria-label="Remove highlight" onClick="{{{{st.del}}}}" style="{A.ICON_BTN}">{A.TRASH}</button>
                </div>
              </sc-for>
              <button onClick="{{{{addStat}}}}" style="{A.ADD_BTN}">+ Add highlight</button>
            </section>
          </sc-if>
          <sc-if value="{{{{showRows}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <h2 style="margin:0;font-size:15px;font-weight:600">{{{{rowsTitle}}}}</h2>
              <sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="3">
                {row_editor("r", "Name", "Detail")}
              </sc-for>
              <button onClick="{{{{addRow}}}}" style="{A.ADD_BTN}">+ Add item</button>
            </section>
          </sc-if>
          <sc-if value="{{{{showSections}}}}" hint-placeholder-val="{{{{ false }}}}">
            <sc-for list="{{{{sections}}}}" as="sec" hint-placeholder-count="2">
              <section style="{CARD}">
                <label style="{LBL}">List name<input value="{{{{sec.h}}}}" onChange="{{{{sec.setH}}}}" style="{INP};width:100%;font-weight:600"></label>
                <sc-for list="{{{{sec.rows}}}}" as="br" hint-placeholder-count="2">
                  {row_editor("br", "Title", "Author")}
                </sc-for>
                <button onClick="{{{{sec.add}}}}" style="{A.ADD_BTN}">+ Add book</button>
              </section>
            </sc-for>
          </sc-if>
          <sc-if value="{{{{showCta}}}}" hint-placeholder-val="{{{{ true }}}}">
            <section style="{CARD}">
              <h2 style="margin:0;font-size:15px;font-weight:600">Button</h2>
              <label style="{LBL}">Label<input value="{{{{f.cta}}}}" onChange="{{{{f.setCta}}}}" style="{INP};width:100%"></label>
              <label style="{LBL}">Link<input type="url" placeholder="https://" value="{{{{f.ctaUrl}}}}" onChange="{{{{f.setCtaUrl}}}}" style="{INP};width:100%"></label>
            </section>
          </sc-if>
        </div>
      </sc-if>

      <sc-if value="{{{{showPreview}}}}" hint-placeholder-val="{{{{ false }}}}">
        <div style="min-height:100%;box-sizing:border-box;background:#1B1C1F;padding:18px 14px 28px">
          <sc-if value="{{{{pv.isHome}}}}" hint-placeholder-val="{{{{ false }}}}">
            <div style="border-radius:20px;padding:22px;background:rgba(40,40,44,0.9);border:1px solid rgba(255,255,255,0.14);color:#F6F4EF;display:flex;flex-direction:column;gap:10px">
              <span style="font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#E9C88E">{{{{pv.kicker}}}}</span>
              <span style="font-family:Newsreader,Georgia,serif;font-size:32px;line-height:1.05">{{{{pv.title}}}}</span>
              <span style="font-size:15px;line-height:1.6;color:#D9D6CF">{{{{pv.intro}}}}</span>
            </div>
          </sc-if>
          <sc-if value="{{{{pv.isPanel}}}}" hint-placeholder-val="{{{{ true }}}}">
            <div style="border-radius:20px;background:#141210;border:1px solid rgba(255,236,206,0.12);color:#F3ECDF;padding:22px 20px 26px;display:flex;flex-direction:column;gap:16px">
              <span style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{{{pv.glow}}}}">{{{{pv.kicker}}}}</span>
              <span style="font-family:Newsreader,Georgia,serif;font-size:30px;line-height:1.05">{{{{pv.title}}}}</span>
              <span style="font-size:15px;line-height:1.6;color:#CFC6B6">{{{{pv.intro}}}}</span>
              <sc-if value="{{{{pv.hasStat}}}}" hint-placeholder-val="{{{{ true }}}}">
                <div style="display:flex;gap:10px">
                  <sc-for list="{{{{pv.stats}}}}" as="ps" hint-placeholder-count="2">
                    <div style="flex:1;border:1px solid rgba(255,236,206,0.14);border-radius:12px;padding:12px;background:rgba(255,255,255,0.04)">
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
              <div style="display:flex;flex-direction:column">
                <sc-for list="{{{{pv.rows}}}}" as="pr" hint-placeholder-count="4">
                  <div style="padding:11px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:12px"><span style="font-weight:600;font-size:13px">{{{{pr.a}}}}</span><span style="font-size:12px;color:#B9B0A0;text-align:right">{{{{pr.b}}}}</span></div>
                </sc-for>
              </div>
              <sc-if value="{{{{pv.hasCta}}}}" hint-placeholder-val="{{{{ true }}}}">
                <span style="align-self:flex-start;color:#17130F;background:#F3ECDF;border-radius:999px;padding:11px 20px;font-size:14px;font-weight:600">{{{{pv.cta}}}}</span>
              </sc-if>
            </div>
          </sc-if>
        </div>
      </sc-if>
    </div>

    <div style="flex:none;padding:12px 14px 18px;background:#FBFAF7;border-top:1px solid #E2DED4;display:flex;align-items:center;gap:10px">
      <span style="flex:1;min-width:0;font-size:13px;font-weight:600;color:{{{{statusFg}}}}">{{{{status}}}}</span>
      <button onClick="{{{{discard}}}}" style="height:46px;padding:0 16px;border:1px solid #D9D6CE;border-radius:999px;background:#FFFFFF;color:#45433D;font:600 14px Inter,sans-serif;cursor:pointer">Discard</button>
      <button onClick="{{{{save}}}}" style="height:46px;padding:0 18px;border:0;border-radius:999px;background:{{{{saveBg}}}};color:#FBFAF7;font:600 14px Inter,sans-serif;cursor:pointer">Publish</button>
    </div>
  </div>
</sc-if>
</div>"""


def logic():
    s = A.LOGIC
    s = s.replace("this.state = { authed: (p.screen || 'dashboard') !== 'login', saved: src, draft: JSON.parse(JSON.stringify(src)), sec: 'career', flash: '' };",
                  "this.state = { authed: (p.screen || 'list') !== 'login', saved: src, draft: JSON.parse(JSON.stringify(src)), sec: 'career', flash: '', view: (p.screen === 'editor' ? 'edit' : 'list'), tab: 'edit' };")
    s = s.replace("pick: () => this.setState({ sec: nid }) };", "mdot: changed ? '#C08A1E' : 'transparent', pick: () => this.setState({ sec: nid, view: 'edit', tab: 'edit' }) };")
    s = s.replace("      showLogin: !this.state.authed,\n      showDash: !!this.state.authed,",
                  """      showLogin: !this.state.authed,
      showDash: !!this.state.authed,
      showList: !!this.state.authed && this.state.view !== 'edit',
      showEdit: !!this.state.authed && this.state.view === 'edit',
      back: () => this.setState({ view: 'list' }),
      showForm: this.state.tab !== 'preview',
      showPreview: this.state.tab === 'preview',
      tabEdit: () => this.setState({ tab: 'edit' }),
      tabPreview: () => this.setState({ tab: 'preview' }),
      editPressed: this.state.tab !== 'preview' ? 'true' : 'false',
      previewPressed: this.state.tab === 'preview' ? 'true' : 'false',
      editBg: this.state.tab !== 'preview' ? '#FFFFFF' : 'transparent',
      previewBg: this.state.tab === 'preview' ? '#FFFFFF' : 'transparent',
      dirty,""")
    s = s.replace("signOut: () => this.setState({ authed: false }),", "signOut: () => this.setState({ authed: false, view: 'list' }),")
    assert "showList" in s and "mdot" in s and "view: (p.screen" in s
    return s


def build(content):
    script = "const DEFAULT = " + json.dumps(content, ensure_ascii=False) + ";\nconst NAV = " + json.dumps(A.NAV, ensure_ascii=False) + ";\n" + logic()
    props = {"content": {"editor": None}, "onSave": {"editor": None}, "onExit": {"editor": None},
             "screen": {"editor": "enum", "options": ["list", "editor", "login"], "default": "list"},
             "$preview": {"width": 390, "height": 844}}
    dps = json.dumps(props, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Study admin — phone</title>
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
