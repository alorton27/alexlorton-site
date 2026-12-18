"""Sharper v2 of the modern photo-real study (built on photoreal.py)."""
import random
import photoreal as base
from common import logic, page

R = random.Random(8)


def skyline_sharp():
    out = []
    out.append('<path d="M178 330 L180 300 L200 300 L200 286 L226 286 L226 304 L244 304 L244 276 L262 276 L262 298 L290 298 L290 268 L300 268 L300 250 L306 250 L306 268 L318 268 L318 300 L348 300 L348 282 L372 282 L372 296 L400 296 L400 262 L414 262 L414 240 L420 228 L426 240 L426 262 L440 262 L440 292 L470 292 L470 278 L494 278 L494 300 L522 300 L522 330 Z" fill="#3A3F66" opacity="0.85"/>')
    mids = [(178, 318, 36), (214, 300, 26), (240, 326, 30), (270, 292, 22), (292, 312, 40), (332, 284, 28),
            (360, 306, 36), (396, 270, 24), (420, 296, 30), (450, 314, 26), (476, 290, 30), (506, 316, 16)]
    for x, top, w in mids:
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{442-top}" fill="#191D36"/>')
        out.append(f'<rect x="{x}" y="{top}" width="1" height="{442-top}" fill="#2C3256"/><rect x="{x}" y="{top}" width="{w}" height="1" fill="#2C3256"/>')
        for wy in range(top + 6, 440, 6):
            for wx in range(x + 3, x + w - 3, 4):
                if R.random() < 0.32:
                    col = R.choice(["#FFD48A", "#FFC46B", "#FFE2A8", "#C9DAFF"])
                    out.append(f'<rect x="{wx}" y="{wy}" width="2" height="2.6" fill="{col}" opacity="{0.6+R.random()*0.4:.2f}"/>')
    out.append('<path d="M402 442 L402 236 L408 236 L408 214 L414 214 L414 196 L418 196 L420 150 L422 196 L426 196 L426 214 L432 214 L432 236 L438 236 L438 442 Z" fill="#20254A"/>')
    out.append('<path d="M420 150 L422 196 L426 196 L426 214 L432 214 L432 236 L438 236 L438 442 L431 442 L431 238" fill="#2B3160"/>')
    for wy in range(242, 438, 5):
        for wx in (406, 411, 416, 421, 426, 431):
            if R.random() < 0.35:
                out.append(f'<rect x="{wx}" y="{wy}" width="1.8" height="2.4" fill="#FFE2A8" opacity="0.9"/>')
    out.append('<circle cx="420" cy="150" r="2" fill="#FF5A4F"/><circle cx="420" cy="150" r="5" fill="#FF5A4F" opacity="0.3"/>')
    out.append('<path d="M178 442 L178 352 L236 352 L236 340 L262 340 L262 442 Z" fill="#0D1022"/>')
    out.append('<path d="M458 442 L458 344 L494 344 L494 330 L522 330 L522 442 Z" fill="#0D1022"/>')
    for (x0, x1, y0) in [(182, 258, 356), (462, 518, 348)]:
        for wy in range(y0, 438, 8):
            for wx in range(x0, x1, 6):
                if R.random() < 0.4:
                    out.append(f'<rect x="{wx}" y="{wy}" width="3" height="4" fill="#FFCC7A" opacity="{0.55+R.random()*0.45:.2f}"/>')
    # streetlight glow along the horizon, small and crisp
    out.append('<rect x="178" y="436" width="344" height="6" fill="#F2B36A" opacity="0.35"/>')
    return "\n".join(out)


def floor_planks():
    out = []
    rows = [(680, 704), (704, 734), (734, 770), (770, 814), (814, 866), (866, 900)]
    tones = ["#A3825C", "#9A7953", "#AA8A63", "#937250", "#A07E58", "#8E6E4C"]
    for i, (y0, y1) in enumerate(rows):
        x = -R.randint(0, 200)
        while x < 1440:
            w = R.randint(260, 460)
            out.append(f'<rect x="{x}" y="{y0}" width="{w}" height="{y1-y0}" fill="{R.choice(tones)}"/>')
            out.append(f'<rect x="{x}" y="{y0}" width="1.4" height="{y1-y0}" fill="#4E3820"/><rect x="{x+1.4}" y="{y0}" width="1" height="{y1-y0}" fill="#C7A982" opacity="0.6"/>')
            x += w
        out.append(f'<rect x="0" y="{y1-1.4}" width="1440" height="1.4" fill="#4E3820"/><rect x="0" y="{y1}" width="1440" height="1" fill="#C7A982" opacity="0.45"/>')
    return "".join(out)


