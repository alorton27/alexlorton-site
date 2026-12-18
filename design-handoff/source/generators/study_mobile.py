"""Mobile home page (390x844) for the modern photo-real study."""
import re
import photoreal_v3 as V
from admin import NAV
from photoreal_v1 import CSS as CSS1

SCALE = 0.4444  # 1440x900 scene -> 640x400 hero, swiped sideways

CSS = CSS1 + """
.hero{scrollbar-width:none}
.hero::-webkit-scrollbar{display:none}
.hot .tag{display:none}
.dot{width:30px !important;height:30px !important;margin:-15px 0 0 -15px !important;box-shadow:0 0 0 4px rgba(255,244,220,.35),0 0 26px rgba(255,214,150,.95) !important}
.dot::after{inset:-14px !important;border-width:3px !important}
.sheet2{animation:sheetup .35s cubic-bezier(.2,.8,.2,1)}
@keyframes sheetup{from{transform:translateY(60px)}}
@media (prefers-reduced-motion: reduce){.sheet2{animation:none}}
"""

BULB = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5V15h5v-1c0-.6.3-1.1.7-1.5A5.5 5.5 0 0 0 10 2.5z" fill="{{bulbFill}}" stroke="#F3ECDF" stroke-width="1.4"/><path d="M8 17.5h4" stroke="#F3ECDF" stroke-width="1.4" stroke-linecap="round"/></svg>'
CHEV = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="#B9B0A0" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
LOCK = '<svg width="14" height="16" viewBox="0 0 18 20" aria-hidden="true"><rect x="2" y="8" width="14" height="11" rx="2.5" fill="#B9B0A0"/><path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#B9B0A0" stroke-width="2" fill="none"/></svg>'


def sheet():
    return """<sc-if value="{{isOpen}}" hint-placeholder-val="{{ false }}">
  <div style="position:absolute;inset:0;z-index:4;background:rgba(6,5,4,0.5)">
    <button onClick="{{close}}" aria-label="Close" style="position:absolute;inset:0;border:0;background:transparent;cursor:pointer"></button>
    <div class="sheet2" role="dialog" aria-label="{{p.kicker}}" style="position:absolute;left:0;right:0;bottom:0;max-height:88%;overflow:auto;box-sizing:border-box;border-radius:24px 24px 0 0;background:#16130F;border-top:1px solid rgba(255,236,206,0.16);color:#F3ECDF;display:flex;flex-direction:column">
      <div style="position:sticky;top:0;background:#16130F;padding:10px 20px 12px;display:flex;flex-direction:column;gap:10px;border-bottom:1px solid rgba(255,236,206,0.1)">
        <span aria-hidden="true" style="align-self:center;width:40px;height:4px;border-radius:2px;background:rgba(243,236,223,0.3)"></span>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
          <span style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{p.glow}}">{{p.kicker}}</span>
          <button onClick="{{close}}" aria-label="Close" style="width:44px;height:44px;border:1px solid rgba(255,236,206,0.22);border-radius:50%;background:rgba(255,255,255,0.04);cursor:pointer;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="#F3ECDF" stroke-width="1.8" stroke-linecap="round"/></svg></button>
        </div>
      </div>
      <div style="padding:18px 20px 34px;display:flex;flex-direction:column;gap:18px">
        <h2 style="margin:0;font-family:Newsreader,Georgia,serif;font-size:34px;line-height:1.05;font-weight:400">{{p.title}}</h2>
        <p style="margin:0;font-size:16px;line-height:1.6;color:#CFC6B6">{{p.intro}}</p>
        <sc-if value="{{p.hasStat}}" hint-placeholder-val="{{ true }}">
          <div style="display:flex;gap:10px">
            <sc-for list="{{p.stats}}" as="s" hint-placeholder-count="2">
              <div style="flex:1;border:1px solid rgba(255,236,206,0.14);border-radius:14px;padding:14px;background:rgba(255,255,255,0.04)">
                <div style="font-family:Newsreader,Georgia,serif;font-size:30px;line-height:1;color:{{p.glow}}">{{s.v}}</div>
                <div style="font-size:13px;color:#B9B0A0;margin-top:6px">{{s.k}}</div>
              </div>
            </sc-for>
          </div>
        </sc-if>
        <sc-if value="{{p.hasSections}}" hint-placeholder-val="{{ false }}">
          <div style="display:flex;flex-direction:column;gap:22px">
            <sc-for list="{{p.sections}}" as="sec" hint-placeholder-count="2">
              <div style="display:flex;flex-direction:column">
                <div style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{p.glow}};padding-bottom:8px">{{sec.h}}</div>
                <sc-for list="{{sec.rows}}" as="br" hint-placeholder-count="3">
                  <div style="padding:12px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:14px"><span style="font-family:Newsreader,Georgia,serif;font-size:18px;line-height:1.2">{{br.a}}</span><span style="font-size:14px;color:#B9B0A0;text-align:right">{{br.b}}</span></div>
                </sc-for>
              </div>
            </sc-for>
          </div>
        </sc-if>
        <sc-if value="{{p.isForm}}" hint-placeholder-val="{{ false }}">
          <form style="display:flex;flex-direction:column;gap:12px">
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">Name<input autocomplete="name" style="height:48px;border:1px solid rgba(255,236,206,0.22);border-radius:12px;padding:0 14px;font-size:16px;background:rgba(255,255,255,0.05);color:#F3ECDF"></label>
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">Email<input type="email" autocomplete="email" style="height:48px;border:1px solid rgba(255,236,206,0.22);border-radius:12px;padding:0 14px;font-size:16px;background:rgba(255,255,255,0.05);color:#F3ECDF"></label>
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">What’s on your mind?<textarea rows="5" style="border:1px solid rgba(255,236,206,0.22);border-radius:12px;padding:12px 14px;font-size:16px;font-family:inherit;background:rgba(255,255,255,0.05);color:#F3ECDF"></textarea></label>
            <button type="button" style="height:52px;border:0;border-radius:999px;background:#F3ECDF;color:#17130F;font-size:16px;font-weight:600;cursor:pointer">Send note</button>
          </form>
        </sc-if>
        <div style="display:flex;flex-direction:column">
          <sc-for list="{{p.rows}}" as="r" hint-placeholder-count="4">
            <div style="padding:14px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:14px"><span style="font-weight:600;font-size:15px">{{r.a}}</span><span style="font-size:14px;color:#B9B0A0;text-align:right">{{r.b}}</span></div>
          </sc-for>
        </div>
        <sc-if value="{{p.isAbout}}" hint-placeholder-val="{{ false }}">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <span style="font-size:13px;color:#B9B0A0">View outside</span>
            <div role="group" aria-label="Time of day outside the window" style="display:inline-flex;padding:3px;border-radius:999px;border:1px solid rgba(255,236,206,0.22)">
              <button onClick="{{setDay}}" aria-pressed="{{dayPressed}}" style="height:44px;min-width:76px;padding:0 18px;border:0;border-radius:999px;font:600 14px Inter,sans-serif;cursor:pointer;background:{{dayBg}};color:{{dayFg}}">Day</button>
              <button onClick="{{setNight}}" aria-pressed="{{nightPressed}}" style="height:44px;min-width:76px;padding:0 18px;border:0;border-radius:999px;font:600 14px Inter,sans-serif;cursor:pointer;background:{{nightBg}};color:{{nightFg}}">Night</button>
            </div>
          </div>
        </sc-if>
        <sc-if value="{{p.hasCta}}" hint-placeholder-val="{{ true }}">
          <a href="{{p.ctaUrl}}" style="align-self:stretch;text-align:center;text-decoration:none;color:#17130F;background:#F3ECDF;border-radius:999px;padding:15px 24px;font-size:16px;font-weight:600">{{p.cta}}</a>
        </sc-if>
      </div>
    </div>
  </div>
</sc-if>"""