def drawers_v3():
    out = []
    for i in range(4):
        y = 566 + i * 74
        out.append(f'<rect x="1168" y="{y}" width="154" height="68" rx="2" fill="url(#pr-drawer)"/>')
        out.append(f'<rect x="1168" y="{y}" width="154" height="68" rx="2" fill="#000" filter="url(#pr-brushed)"/>')
        out.append(f'<rect x="1168" y="{y}" width="154" height="1.2" fill="#F1F3F5"/><rect x="1168" y="{y}" width="1.2" height="68" fill="#DDE1E5"/>')
        out.append(f'<rect x="1168" y="{y+66.8}" width="154" height="1.2" fill="#3E444B"/><rect x="1320.8" y="{y}" width="1.2" height="68" fill="#5A6169"/>')
        out.append(f'<rect x="1172" y="{y+4}" width="146" height="60" rx="1.5" fill="none" stroke="#7E858D" stroke-width="0.8" opacity="0.7"/>')
        # recessed pull
        out.append(f'<rect x="1213" y="{y+38}" width="64" height="13" rx="6.5" fill="#3C4148"/><rect x="1215" y="{y+40}" width="60" height="6" rx="3" fill="#22262B"/>')
        out.append(f'<rect x="1213" y="{y+38}" width="64" height="1" rx="0.5" fill="#E4E7EA"/><rect x="1216" y="{y+48}" width="58" height="1.4" fill="#C9CED3" opacity="0.8"/>')
        if i == 3:
            out.append(f'<circle cx="1302" cy="{y+18}" r="7.5" fill="url(#pr-chrome)"/><circle cx="1302" cy="{y+18}" r="7.5" fill="none" stroke="#4A5058" stroke-width="0.8"/><circle cx="1302" cy="{y+16.6}" r="1.9" fill="#111"/><rect x="1301.2" y="{y+17}" width="1.6" height="4.2" fill="#111"/>')
        if i == 0:
            out.append(f'<rect x="1213" y="{y+12}" width="64" height="17" rx="1.5" fill="url(#pr-chrome)"/><rect x="1216" y="{y+14.5}" width="58" height="12" fill="#FAF8F2"/>')
            out.append(f'<text x="1245" y="{y+23.6}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="8.6" letter-spacing="1.2" fill="#1F2226">PROJECTS</text>')
            out.append(f'<rect x="1216" y="{y+14.5}" width="58" height="12" fill="url(#pr-glass)"/>')
    return "".join(out)


LAPTOP_REP = [('<text x="602" y="368" font-family="Inter" font-weight="700" font-size="7.4" letter-spacing="1.3" fill="#8A5A00">PROFESSIONAL BACKGROUND</text>\n  <text x="602" y="386" font-family="Newsreader" font-size="17" fill="#16161A">Fifteen years building</text>\n  <text x="602" y="404" font-family="Newsreader" font-size="17" fill="#16161A">one company.</text>', '')]


def build_scene():
    s = base.SCENE
    rep = [
        # pennant: larger, text sized to fit
        ('<path d="M624 128 L850 166 L624 216 Z" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>',
         '<path d="M626 120 L872 166 L626 222 Z" fill="#000" opacity="0.45" filter="url(#pr-b8)"/>'),
        ('<path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="url(#pr-pennant)"/>\n  <path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.8"/>\n  <path d="M700 132 Q740 158 700 192 L760 172 Q780 160 760 150 Z" fill="#000" opacity="0.18"/>',
         '<path d="M620 110 Q744 146 866 160 Q742 176 620 214 Z" fill="url(#pr-pennant)"/>\n  <path d="M620 110 Q744 146 866 160 Q742 176 620 214 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.55"/>\n  <path d="M620 110 Q744 146 866 160" stroke="#E0484A" stroke-width="1.2" fill="none" opacity="0.7"/><path d="M620 214 Q742 176 866 160" stroke="#4A0306" stroke-width="1.2" fill="none" opacity="0.8"/>\n  <path d="M770 146 Q800 160 770 178 L830 166 Q846 160 830 154 Z" fill="#000" opacity="0.14"/>'),
        ('<rect x="608" y="112" width="16" height="102" rx="2" fill="#B8B4AC"/>', '<rect x="608" y="104" width="16" height="116" rx="2" fill="#C2BEB6"/><rect x="608" y="104" width="1.2" height="116" fill="#F2F0EC"/>'),
        ('<rect x="608" y="112" width="16" height="102" fill="url(#pr-book)" opacity="0.6"/>', '<rect x="608" y="104" width="16" height="116" fill="url(#pr-book)" opacity="0.6"/>'),
        ('<text x="640" y="170" fill="#F7F2E8" font-family="Inter" font-weight="800" font-size="22" letter-spacing="3" transform="rotate(3 640 166)" opacity="0.95">OHIO STATE</text>',
         '<text x="636" y="169" fill="#F7F2E8" font-family="Inter" font-weight="800" font-size="18" letter-spacing="1.6" transform="rotate(3.5 636 163)">OHIO STATE</text>'),
        ('<circle cx="616" cy="120" r="5" fill="url(#pr-silver)"/>', '<circle cx="616" cy="112" r="5" fill="url(#pr-silver)"/>'),
        ('<g class="obj {{h.life}}" transform="translate(0 -86) rotate(-4 650 350)">', '<g class="obj {{h.life}}" transform="translate(26 -84) rotate(-4 650 350)">'),
        # floor
        ('<rect y="680" width="1440" height="220" fill="url(#pr-floor)"/>\n<rect y="680" width="1440" height="220" fill="#000" filter="url(#pr-wood)"/>',
         '<rect y="680" width="1440" height="220" fill="url(#pr-floor)"/>\n__PLANKS__\n<rect y="680" width="1440" height="220" fill="#000" filter="url(#pr-wood)" opacity="0.7"/>\n<rect y="680" width="1440" height="220" fill="url(#pr-floorshade)"/>'),
        ('<path d="M0 704H1440M0 734H1440M0 770H1440M0 814H1440M0 866H1440" stroke="#5A4128" stroke-width="1.6" opacity="0.7"/>', ''),
        ('<path d="M210 680V704M640 680V704M1100 680V704M90 704V734M520 704V734M930 704V734M1320 704V734M300 734V770M760 734V770M1180 734V770M140 770V814M600 770V814M1010 770V814M420 814V866M880 814V866M1290 814V866M240 866V900M700 866V900M1130 866V900" stroke="#5A4128" stroke-width="1.6" opacity="0.7"/>', ''),
        # rug edge crisp
        ('<path d="M300 756 L1140 756 L1146 763 L294 763 Z" fill="#000" opacity="0.15"/>', '<path d="M300 756 L1140 756" stroke="#F2EFE8" stroke-width="1.2"/><path d="M300 756 L170 900 M1140 756 L1270 900" stroke="#9E9A90" stroke-width="1.2"/>'),
        # window crisp edges
        ('<rect x="178" y="118" width="344" height="324" fill="none" stroke="#0A0B0C" stroke-width="2"/>',
         '<rect x="178" y="118" width="344" height="324" fill="none" stroke="#0A0B0C" stroke-width="2"/><rect x="160" y="100" width="380" height="1.2" fill="#4A4E55"/><rect x="160" y="100" width="1.2" height="358" fill="#3E4248"/><rect x="168" y="451" width="364" height="1" fill="#3A3D42"/>'),
        ('<rect x="150" y="452" width="400" height="12" rx="1" fill="url(#pr-white)"/>', '<rect x="150" y="452" width="400" height="12" rx="1" fill="url(#pr-white)"/><rect x="150" y="452" width="400" height="1.2" fill="#FFFFFF"/><rect x="150" y="463" width="400" height="1" fill="#A7A7A2"/>'),
        # desk crisp edges
        ('<rect x="400" y="530" width="640" height="12" fill="#E4E4E0"/><rect x="400" y="530" width="640" height="1.5" fill="#FFFFFF"/>',
         '<rect x="400" y="530" width="640" height="12" fill="#E4E4E0"/><rect x="400" y="530" width="640" height="1.5" fill="#FFFFFF"/><rect x="400" y="541" width="640" height="1" fill="#B9B9B4"/><path d="M410 518 L1030 518" stroke="#FFFFFF" stroke-width="1.2"/>'),
        ('<rect x="414" y="542" width="14" height="250" fill="url(#pr-white-h)"/><rect x="1012" y="542" width="14" height="250" fill="url(#pr-white-h)"/>',
         '<rect x="414" y="542" width="14" height="250" fill="url(#pr-white-h)"/><rect x="1012" y="542" width="14" height="250" fill="url(#pr-white-h)"/><rect x="414" y="542" width="1" height="250" fill="#FFFFFF"/><rect x="427" y="542" width="1" height="250" fill="#A5A5A0"/><rect x="1012" y="542" width="1" height="250" fill="#FFFFFF"/><rect x="1025" y="542" width="1" height="250" fill="#A5A5A0"/><rect x="410" y="790" width="22" height="3" fill="#111" opacity="0.5"/><rect x="1008" y="790" width="22" height="3" fill="#111" opacity="0.5"/>'),
        # laptop crisp
        ('<rect x="578" y="326" width="284" height="192" rx="11" fill="none" stroke="#5B5F66" stroke-width="1.5"/>',
         '<rect x="578" y="326" width="284" height="192" rx="11" fill="none" stroke="#6B7078" stroke-width="1.2"/><circle cx="720" cy="331" r="1.6" fill="#3A3D42"/><rect x="588" y="336" width="264" height="172" rx="3" fill="none" stroke="#0E0F11" stroke-width="1"/>'),
        ('<rect x="548" y="529" width="344" height="3" rx="1.5" fill="#4A4E55"/>', '<rect x="548" y="529" width="344" height="3" rx="1.5" fill="#4A4E55"/><path d="M560 518 L880 518" stroke="#F4F5F7" stroke-width="1"/><rect x="548" y="532" width="344" height="3" fill="#000" opacity="0.25"/>'),
        # shelf boards crisp
        ('<g fill="#FFFFFF" opacity="0.8"><rect x="1072" y="200" width="306" height="1.5"/><rect x="1072" y="310" width="306" height="1.5"/><rect x="1072" y="420" width="306" height="1.5"/></g>',
         '<g fill="#FFFFFF"><rect x="1072" y="200" width="306" height="1.2"/><rect x="1072" y="310" width="306" height="1.2"/><rect x="1072" y="420" width="306" height="1.2"/></g><g fill="#A9A9A4"><rect x="1072" y="211" width="306" height="1"/><rect x="1072" y="321" width="306" height="1"/><rect x="1072" y="431" width="306" height="1"/></g><rect x="1060" y="88" width="330" height="1.2" fill="#FFFFFF"/><rect x="1060" y="88" width="1.2" height="432" fill="#FFFFFF"/><rect x="1388.8" y="88" width="1.2" height="432" fill="#A9A9A4"/><rect x="1060" y="519" width="330" height="1.2" fill="#A9A9A4"/>'),
        # cabinet edges
        ('<rect x="1154" y="552" width="182" height="10" rx="2" fill="url(#pr-drawer)"/><rect x="1154" y="552" width="182" height="1.5" fill="#E9ECEF"/>',
         '<rect x="1154" y="552" width="182" height="10" rx="2" fill="url(#pr-drawer)"/><rect x="1154" y="552" width="182" height="1.2" fill="#F4F6F8"/><rect x="1154" y="561" width="182" height="1" fill="#565D65"/><rect x="1160" y="562" width="1" height="306" fill="#D5DADF"/><rect x="1329" y="562" width="1" height="306" fill="#4E555D"/>'),
        # frames crisp
        ('<rect x="1088" y="112" width="92" height="88" fill="#16171A"/>', '<rect x="1088" y="112" width="92" height="88" fill="#16171A"/><rect x="1088" y="112" width="92" height="1" fill="#55585E"/>'),
        ('<rect x="1198" y="118" width="72" height="82" fill="#1A1B1E"/>', '<rect x="1198" y="118" width="72" height="82" fill="#1A1B1E"/><rect x="1198" y="118" width="72" height="1" fill="#55585E"/>'),
        ('<rect x="878" y="124" width="124" height="88" fill="#121315"/>', '<rect x="878" y="124" width="124" height="88" fill="#121315"/><rect x="878" y="124" width="124" height="1" fill="#55585E"/><rect x="878" y="124" width="1" height="88" fill="#45484E"/>'),
        # softer, cleaner finish: no film grain, lighter vignette, less light wash
        ('<rect width="1440" height="900" filter="url(#pr-grain)" style="mix-blend-mode:overlay"/>', ''),
        ('<stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.62"/>', '<stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/>'),
        ('<stop offset="0" stop-color="#FFCB8A" stop-opacity="0.42"/>', '<stop offset="0" stop-color="#FFCB8A" stop-opacity="0.30"/>'),
        # finer mesh
        ('<pattern id="pr-mesh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#26282C"/><rect width="6" height="1.4" fill="#3A3D42"/><rect width="1.4" height="6" fill="#3A3D42"/></pattern>',
         '<pattern id="pr-mesh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#232529"/><rect width="4" height="0.9" fill="#3E4147"/><rect width="0.9" height="4" fill="#3E4147"/></pattern>\n  <linearGradient id="pr-floorshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></linearGradient>\n  <linearGradient id="pr-chairrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A5E66"/><stop offset="0.5" stop-color="#1A1B1E"/><stop offset="1" stop-color="#3A3D42"/></linearGradient>'),
        ('<path d="M650 560 Q720 540 790 560 Q808 640 796 740 Q720 768 644 740 Q632 640 650 560 Z" fill="none" stroke="#141517" stroke-width="9"/>',
         '<path d="M650 560 Q720 540 790 560 Q808 640 796 740 Q720 768 644 740 Q632 640 650 560 Z" fill="none" stroke="url(#pr-chairrim)" stroke-width="9"/><path d="M652 556 Q720 537 788 556" stroke="#8A8E95" stroke-width="1.2" fill="none"/>'),
        # lamp highlights
        ('<circle cx="536" cy="404" r="4.5" fill="#2A2C30"/>', '<circle cx="536" cy="404" r="4.5" fill="#2A2C30"/><path d="M500 512 L477 442 M477 438 L535 404" stroke="#6E737A" stroke-width="1" fill="none"/>'),
    ]
    rep = rep + LAPTOP_REP
    for a, b in rep:
        assert a in s, a[:80]
        s = s.replace(a, b)
    return s