def build():
    desk = V.build()
    svg = re.search(r'(<svg width="1440" height="900" viewBox="0 0 1440 900".*?</svg>)\n<div', desk, re.S).group(1)
    script = re.search(r'<script type="text/x-dc" data-dc-script data-props=\'[^\']*\'>\n(.*?)\n</script>', desk, re.S).group(1)
    photos = V.LAPTOP_HTML + V.PHOTOS.replace('<span class="tag" style="left:58px;top:6px">Watch on YouTube</span>', '')
    explore = [n for n in NAV if n[0] != "home"]
    import json
    old = "        saveContent: (c) => self.setState({ content: c }),"
    assert old in script
    script = script.replace(old, old + """
        explore: """ + json.dumps(explore, ensure_ascii=False) + """.map(([id, label, where]) => ({ label: (b.content[id] && b.content[id].kicker) || label, where, open: () => self.setState({ open: id }) })),
        bulbFill: self.state.lamp ? '#F2C46D' : 'transparent',
        lampToggle: () => self.setState({ lamp: !self.state.lamp }),
        lampAria: self.state.lamp ? 'Turn the lamp off' : 'Turn the lamp on',
        heroRef: (el) => { if (el && !self._heroSet) { self._heroSet = true; el.scrollLeft = 150; } },""")
    script = script.replace("'1440px,900px'", "'390px,844px'")
    body = f"""<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#111214;font-family:Inter,system-ui,sans-serif;color:#F6F4EF">
<div style="position:absolute;inset:0;overflow-y:auto;overflow-x:hidden">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px 12px 20px;background:#16171A">
    <span style="font-family:Newsreader,Georgia,serif;font-size:24px;line-height:1">Alex Lorton</span>
    <button onClick="{{{{lampToggle}}}}" aria-label="{{{{lampAria}}}}" style="width:44px;height:44px;border-radius:50%;border:1px solid rgba(243,236,223,0.22);background:rgba(255,255,255,0.04);cursor:pointer;display:flex;align-items:center;justify-content:center">{BULB}</button>
  </header>

  <div style="position:relative">
    <div class="hero" ref="{{{{heroRef}}}}" style="width:390px;height:400px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch">
      <div style="position:relative;width:640px;height:400px;overflow:hidden">
        <div style="position:absolute;left:0;top:0;width:1440px;height:900px;transform:scale({SCALE});transform-origin:0 0">
          {svg}
          {photos}
          <sc-for list="{{{{spots}}}}" as="s" hint-placeholder-count="11">
            <button class="hot" style="left:{{{{s.x}}}}px;top:{{{{s.y}}}}px;width:{{{{s.w}}}}px;height:{{{{s.h}}}}px" onClick="{{{{s.pick}}}}" aria-label="{{{{s.label}}}}"><span class="dot" style="left:{{{{s.dl}}}}px;top:{{{{s.dt}}}}px"></span></button>
          </sc-for>
          <button class="hot" onClick="{{{{openAdmin}}}}" aria-label="Admin sign-in (locked drawer)" style="left:1252px;top:754px;width:100px;height:100px"></button>
        </div>
      </div>
    </div>
    <div style="position:absolute;left:50%;bottom:12px;transform:translateX(-50%);pointer-events:none;background:rgba(16,16,18,0.78);border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:7px 14px;font-size:12px;font-weight:500;white-space:nowrap;color:#F6F4EF">Swipe to look around · tap what glows</div>
  </div>

  <section style="padding:24px 20px 8px;display:flex;flex-direction:column;gap:12px">
    <span style="font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#E9C88E">{{{{home.kicker}}}}</span>
    <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:40px;line-height:1.02">{{{{home.title}}}}</h1>
    <p style="margin:0;font-size:16px;line-height:1.6;color:#D9D6CF">{{{{home.intro}}}}</p>
    <button onClick="{{{{openContact}}}}" style="margin-top:6px;height:50px;border:0;border-radius:999px;background:#F6F4EF;color:#16161A;font:600 16px Inter,sans-serif;cursor:pointer">Say hello</button>
  </section>

  <section style="padding:20px 20px 12px;display:flex;flex-direction:column;gap:10px">
    <h2 style="margin:0;font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#B9B0A0">In the study</h2>
    <div style="border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden;background:#1A1B1E">
      <sc-for list="{{{{explore}}}}" as="e" hint-placeholder-count="10">
        <button onClick="{{{{e.open}}}}" style="width:100%;min-height:60px;border:0;border-bottom:1px solid rgba(255,255,255,0.07);background:transparent;display:flex;align-items:center;gap:12px;padding:10px 16px;cursor:pointer;text-align:left">
          <span style="flex:1;display:flex;flex-direction:column;gap:3px;min-width:0">
            <span style="font:600 16px Inter,sans-serif;color:#F6F4EF">{{{{e.label}}}}</span>
            <span style="font:13px Inter,sans-serif;color:#A8A397">{{{{e.where}}}}</span>
          </span>
          {CHEV}
        </button>
      </sc-for>
    </div>
  </section>

  <footer style="padding:18px 20px 30px;display:flex;align-items:center;justify-content:space-between;gap:12px">
    <span style="font-size:13px;color:#8F8A80">© Alex Lorton · New York</span>
    <button onClick="{{{{openAdmin}}}}" style="height:44px;display:inline-flex;align-items:center;gap:8px;padding:0 6px;border:0;background:transparent;color:#B9B0A0;font:500 13px Inter,sans-serif;cursor:pointer">{LOCK}Admin</button>
  </footer>
</div>
{sheet()}
<sc-if value="{{{{adminOpen}}}}" hint-placeholder-val="{{{{ false }}}}">
  <div style="position:absolute;inset:0;z-index:6">
    <dc-import name="AdminMobile" content="{{{{content}}}}" screen="login" on-save="{{{{saveContent}}}}" on-exit="{{{{closeAdmin}}}}" hint-size="390px,844px"></dc-import>
  </div>
</sc-if>
</div>"""
    fonts = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&amp;family=Inter:wght@400;500;600;700;800&amp;family=Anton&amp;family=Caveat:wght@600&amp;display=swap"
    from common import page
    html = page("The Study — phone", fonts, CSS, body, script, w=390, h=844)
    return html