PENNANT = """<!-- pennant: photo (HTML img) -->
"""

FRAME = """<!-- framed game photo -->
<g>
  <rect x="1274" y="342" width="102" height="82" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <rect x="1268" y="336" width="102" height="82" fill="#16171A"/><rect x="1268" y="336" width="102" height="1" fill="#55585E"/><rect x="1268" y="336" width="1" height="82" fill="#45484E"/>
  <rect x="1273" y="341" width="92" height="72" fill="#F7F6F2"/>
  <path d="M1278 418 L1284 404 L1290 418 Z" fill="#000" opacity="0.35"/>
</g>
"""


TRAY = """<!-- inbox tray: contact -->
<g class="obj {{h.contact}}">
  <ellipse cx="958" cy="531" rx="58" ry="5" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <path d="M914 498 L1002 498 L1000 530 L916 530 Z" fill="#111214"/>
  <rect x="920" y="486" width="76" height="32" fill="#F7F5EF" transform="rotate(-2.5 958 502)"/>
  <rect x="922" y="489" width="72" height="30" fill="#ECE8DF" transform="rotate(1.5 958 504)"/>
  <path d="M924 496 H990 M924 502 H982" stroke="#CFCAC0" stroke-width="1" transform="rotate(1.5 958 504)"/>
  <g transform="rotate(4 958 500)">
    <rect x="928" y="490" width="62" height="30" rx="1.5" fill="#F1E9D8"/>
    <path d="M928 490 L959 507 L990 490" stroke="#BDB39E" stroke-width="1.3" fill="none"/>
    <rect x="928" y="490" width="62" height="1" fill="#FFFFFF" opacity="0.8"/>
    <circle cx="959" cy="507" r="4.6" fill="url(#pr-seal)"/>
  </g>
  <path d="M906 508 L1010 508 L1005 532 L911 532 Z" fill="url(#pr-matte)"/>
  <path d="M906 508 L1010 508" stroke="#7A7F86" stroke-width="1.2"/>
  <path d="M911 531.5 L1005 531.5" stroke="#000" stroke-width="1"/>
  <rect x="944" y="515" width="28" height="6" rx="3" fill="#060607"/><rect x="944" y="520.4" width="28" height="0.8" fill="#5A5E66"/>
  <path d="M1010 508 L1012 500 L1008 498 L1005 532" fill="#232428"/>
</g>

"""


def cvrows_v3():
    out = []
    y = 402
    for a, b in base.CV:
        out.append(f'<path d="M602 {y-11} H838" stroke="#E2DED4" stroke-width="0.9"/>')
        out.append(f'<text x="602" y="{y+2}" font-family="Inter" font-weight="700" font-size="10.4" fill="#16161A">{a}</text>')
        out.append(f'<text x="838" y="{y+2}" text-anchor="end" font-family="Inter" font-size="9.6" fill="#4F4C45">{b}</text>')
        y += 19
    out.append(f'<rect x="602" y="{y-6}" width="84" height="15" rx="7.5" fill="#16161A"/><text x="644" y="{y+4.4}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="8" fill="#F7F5F0">Download résumé</text>')
    return "".join(out)


def notebooks_v3():
    out = []
    x = 1086
    for c, h in (("#1C1D20", 80), ("#6E8A6A", 76), ("#B4532F", 78)):
        out.append(f'<rect x="{x}" y="{420-h}" width="12" height="{h}" rx="1.5" fill="{c}"/><rect x="{x}" y="{420-h}" width="12" height="{h}" rx="1.5" fill="url(#pr-book)"/>')
        out.append(f'<rect x="{x+8}" y="{420-h}" width="1.4" height="{h}" fill="#F2F0EA" opacity="0.75"/><rect x="{x}" y="{420-h}" width="12" height="1" fill="#FFF" opacity="0.25"/>')
        x += 13
    # face-out notebook, leaning back slightly
    out.append('<g transform="rotate(-5 1148 420)">')
    out.append('<rect x="1128" y="346" width="58" height="78" rx="3" fill="#000" opacity="0.35" filter="url(#pr-b3)"/>')
    out.append('<path d="M1124 340 H1178 Q1182 340 1182 344 V416 Q1182 420 1178 420 H1124 Z" fill="#2C415B"/>')
    out.append('<path d="M1124 340 H1178 Q1182 340 1182 344 V416 Q1182 420 1178 420 H1124 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.7"/>')
    out.append('<path d="M1124 340 H1178 Q1182 340 1182 344 V416 Q1182 420 1178 420 H1124 Z" fill="url(#pr-glass)"/>')
    out.append('<rect x="1124" y="340" width="2.2" height="80" fill="#1E2E42"/><path d="M1124 340 H1178" stroke="#5B7392" stroke-width="0.8"/>')
    out.append('<text x="1151" y="381" text-anchor="middle" font-family="Newsreader" font-weight="500" font-size="11.5" letter-spacing="0.4" fill="url(#pr-foil)">notes</text>')
    out.append('<rect x="1173" y="340" width="2.6" height="80" fill="#E9ECF0"/><rect x="1175.2" y="340" width="0.6" height="80" fill="#9AA3AE"/>')
    out.append('</g>')
    out.append('<path d="M1192 420 L1194 384 L1216 384 L1218 420 Z" fill="#E9E8E4"/><path d="M1192 420 L1194 384 L1216 384 L1218 420 Z" fill="url(#pr-book)" opacity="0.5"/>')
    out.append('<path d="M1200 384 L1196 356 M1206 384 L1209 350 M1212 384 L1218 360" stroke="#1C1D20" stroke-width="2.6" stroke-linecap="round"/><path d="M1209 350 L1209.5 346" stroke="#C79A3A" stroke-width="2.6"/>')
    return "".join(out)


def day_layer():
    rr = random.Random(31)
    out = ['<g opacity="{{dayOn}}" style="transition:opacity .9s">',
           '<rect x="178" y="118" width="344" height="324" fill="url(#pr-daysky)"/>',
           '<g fill="#FFFFFF" opacity="0.85" filter="url(#pr-b3)"><ellipse cx="250" cy="214" rx="40" ry="9"/><ellipse cx="282" cy="208" rx="26" ry="10"/><ellipse cx="430" cy="236" rx="46" ry="8"/><ellipse cx="462" cy="230" rx="24" ry="9"/></g>',
           '<path d="M178 330 L180 300 L200 300 L200 286 L226 286 L226 304 L244 304 L244 276 L262 276 L262 298 L290 298 L290 268 L300 268 L300 250 L306 250 L306 268 L318 268 L318 300 L348 300 L348 282 L372 282 L372 296 L400 296 L400 262 L414 262 L414 240 L420 228 L426 240 L426 262 L440 262 L440 292 L470 292 L470 278 L494 278 L494 300 L522 300 L522 330 Z" fill="#B7C4D2"/>']
    mids = [(178, 318, 36), (214, 300, 26), (240, 326, 30), (270, 292, 22), (292, 312, 40), (332, 284, 28),
            (360, 306, 36), (396, 270, 24), (420, 296, 30), (450, 314, 26), (476, 290, 30), (506, 316, 16)]
    tones = ["#8C9CAF", "#97A6B8", "#7F90A4", "#A2AFBF", "#8796AA"]
    for x, top, w in mids:
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{442-top}" fill="{rr.choice(tones)}"/>')
        out.append(f'<rect x="{x}" y="{top}" width="1" height="{442-top}" fill="#C9D4DF"/><rect x="{x+w-4}" y="{top}" width="4" height="{442-top}" fill="#000" opacity="0.08"/>')
        for wy in range(top + 6, 440, 6):
            out.append(f'<rect x="{x+3}" y="{wy}" width="{w-6}" height="1" fill="#6F8095" opacity="0.35"/>')
    out.append('<path d="M402 442 L402 236 L408 236 L408 214 L414 214 L414 196 L418 196 L420 150 L422 196 L426 196 L426 214 L432 214 L432 236 L438 236 L438 442 Z" fill="#8193A8"/>')
    out.append('<path d="M420 150 L422 196 L426 196 L426 214 L432 214 L432 236 L438 236 L438 442 L431 442 L431 238" fill="#6E7F94"/>')
    out.append('<path d="M178 442 L178 352 L236 352 L236 340 L262 340 L262 442 Z" fill="#66768A"/>')
    out.append('<path d="M458 442 L458 344 L494 344 L494 330 L522 330 L522 442 Z" fill="#66768A"/>')
    for (x0, x1, y0) in [(182, 258, 356), (462, 518, 348)]:
        for wy in range(y0, 438, 8):
            out.append(f'<rect x="{x0}" y="{wy}" width="{x1-x0}" height="1.2" fill="#A9B7C6" opacity="0.5"/>')
    out.append('<rect x="178" y="380" width="344" height="62" fill="url(#pr-dayhaze)"/>')
    out.append('</g>')
    return "".join(out)


def scene():
    s = build_scene()
    import re
    s = re.sub(r"<!-- pennant: buckeyes -->.*?(?=<!-- kid drawing)", lambda m: PENNANT, s, count=1, flags=re.S)
    s = s.replace('<!-- shelf 1: diploma (career) -->\n<g class="obj {{h.career}}">', '<!-- shelf 1: diploma (education) -->\n<g class="obj {{h.education}}">')
    a = s.index('<g transform="rotate(-18 1320 400)">'); b = s.index('<!-- shelf 4: stacks and basket -->')
    s = s[:a] + FRAME + s[b:]
    a = s.index('<!-- envelope: contact -->'); b = s.index('<!-- modern task lamp -->')
    s = s[:a] + TRAY + s[b:]
    s = s.replace('<!-- mug: white ceramic -->\n<g>', '<!-- mug: white ceramic -->\n<g transform="translate(-446 0)">')
    s = s.replace('<linearGradient id="pr-floorshade"', '<linearGradient id="pr-foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9CF8A"/><stop offset="0.5" stop-color="#B8913E"/><stop offset="1" stop-color="#D8B867"/></linearGradient>\n  <linearGradient id="pr-daysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA6DE"/><stop offset="0.6" stop-color="#A9CBEC"/><stop offset="1" stop-color="#E4ECF0"/></linearGradient>\n  <linearGradient id="pr-dayhaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.35"/></linearGradient>\n  <linearGradient id="pr-floorshade"')
    s = s.replace('<linearGradient id="pr-floorshade"', '<linearGradient id="pr-felt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D2D1CE"/><stop offset="1" stop-color="#B9B8B4"/></linearGradient>\n  <linearGradient id="pr-floorshade"')
    return (s.replace("__SKY__", skyline_sharp() + day_layer()).replace("__BOOKS2__", base.books_row(1096, 1360, 310, 62, 86))
            .replace("__NOTEBOOKS__", notebooks_v3()).replace("__CVROWS__", "").replace("__BATTENS__", battens_sharp())
            .replace("__DRAWERS__", drawers_v3()).replace("__PLANKS__", floor_planks()))


def battens_sharp():
    out = []
    for x in range(30, 1440, 96):
        out.append(f'<rect x="{x}" y="450" width="16" height="190" fill="url(#pr-batten)"/><rect x="{x}" y="450" width="1" height="190" fill="#E4E6E8"/><rect x="{x+15}" y="450" width="1" height="190" fill="#7E8388"/><rect x="{x+16}" y="450" width="5" height="190" fill="#000" opacity="0.1"/>')
    out.append('<rect y="436" width="1440" height="1.2" fill="#F6F7F8"/><rect y="449" width="1440" height="1" fill="#7E8388"/><rect y="640" width="1440" height="1" fill="#F6F7F8"/>')
    return "".join(out)


def base_rows():
    from common import P
    return P["career"]["rows"]


SLOT = '<div data-picture-slot style="position:absolute;left:1203px;top:123px;width:62px;height:72px;background:#D9D6CE;color:#6B675F;font:500 9px Inter,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center">Headshot</div>'
PHOTOS = """<img class="obj {{h.buckeyes}}" src="/_blob/ef7496feffec97936ac50f20731e5d47" alt="Ohio State pennant" style="position:absolute;left:600px;top:90px;width:240px;height:98px;display:block;pointer-events:none;filter:brightness({{penBright}}) drop-shadow(5px 9px 7px rgba(0,0,0,.5));transition:filter .5s">
<img src="/_blob/57c5481da509ab6c3405f81e0619e685" alt="Alex Lorton" style="position:absolute;left:1203px;top:123px;width:62px;height:72px;object-fit:cover;object-position:50% 30%;display:block">
<img src="/_blob/f3582d6a340b6402d8ca1314e61a14b8" alt="Ohio State touchdown against Michigan" style="position:absolute;left:1278px;top:346px;width:82px;height:62px;object-fit:cover;display:block">
<div style="position:absolute;left:1278px;top:346px;width:82px;height:62px;background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,0) 45%),radial-gradient(circle at 30% 20%,rgba(255,200,140,.08),rgba(0,0,0,.16));pointer-events:none"></div>
<div style="position:absolute;left:1278px;top:346px;width:82px;height:62px;background:#03050C;opacity:{{lampOff}};transition:opacity .5s;pointer-events:none;mix-blend-mode:multiply"></div>
<a class="hot" href="https://www.youtube.com/watch?v=J9yLHd52u2g" target="_blank" rel="noopener" aria-label="Watch the Ohio State play on YouTube (opens in a new tab)" style="left:1262px;top:330px;width:116px;height:96px;display:block"><span class="dot" style="left:108px;top:12px"></span><span class="tag" style="left:58px;top:6px">Watch on YouTube</span></a>"""


EXTRA = """(self, b) => {
      const nycDay = () => {
        try {
          const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', month: 'numeric', hour12: false }).formatToParts(new Date());
          const get = (t) => parseInt((parts.find((p) => p.type === t) || {}).value, 10);
          const h = (get('hour') % 24) + get('minute') / 60, m = get('month') - 1;
          const rise = [7.2, 6.9, 7.0, 6.5, 5.8, 5.4, 5.5, 6.0, 6.6, 7.1, 6.6, 7.1][m];
          const set = [16.8, 17.4, 19.0, 19.6, 20.1, 20.5, 20.5, 20.0, 19.2, 18.4, 16.8, 16.5][m];
          return h >= rise && h < set;
        } catch (e) { return Math.random() < 0.5; }
      };
      if (self._sky === undefined) self._sky = nycDay() ? 'day' : 'night';
      const sky = self.state.sky || self._sky;
      const day = sky === 'day';
      return {
        penBright: self.state.lamp ? 0.9 : 0.42,
        home: b.content.home,
        laptopKicker: b.content.career.kicker,
        cvRows: (b.content.career.rows || []).slice(0, 5),
        adminOpen: !!self.state.admin,
        openAdmin: () => self.setState({ admin: true, open: null }),
        closeAdmin: () => self.setState({ admin: false }),
        saveContent: (c) => self.setState({ content: c }),
        p: { ...b.p, isAbout: self.state.open === 'about' },
        dayOn: day ? 1 : 0,
        setDay: () => self.setState({ sky: 'day' }),
        setNight: () => self.setState({ sky: 'night' }),
        dayPressed: day ? 'true' : 'false', nightPressed: day ? 'false' : 'true',
        dayBg: day ? '#F3ECDF' : 'transparent', dayFg: day ? '#17130F' : '#E6DECF',
        nightBg: day ? 'transparent' : '#F3ECDF', nightFg: day ? '#E6DECF' : '#17130F'
      };
    }"""


TOGGLE = """<sc-if value="{{p.isAbout}}" hint-placeholder-val="{{ false }}">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <span style="font-size:13px;color:#B9B0A0">View outside</span>
            <div role="group" aria-label="Time of day outside the window" style="display:inline-flex;padding:3px;border-radius:999px;border:1px solid rgba(255,236,206,0.22);background:rgba(255,255,255,0.04)">
              <button onClick="{{setDay}}" aria-pressed="{{dayPressed}}" style="height:44px;min-width:72px;padding:0 18px;border:0;border-radius:999px;font:600 13px Inter,sans-serif;cursor:pointer;background:{{dayBg}};color:{{dayFg}};transition:background .2s">Day</button>
              <button onClick="{{setNight}}" aria-pressed="{{nightPressed}}" style="height:44px;min-width:72px;padding:0 18px;border:0;border-radius:999px;font:600 13px Inter,sans-serif;cursor:pointer;background:{{nightBg}};color:{{nightFg}};transition:background .2s">Night</button>
            </div>
          </div>
        </sc-if>
        """


HOME = {"kicker": "alexlorton.com", "title": "Hi, I’m Alex.", "intro": "Operator, investor and marathoner in New York. Take a look around: every glowing point opens up."}


def povr():
    return {"lab": {"kicker": "Projects", "cta": "See all projects"}, "writing": {"kicker": "Blog", "cta": "Read the blog"},
            "career": {"rows": [r for r in base_rows() if r["a"] != "Wharton"]}}


def content():
    from common import P
    o = povr()
    c = {"home": HOME}
    for k in ["about", "career", "education", "running", "buckeyes", "life", "writing", "books", "lab", "contact"]:
        c[k] = {**P[k], **o.get(k, {})}
    return c


LAPTOP_HTML = """<div style="position:absolute;left:602px;top:364px;width:236px;pointer-events:none;font-family:Inter,sans-serif;color:#16161A">
  <div style="font-size:12px;line-height:14px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#8A5A00;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{laptopKicker}}</div>
  <div style="margin-top:12px;display:flex;flex-direction:column">
    <sc-for list="{{cvRows}}" as="cv" hint-placeholder-count="5">
      <div style="height:19px;box-sizing:border-box;border-top:0.9px solid #E2DED4;display:flex;align-items:center;justify-content:space-between;gap:6px">
        <span style="font-size:10.2px;font-weight:700;white-space:nowrap">{{cv.a}}</span>
        <span style="font-size:9px;color:#4F4C45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{cv.b}}</span>
      </div>
    </sc-for>
  </div>
  <span style="display:inline-block;margin-top:5px;background:#16161A;color:#F7F5F0;font-size:8px;font-weight:600;border-radius:8px;padding:3px 10px">Download résumé</span>
</div>
"""

LOCK_BTN = """<button class="hot" onClick="{{openAdmin}}" aria-label="Admin sign-in (locked drawer)" style="left:1280px;top:784px;width:44px;height:44px"><span class="tag" style="left:22px;top:4px">Admin</span></button>
"""

ADMIN_OVERLAY = """<sc-if value="{{adminOpen}}" hint-placeholder-val="{{ false }}">
  <div style="position:absolute;inset:0;z-index:5">
    <dc-import name="Admin" content="{{content}}" screen="login" on-save="{{saveContent}}" on-exit="{{closeAdmin}}" hint-size="1440px,900px"></dc-import>
  </div>
</sc-if>
"""


def _seed():
    import photoreal_v1
    base.R.seed(5); photoreal_v1.R.seed(11)


def build():
    _seed(); html = base.build()
    _seed(); old_scene = base.scene()
    _seed()
    assert old_scene in html
    html = html.replace(old_scene, scene())
    # logic with renamed Lab
    old_logic = logic(base.SPOTS, blurbs=base.BLURBS)
    assert old_logic in html
    spots = []
    for sp in base.SPOTS:
        if sp[0] == "life":
            sp = ("life", 604, 214, 140, 112, 628, 226)
        elif sp[0] == "buckeyes":
            sp = ("buckeyes", 596, 86, 250, 106, 826, 137)
        elif sp[0] == "writing":
            sp = ("writing", 1078, 324, 128, 100, 1128, 344)
        elif sp[0] == "contact":
            sp = ("contact", 902, 476, 112, 60, 1000, 502)
        elif sp[0] == "career" and sp[1] > 1000:
            sp = ("education", 1082, 104, 106, 98, 1178, 116)
        spots.append(sp)
    new_logic = logic(spots, extra=EXTRA, blurbs={**base.BLURBS, "lab": "The filing cabinet: projects I built for fun.", "contact": "The inbox tray. Get in touch.", "writing": "A notebook on the shelf: my blog."},
                      labels={"lab": "Projects", "writing": "Blog"}, poverride=povr())
    import json as _json
    new_logic = new_logic.replace("const P = {", "const P0 = {", 1)
    new_logic = new_logic.replace("    const S = ", "    const P = this.state.content || { ...P0, home: " + _json.dumps(HOME, ensure_ascii=False) + " };\n    const S = ", 1)
    assert "isOpen: !!this.state.open," in new_logic and "hasCta: !!c.cta };" in new_logic
    new_logic = new_logic.replace("isOpen: !!this.state.open,", "content: P, isOpen: !!this.state.open,", 1)
    new_logic = new_logic.replace("hasCta: !!c.cta };", "hasCta: !!c.cta, ctaUrl: c.ctaUrl || '#' };", 1)
    html = html.replace(old_logic, new_logic)
    html = html.replace(SLOT, LAPTOP_HTML + PHOTOS)
    for a_, b_ in [('>alexlorton.com</div>\n  <h1', '>{{home.kicker}}</div>\n  <h1'),
                   ('>Hi, I’m Alex.</h1>', '>{{home.title}}</h1>'),
                   ('>Operator, investor and marathoner in New York. Take a look around: every glowing point opens up.</p>', '>{{home.intro}}</p>'),
                   ('<a href="#" style="align-self:flex-start;text-decoration:none;color:#17130F;background:#F3ECDF;', '<a href="{{p.ctaUrl}}" style="align-self:flex-start;text-decoration:none;color:#17130F;background:#F3ECDF;')]:
        assert html.count(a_) == 1, a_
        html = html.replace(a_, b_)
    end = "\n</div>\n</x-dc>"
    assert html.count(end) == 1
    html = html.replace(end, "\n" + LOCK_BTN + ADMIN_OVERLAY + "</div>\n</x-dc>")
    card = "background:rgba(16,16,18,0.58);"
    assert html.count(card) == 1
    html = html.replace(card, "background:rgba(16,16,18,0.80);")
    cta = '<sc-if value="{{p.hasCta}}" hint-placeholder-val="{{ true }}">'
    assert html.count(cta) == 1
    html = html.replace(cta, TOGGLE + cta)
    html = html.replace("family=Caveat:wght@600", "family=Anton&amp;family=Caveat:wght@600")
    html = html.replace("<title>The Study — photo-real, modern</title>", "<title>The Study — photo-real, modern v2</title>")
    return html


if __name__ == "__main__":
    import sys
    open(sys.argv[1], "w").write(build())
