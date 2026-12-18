import random
from common import logic, page

R = random.Random(11)


def skyline():
    out = []
    # far layer
    far = "M180 330 L180 300 L200 300 L200 286 L226 286 L226 304 L244 304 L244 276 L262 276 L262 298 L290 298 L290 268 L300 268 L300 250 L306 250 L306 268 L318 268 L318 300 L348 300 L348 282 L372 282 L372 296 L400 296 L400 262 L414 262 L414 240 L420 228 L426 240 L426 262 L440 262 L440 292 L470 292 L470 278 L494 278 L494 300 L520 300 L520 330 Z"
    out.append(f'<path d="{far}" fill="#3B3F66" filter="url(#pr-b1)" opacity="0.9"/>')
    # mid buildings
    mids = [(180, 318, 34), (214, 300, 26), (240, 326, 30), (270, 292, 22), (292, 312, 40), (332, 284, 28),
            (360, 306, 36), (396, 270, 24), (420, 296, 30), (450, 314, 26), (476, 290, 30), (506, 316, 14)]
    for x, top, w in mids:
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{440-top}" fill="#1B1F38"/>')
        for wy in range(top + 6, 438, 7):
            for wx in range(x + 3, x + w - 3, 5):
                r = R.random()
                if r < 0.30:
                    col = R.choice(["#FFD48A", "#FFC46B", "#FFE2A8", "#BFD4FF"])
                    out.append(f'<rect x="{wx}" y="{wy}" width="2.4" height="3" fill="{col}" opacity="{0.55+R.random()*0.45:.2f}"/>')
    # spire tower (generic art deco)
    out.append('<path d="M402 440 L402 236 L408 236 L408 214 L414 214 L414 196 L418 196 L420 150 L422 196 L426 196 L426 214 L432 214 L432 236 L438 236 L438 440 Z" fill="#232848"/>')
    for wy in range(242, 436, 6):
        for wx in (406, 412, 418, 424, 430):
            if R.random() < 0.35:
                out.append(f'<rect x="{wx}" y="{wy}" width="2" height="2.6" fill="#FFE2A8" opacity="0.85"/>')
    out.append('<circle cx="420" cy="150" r="2.2" fill="#FF5A4F"/><circle cx="420" cy="150" r="7" fill="#FF5A4F" opacity="0.35" filter="url(#pr-b3)"/>')
    # near dark building left & right
    out.append('<path d="M180 440 L180 352 L236 352 L236 340 L262 340 L262 440 Z" fill="#0E1124"/>')
    out.append('<path d="M458 440 L458 344 L494 344 L494 330 L520 330 L520 440 Z" fill="#0E1124"/>')
    for (x0, x1, y0) in [(184, 258, 356), (462, 516, 348)]:
        for wy in range(y0, 436, 9):
            for wx in range(x0, x1, 7):
                if R.random() < 0.4:
                    out.append(f'<rect x="{wx}" y="{wy}" width="3.5" height="4.5" fill="#FFCC7A" opacity="{0.5+R.random()*0.5:.2f}"/>')
    # bokeh highlights
    for _ in range(14):
        x = R.uniform(190, 510); y = R.uniform(360, 432); r = R.uniform(3, 8)
        col = R.choice(["#FFC46B", "#FFD9A0", "#FF8F6B", "#BFD4FF"])
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{col}" opacity="{R.uniform(0.18,0.4):.2f}" filter="url(#pr-b3)"/>')
    return "\n".join(out)


def books():
    out = []
    shelves = [(1090, 1376, 128, 208, ["skipdiploma"]), (1268, 1376, 248, 326, []), (1090, 1376, 356, 440, ["skipplaque"]), (1194, 1376, 466, 532, [])]
    cols = ["#6B2A2A", "#233A5E", "#2F4A36", "#C9B98F", "#8A5A1E", "#4A2D4F", "#1F2B2E", "#7C3B22", "#B59C62", "#38475E", "#5C1E1E", "#E3D9C2"]
    # shelf 1: x 1200..1376 (diploma occupies 1090..1190)
    def row(x0, x1, base, hmin, hmax, lean_end=True):
        x = x0
        while x < x1 - 10:
            w = R.choice([10, 12, 14, 16, 18, 20])
            if x + w > x1:
                break
            hgt = R.randint(hmin, hmax)
            c = R.choice(cols)
            y = base - hgt
            out.append(f'<rect x="{x}" y="{y}" width="{w-1}" height="{hgt}" fill="{c}"/>')
            out.append(f'<rect x="{x}" y="{y}" width="{w-1}" height="{hgt}" fill="url(#pr-book)"/>')
            if R.random() < 0.7:
                band = R.choice(["#D9B872", "#C7A253", "#E8D7A8"])
                out.append(f'<rect x="{x+1}" y="{y+8}" width="{w-3}" height="1.6" fill="{band}" opacity="0.8"/>')
                out.append(f'<rect x="{x+1}" y="{base-10}" width="{w-3}" height="1.6" fill="{band}" opacity="0.7"/>')
            if R.random() < 0.4 and w >= 14:
                out.append(f'<rect x="{x+3}" y="{y+16}" width="{w-7}" height="{min(18,hgt-30)}" rx="1" fill="#000" opacity="0.18"/>')
            x += w
        return x
    row(1200, 1310, 208, 58, 74)
    # leaning book + bookend
    out.append('<g transform="rotate(14 1318 208)"><rect x="1318" y="140" width="14" height="68" fill="#233A5E"/><rect x="1318" y="140" width="14" height="68" fill="url(#pr-book)"/></g>')
    out.append('<path d="M1352 208 L1352 176 L1368 176 L1368 208 Z" fill="url(#pr-brass)"/>')
    row(1270, 1376, 326, 54, 70)
    row(1094, 1176, 440, 60, 78)
    row(1200, 1260, 532, 50, 62)
    return "\n".join(out)


SPOTS = [
    ("about", 110, 84, 480, 390, 350, 200),
    ("buckeyes", 604, 100, 256, 120, 822, 158),
    ("life", 586, 234, 140, 134, 650, 300),
    ("running", 868, 116, 150, 290, 1010, 240),
    ("career", 1050, 6, 350, 548, 1330, 300),
    ("writing", 610, 396, 222, 140, 790, 496),
    ("contact", 898, 462, 100, 72, 976, 494),
    ("lab", 1150, 556, 190, 320, 1245, 760),
    ("lamp", 450, 390, 160, 150, 530, 430),
]


def tufts(r, off, _):
    out = []
    for y in (620, 664, 708, 752):
        xs = (668, 720, 772) if y in (620, 708) else (694, 746)
        for x in xs:
            out.append(f'<circle cx="{x-off}" cy="{y-off}" r="{r}"/>')
    return "".join(out)


def scene():
    return SCENE.replace("__SKY__", skyline()).replace("__BOOKS__", books()).replace("__TUFT1__", tufts(3.2,0,"")).replace("__TUFT2__", tufts(1.2,0.8,""))


SCENE = """
<svg width="1440" height="900" viewBox="0 0 1440 900" style="position:absolute;inset:0" aria-hidden="true">
<defs>
  <linearGradient id="pr-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#161D19"/><stop offset="0.55" stop-color="#25322B"/><stop offset="1" stop-color="#2C3A31"/></linearGradient>
  <radialGradient id="pr-wall-lit" cx="540" cy="430" r="720" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFC27A" stop-opacity="0.42"/><stop offset="0.35" stop-color="#E89A55" stop-opacity="0.16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <pattern id="pr-stripe" width="72" height="10" patternUnits="userSpaceOnUse"><rect width="72" height="10" fill="#000" opacity="0"/><rect x="0" width="22" height="10" fill="#FFFFFF" opacity="0.025"/><rect x="22" width="1.2" height="10" fill="#000" opacity="0.18"/></pattern>
  <linearGradient id="pr-walnut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A2F1F"/><stop offset="1" stop-color="#2C1A11"/></linearGradient>
  <linearGradient id="pr-walnut-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A180F"/><stop offset="0.5" stop-color="#4E3221"/><stop offset="1" stop-color="#2A180F"/></linearGradient>
  <linearGradient id="pr-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2417"/><stop offset="1" stop-color="#1C110A"/></linearGradient>
  <linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1230"/><stop offset="0.45" stop-color="#232E63"/><stop offset="0.75" stop-color="#5A4778"/><stop offset="0.92" stop-color="#C47A63"/><stop offset="1" stop-color="#E9A06A"/></linearGradient>
  <linearGradient id="pr-velvet" x1="0" y1="0" x2="26" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect"><stop offset="0" stop-color="#3A0F14"/><stop offset="0.55" stop-color="#7A2228"/><stop offset="1" stop-color="#4C1419"/></linearGradient>
  <linearGradient id="pr-vshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
  <linearGradient id="pr-book" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.25" stop-color="#FFF" stop-opacity="0.10"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></linearGradient>
  <linearGradient id="pr-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D58A"/><stop offset="0.45" stop-color="#B98A35"/><stop offset="1" stop-color="#5E4314"/></linearGradient>
  <linearGradient id="pr-brass-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B4C17"/><stop offset="0.35" stop-color="#F6DC94"/><stop offset="0.6" stop-color="#B98A35"/><stop offset="1" stop-color="#4A3410"/></linearGradient>
  <linearGradient id="pr-gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9C979"/><stop offset="0.5" stop-color="#9C7430"/><stop offset="1" stop-color="#C9A45A"/></linearGradient>
  <linearGradient id="pr-shade-green" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#062A1A"/><stop offset="0.3" stop-color="#1A7A4F"/><stop offset="0.45" stop-color="#5FC08E"/><stop offset="0.6" stop-color="#14663F"/><stop offset="1" stop-color="#04200F"/></linearGradient>
  <linearGradient id="pr-alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7DADF"/><stop offset="0.5" stop-color="#9DA2AA"/><stop offset="1" stop-color="#5D626A"/></linearGradient>
  <linearGradient id="pr-pennant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A30E12"/><stop offset="0.6" stop-color="#C21C1C"/><stop offset="1" stop-color="#6E0608"/></linearGradient>
  <linearGradient id="pr-ribbon-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#16348C"/><stop offset="0.5" stop-color="#2F5BD8"/><stop offset="1" stop-color="#112A70"/></linearGradient>
  <linearGradient id="pr-ribbon-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C3510"/><stop offset="0.5" stop-color="#F06A33"/><stop offset="1" stop-color="#7E2A0C"/></linearGradient>
  <linearGradient id="pr-ribbon-t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A4F49"/><stop offset="0.5" stop-color="#16968A"/><stop offset="1" stop-color="#083F3A"/></linearGradient>
  <radialGradient id="pr-gold" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF4C4"/><stop offset="0.35" stop-color="#E7B93C"/><stop offset="0.8" stop-color="#8F6510"/><stop offset="1" stop-color="#5E420A"/></radialGradient>
  <radialGradient id="pr-silver" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.4" stop-color="#C3C8D0"/><stop offset="0.85" stop-color="#6E747E"/><stop offset="1" stop-color="#474C55"/></radialGradient>
  <radialGradient id="pr-bronze" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFD7B0"/><stop offset="0.4" stop-color="#C27A3E"/><stop offset="0.85" stop-color="#6E3A15"/><stop offset="1" stop-color="#4A250B"/></radialGradient>
  <radialGradient id="pr-leather" cx="0.4" cy="0.25" r="0.9"><stop offset="0" stop-color="#7A3A26"/><stop offset="0.55" stop-color="#4A1F13"/><stop offset="1" stop-color="#22100A"/></radialGradient>
  <radialGradient id="pr-ball" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stop-color="#FF8A80"/><stop offset="0.5" stop-color="#C8161D"/><stop offset="1" stop-color="#5A0508"/></radialGradient>
  <radialGradient id="pr-seal" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#E0474A"/><stop offset="0.7" stop-color="#8E1418"/><stop offset="1" stop-color="#5A090C"/></radialGradient>
  <radialGradient id="pr-crt" cx="0.45" cy="0.4" r="0.75"><stop offset="0" stop-color="#1B2433"/><stop offset="1" stop-color="#040609"/></radialGradient>
  <linearGradient id="pr-marquee" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3B1A7A"/><stop offset="0.5" stop-color="#6A3BD6"/><stop offset="1" stop-color="#2A1260"/></linearGradient>
  <linearGradient id="pr-lacquer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05060A"/><stop offset="0.15" stop-color="#2A2E3A"/><stop offset="0.3" stop-color="#0D0F15"/><stop offset="1" stop-color="#07080C"/></linearGradient>
  <linearGradient id="pr-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.10"/><stop offset="0.4" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="pr-rug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A1414"/><stop offset="1" stop-color="#6E1E1A"/></linearGradient>
  <radialGradient id="pr-pool" cx="530" cy="525" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE3A8" stop-opacity="0.85"/><stop offset="0.4" stop-color="#FFC774" stop-opacity="0.35"/><stop offset="1" stop-color="#FFB45E" stop-opacity="0"/></radialGradient>
  <radialGradient id="pr-roomlight" cx="535" cy="455" r="820" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFC783" stop-opacity="0.55"/><stop offset="0.25" stop-color="#F7A35C" stop-opacity="0.22"/><stop offset="0.6" stop-color="#C06A33" stop-opacity="0.06"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="pr-vignette" cx="0.5" cy="0.48" r="0.75"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.78"/></radialGradient>
  <radialGradient id="pr-arcadeglow" cx="1245" cy="700" r="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7A5CFF" stop-opacity="0.35"/><stop offset="1" stop-color="#7A5CFF" stop-opacity="0"/></radialGradient>
  <radialGradient id="pr-screenglow" cx="720" cy="470" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#DCE6FF" stop-opacity="0.35"/><stop offset="1" stop-color="#DCE6FF" stop-opacity="0"/></radialGradient>
  <filter id="pr-plaster" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.16" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0 0.02  1.6 0 0 0 -0.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-woodv" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.14 0.005" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0 0.02  1.6 0 0 0 -0.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-fabric" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-crayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="pr-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="13" stitchTiles="stitch"/><feColorMatrix values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 0.09"/></filter>
  <filter id="pr-b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>
  <filter id="pr-b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="pr-b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="pr-b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="pr-bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <clipPath id="pr-glassclip"><rect x="180" y="120" width="340" height="320"/></clipPath>
  <mask id="pr-dimmask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
    <rect width="1440" height="900" fill="#FFF"/>
    <rect x="180" y="120" width="340" height="320" fill="#000" filter="url(#pr-b3)"/>
    <rect x="630" y="414" width="180" height="106" fill="#333" filter="url(#pr-b3)"/>
    <rect x="1176" y="560" width="138" height="140" fill="#222" filter="url(#pr-b3)"/>
  </mask>
</defs>

<!-- wall -->
<rect width="1440" height="470" fill="url(#pr-wall)"/>
<rect width="1440" height="470" fill="url(#pr-stripe)"/>
<rect width="1440" height="470" fill="#000" filter="url(#pr-plaster)"/>
<rect width="1440" height="26" fill="#120C08"/><rect y="20" width="1440" height="10" fill="url(#pr-walnut)"/><rect y="29" width="1440" height="2" fill="#6A4A33" opacity="0.6"/><rect y="31" width="1440" height="14" fill="#000" opacity="0.25" filter="url(#pr-b3)"/>
<!-- wainscot -->
<rect y="466" width="1440" height="200" fill="url(#pr-walnut)"/>
<rect y="466" width="1440" height="200" fill="#000" filter="url(#pr-woodv)"/>
<g>
  <rect x="40" y="498" width="300" height="140" fill="#24160D" opacity="0.6"/><rect x="380" y="498" width="300" height="140" fill="#24160D" opacity="0.6"/><rect x="720" y="498" width="300" height="140" fill="#24160D" opacity="0.6"/><rect x="1060" y="498" width="300" height="140" fill="#24160D" opacity="0.6"/>
  <path d="M40 638V498H340 M380 638V498H680 M720 638V498H1020 M1060 638V498H1360" stroke="#0E0805" stroke-width="3" fill="none"/>
  <path d="M40 638H340V498 M380 638H680V498 M720 638H1020V498 M1060 638H1360V498" stroke="#7A5638" stroke-width="2" fill="none" opacity="0.55"/>
</g>
<rect y="458" width="1440" height="16" fill="url(#pr-walnut)"/><rect y="458" width="1440" height="3" fill="#8C6644" opacity="0.7"/><rect y="473" width="1440" height="10" fill="#000" opacity="0.35" filter="url(#pr-b3)"/>
<rect y="656" width="1440" height="26" fill="#160D08"/><rect y="656" width="1440" height="2" fill="#5A3E2A"/>
<!-- floor -->
<rect y="680" width="1440" height="220" fill="url(#pr-floor)"/>
<rect y="680" width="1440" height="220" fill="#000" filter="url(#pr-wood)"/>
<path d="M0 702H1440M0 730H1440M0 764H1440M0 806H1440M0 856H1440" stroke="#120A05" stroke-width="2" opacity="0.8"/>
<path d="M210 680V702M640 680V702M1100 680V702M90 702V730M520 702V730M930 702V730M1320 702V730M300 730V764M760 730V764M1180 730V764M140 764V806M600 764V806M1010 764V806M420 806V856M880 806V856M1290 806V856M240 856V900M700 856V900M1130 856V900" stroke="#120A05" stroke-width="2" opacity="0.8"/>
<rect y="680" width="1440" height="22" fill="#000" opacity="0.35"/>
<!-- rug -->
<g>
  <path d="M300 752 L1140 752 L1270 900 L170 900 Z" fill="url(#pr-rug)"/>
  <path d="M300 752 L1140 752 L1270 900 L170 900 Z" fill="#000" filter="url(#pr-fabric)"/>
  <path d="M322 762 L1118 762 L1232 900 L208 900" fill="none" stroke="#C59A4E" stroke-width="3" opacity="0.7"/>
  <path d="M344 772 L1096 772 L1196 900 L244 900" fill="none" stroke="#1F2A4A" stroke-width="9" opacity="0.85"/>
  <path d="M344 772 L1096 772 L1196 900 L244 900" fill="none" stroke="#C59A4E" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.6"/>
  <ellipse cx="720" cy="848" rx="200" ry="34" fill="#1F2A4A" opacity="0.85"/><ellipse cx="720" cy="848" rx="168" ry="26" fill="none" stroke="#C59A4E" stroke-width="2" opacity="0.7"/><ellipse cx="720" cy="848" rx="70" ry="12" fill="#8E2A20"/>
  <path d="M300 752 L1140 752 L1150 764 L290 764 Z" fill="#000" opacity="0.25"/>
</g>

<!-- window: about -->
<g class="obj {{h.about}}">
  <rect x="150" y="96" width="400" height="374" fill="#000" opacity="0.4" filter="url(#pr-b8)"/>
  <rect x="164" y="104" width="372" height="352" rx="2" fill="url(#pr-walnut)"/>
  <g clip-path="url(#pr-glassclip)">
    <rect x="180" y="120" width="340" height="320" fill="url(#pr-sky)"/>
    <g fill="#FFFFFF"><circle cx="214" cy="140" r="0.9" opacity="0.8"/><circle cx="262" cy="158" r="0.7" opacity="0.6"/><circle cx="318" cy="132" r="0.8" opacity="0.7"/><circle cx="386" cy="150" r="0.6" opacity="0.6"/><circle cx="496" cy="176" r="0.7" opacity="0.5"/><circle cx="240" cy="196" r="0.6" opacity="0.5"/></g>
    <circle cx="462" cy="168" r="14" fill="#F7EED8"/><circle cx="456" cy="164" r="14" fill="#C9C2B6" opacity="0.25"/><circle cx="462" cy="168" r="34" fill="#F7EED8" opacity="0.25" filter="url(#pr-b8)"/>
    __SKY__
    <rect x="180" y="120" width="340" height="320" fill="url(#pr-glass)"/>
    <path d="M196 120 L260 120 L180 230 L180 200 Z" fill="#FFF" opacity="0.05"/>
    <path d="M300 440 L520 200 L520 240 L336 440 Z" fill="#FFF" opacity="0.03"/>
  </g>
  <rect x="180" y="120" width="340" height="320" fill="none" stroke="#120A06" stroke-width="3"/>
  <rect x="344" y="120" width="12" height="320" fill="url(#pr-walnut-h)"/><rect x="180" y="274" width="340" height="12" fill="url(#pr-walnut)"/><rect x="180" y="274" width="340" height="2" fill="#7A5638" opacity="0.7"/>
  <rect x="146" y="440" width="408" height="18" rx="2" fill="url(#pr-walnut)"/><rect x="146" y="440" width="408" height="3" fill="#9A7350" opacity="0.8"/><rect x="146" y="458" width="408" height="10" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <!-- curtains -->
  <path d="M112 92 C142 200,112 330,146 474 L206 474 C192 330,218 200,200 92 Z" fill="url(#pr-velvet)"/>
  <path d="M112 92 C142 200,112 330,146 474 L206 474 C192 330,218 200,200 92 Z" fill="url(#pr-vshade)"/>
  <path d="M112 92 C142 200,112 330,146 474 L206 474 C192 330,218 200,200 92 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.6"/>
  <path d="M588 92 C558 200,588 330,554 474 L494 474 C508 330,482 200,500 92 Z" fill="url(#pr-velvet)"/>
  <path d="M588 92 C558 200,588 330,554 474 L494 474 C508 330,482 200,500 92 Z" fill="url(#pr-vshade)"/>
  <path d="M588 92 C558 200,588 330,554 474 L494 474 C508 330,482 200,500 92 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.6"/>
  <path d="M206 474 L216 478 L216 92 L200 92 Z" fill="#000" opacity="0.3" filter="url(#pr-b3)"/>
  <rect x="98" y="80" width="504" height="10" rx="5" fill="url(#pr-brass)"/><circle cx="98" cy="85" r="9" fill="url(#pr-gold)"/><circle cx="602" cy="85" r="9" fill="url(#pr-gold)"/>
</g>

<!-- pennant: buckeyes -->
<g class="obj {{h.buckeyes}}">
  <path d="M624 128 L850 166 L624 216 Z" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>
  <path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="url(#pr-pennant)"/>
  <path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.7"/>
  <path d="M700 132 Q740 158 700 192 L760 172 Q780 160 760 150 Z" fill="#000" opacity="0.18"/>
  <rect x="608" y="112" width="16" height="102" rx="2" fill="#B8B4AC"/><rect x="608" y="112" width="16" height="102" fill="url(#pr-book)" opacity="0.6"/>
  <text x="640" y="170" fill="#F7F2E8" font-family="Inter" font-weight="800" font-size="22" letter-spacing="3" transform="rotate(3 640 166)" opacity="0.95">OHIO STATE</text>
  <circle cx="616" cy="120" r="5.5" fill="url(#pr-gold)"/>
</g>

<!-- kid drawing: life -->
<g class="obj {{h.life}}" transform="translate(0 -46) rotate(-4 650 350)">
  <rect x="600" y="302" width="118" height="104" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <rect x="596" y="296" width="118" height="104" fill="#F3EFE4"/>
  <path d="M596 296 L714 296 L714 400 L596 400 Z" fill="url(#pr-glass)"/>
  <path d="M700 400 L714 386 L714 400 Z" fill="#D9D2C0"/>
  <rect x="628" y="288" width="54" height="16" fill="#EDE4B8" opacity="0.7"/>
  <g filter="url(#pr-crayon)">
    <circle cx="692" cy="316" r="9" fill="none" stroke="#E7A800" stroke-width="3"/>
    <path d="M692 302v-5M705 316h5M692 330v5M679 316h-5" stroke="#E7A800" stroke-width="2"/>
    <g stroke="#1D4ED8" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="622" cy="334" r="7"/><path d="M622 341v24M612 352h20M622 365l-7 14M622 365l7 14"/></g>
    <g stroke="#BB0000" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="650" cy="344" r="6"/><path d="M650 350v18M642 358h16M650 368l-6 11M650 368l6 11"/></g>
    <g stroke="#0F766E" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="676" cy="346" r="5"/><path d="M676 351v16M669 358h14M676 367l-5 10M676 367l5 10"/></g>
    <path d="M604 386 q40 -6 100 0" stroke="#38A84A" stroke-width="3" fill="none"/>
  </g>
  <text x="606" y="396" font-family="Caveat" font-size="15" fill="#6D28D9">our dad!!</text>
</g>

<!-- running: shadow box + medals -->
<g class="obj {{h.running}}">
  <rect x="884" y="132" width="124" height="90" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>
  <rect x="878" y="124" width="124" height="88" fill="url(#pr-walnut)"/><rect x="878" y="124" width="124" height="88" fill="none" stroke="#7A5638" stroke-width="1.5" opacity="0.6"/>
  <rect x="886" y="132" width="108" height="72" fill="#EEE8DA"/>
  <rect x="886" y="132" width="108" height="8" fill="#000" opacity="0.18"/>
  <g transform="rotate(-2 940 168)">
    <rect x="896" y="140" width="88" height="58" fill="#FAF8F2"/><rect x="896" y="140" width="88" height="12" fill="#F05A22"/>
    <text x="940" y="149" text-anchor="middle" font-family="Inter" font-weight="700" font-size="7" letter-spacing="1.5" fill="#FFF">MARATHON</text>
    <text x="940" y="186" text-anchor="middle" font-family="Inter" font-weight="800" font-size="30" fill="#17171B">239</text>
    <path d="M900 144 l6 0 M974 144 l6 0 M900 194 l6 0 M974 194 l6 0" stroke="#B9BEC6" stroke-width="2"/>
  </g>
  <rect x="886" y="132" width="108" height="72" fill="url(#pr-glass)"/>
  <rect x="878" y="236" width="128" height="7" rx="3.5" fill="url(#pr-brass)"/>
  <path d="M898 243 L908 330 M924 243 L934 362 M958 243 L954 320 M984 243 L990 346" stroke="#000" stroke-width="9" opacity="0.35" filter="url(#pr-b3)" transform="translate(4 4)"/>
  <path d="M896 243 L912 330" stroke="url(#pr-ribbon-b)" stroke-width="8"/>
  <path d="M928 243 L936 360" stroke="url(#pr-ribbon-o)" stroke-width="8"/>
  <path d="M958 243 L954 320" stroke="url(#pr-ribbon-b)" stroke-width="8"/>
  <path d="M984 243 L990 346" stroke="url(#pr-ribbon-t)" stroke-width="8"/>
  <g><circle cx="916" cy="352" r="19" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="912" cy="346" r="19" fill="url(#pr-gold)"/><circle cx="912" cy="346" r="12" fill="none" stroke="#7A5508" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="940" cy="384" r="21" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="936" cy="378" r="21" fill="url(#pr-silver)"/><circle cx="936" cy="378" r="13" fill="none" stroke="#5A606A" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="958" cy="342" r="17" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="954" cy="336" r="17" fill="url(#pr-bronze)"/><circle cx="954" cy="336" r="10" fill="none" stroke="#5A2E10" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="994" cy="370" r="19" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="990" cy="364" r="19" fill="url(#pr-gold)"/><circle cx="990" cy="364" r="12" fill="none" stroke="#7A5508" stroke-width="1.5" opacity="0.7"/></g>
</g>

<!-- bookshelf: career -->
<g class="obj {{h.career}}">
  <rect x="1050" y="96" width="350" height="470" fill="#000" opacity="0.55" filter="url(#pr-b16)"/>
  <rect x="1060" y="88" width="330" height="462" fill="url(#pr-walnut-h)"/>
  <rect x="1060" y="88" width="330" height="462" fill="#000" filter="url(#pr-woodv)"/>
  <rect x="1074" y="100" width="302" height="436" fill="#170E09"/>
  <rect x="1074" y="100" width="302" height="436" fill="#000" filter="url(#pr-woodv)" opacity="0.6"/>
  <g fill="#000" opacity="0.6" filter="url(#pr-b8)"><rect x="1074" y="100" width="302" height="16"/><rect x="1074" y="220" width="302" height="14"/><rect x="1074" y="336" width="302" height="14"/><rect x="1074" y="450" width="302" height="14"/></g>
  <!-- diploma -->
  <rect x="1092" y="122" width="96" height="88" fill="#000" opacity="0.5" filter="url(#pr-b3)"/>
  <rect x="1088" y="116" width="96" height="88" fill="url(#pr-gilt)"/><rect x="1096" y="124" width="80" height="72" fill="#F7F1E1"/>
  <text x="1136" y="150" text-anchor="middle" font-family="Newsreader" font-size="13" fill="#2A2210">Wharton</text>
  <path d="M1110 160h52M1114 168h44" stroke="#9C927A" stroke-width="1"/>
  <text x="1136" y="186" text-anchor="middle" font-family="Newsreader" font-size="10" fill="#3B2E12">B.S. 2006</text>
  <rect x="1096" y="124" width="80" height="72" fill="url(#pr-glass)"/>
  __BOOKS__
  <!-- Cater2.me plaque -->
  <rect x="1094" y="242" width="160" height="88" fill="#000" opacity="0.5" filter="url(#pr-b3)"/>
  <rect x="1090" y="236" width="160" height="88" fill="url(#pr-gilt)"/><rect x="1098" y="244" width="144" height="72" fill="#16181E"/>
  <text x="1170" y="278" text-anchor="middle" font-family="Inter" font-weight="700" font-size="17" fill="#F4F2EC">Cater2.me</text>
  <text x="1170" y="298" text-anchor="middle" font-family="Inter" font-size="10.5" fill="#BEBBB2">Cofounder · 2010–2025</text>
  <rect x="1098" y="244" width="144" height="72" fill="url(#pr-glass)"/>
  <!-- Onbrane card -->
  <g transform="rotate(-3 1225 400)"><rect x="1192" y="364" width="66" height="74" fill="#000" opacity="0.45" filter="url(#pr-b3)"/><rect x="1188" y="360" width="66" height="74" fill="#2A2A2E"/><rect x="1193" y="365" width="56" height="64" fill="#F4F2EC"/>
  <text x="1221" y="394" text-anchor="middle" font-family="Inter" font-weight="700" font-size="9.5" letter-spacing="0.8" fill="#16161A">ONBRANE</text><text x="1221" y="410" text-anchor="middle" font-family="Inter" font-size="8.5" fill="#45433D">Chairman</text></g>
  <!-- football -->
  <g transform="rotate(-18 1320 410)"><ellipse cx="1322" cy="418" rx="44" ry="22" fill="#000" opacity="0.45" filter="url(#pr-b3)"/><ellipse cx="1320" cy="410" rx="44" ry="24" fill="url(#pr-leather)"/><path d="M1300 410H1340" stroke="#F4F2EC" stroke-width="2.5"/><path d="M1308 405v10M1316 405v10M1324 405v10M1332 405v10" stroke="#F4F2EC" stroke-width="2"/><path d="M1290 398 q30 -10 56 0" stroke="#FFF" stroke-width="2" opacity="0.15" fill="none"/></g>
  <!-- stack -->
  <rect x="1094" y="502" width="70" height="12" fill="#2F4A36"/><rect x="1098" y="490" width="62" height="12" fill="#6B2A2A"/><rect x="1092" y="514" width="76" height="18" fill="#C9B98F"/><rect x="1092" y="490" width="76" height="42" fill="url(#pr-book)" opacity="0.5"/>
  <!-- shelves -->
  <g><rect x="1074" y="208" width="302" height="12" fill="url(#pr-walnut)"/><rect x="1074" y="208" width="302" height="2" fill="#9A7350" opacity="0.7"/>
  <rect x="1074" y="324" width="302" height="12" fill="url(#pr-walnut)"/><rect x="1074" y="324" width="302" height="2" fill="#9A7350" opacity="0.7"/>
  <rect x="1074" y="438" width="302" height="12" fill="url(#pr-walnut)"/><rect x="1074" y="438" width="302" height="2" fill="#9A7350" opacity="0.7"/></g>
  <rect x="1056" y="82" width="338" height="10" fill="url(#pr-walnut)"/><rect x="1056" y="82" width="338" height="2" fill="#9A7350" opacity="0.7"/>
  <!-- plant -->
  <g>
    <ellipse cx="1300" cy="82" rx="30" ry="5" fill="#000" opacity="0.4" filter="url(#pr-b3)"/>
    <path d="M1280 82 L1284 56 L1318 56 L1322 82 Z" fill="#B0603A"/><path d="M1280 82 L1284 56 L1318 56 L1322 82 Z" fill="url(#pr-book)" opacity="0.7"/><rect x="1280" y="54" width="42" height="5" fill="#C9744A"/>
    <path d="M1300 56 C1270 40,1252 18,1240 8 C1266 12,1290 30,1302 54 Z" fill="#2F6B3A"/>
    <path d="M1302 54 C1320 28,1340 10,1366 2 C1352 24,1330 40,1306 56 Z" fill="#3F8A4C"/>
    <path d="M1298 56 C1292 30,1296 6,1306 -6 C1312 18,1308 38,1302 56 Z" fill="#4E9E5A"/>
    <path d="M1296 56 C1270 52,1250 40,1234 30 C1262 30,1282 40,1298 54 Z" fill="#285C31"/>
    <path d="M1306 56 C1330 50,1350 44,1372 40 C1352 52,1330 58,1306 58 Z" fill="#336F3D"/>
  </g>
</g>

<!-- desk -->
<g>
  <ellipse cx="720" cy="796" rx="330" ry="26" fill="#000" opacity="0.55" filter="url(#pr-b16)"/>
  <rect x="440" y="552" width="24" height="240" fill="url(#pr-walnut-h)"/>
  <rect x="820" y="552" width="190" height="172" fill="url(#pr-walnut)"/><rect x="820" y="552" width="190" height="172" fill="#000" filter="url(#pr-wood)"/>
  <rect x="832" y="566" width="166" height="70" fill="none" stroke="#120A06" stroke-width="2"/><rect x="832" y="644" width="166" height="70" fill="none" stroke="#120A06" stroke-width="2"/>
  <path d="M833 567H997 M833 645H997" stroke="#8C6644" stroke-width="1" opacity="0.5"/>
  <rect x="890" y="596" width="50" height="8" rx="4" fill="url(#pr-brass)"/><rect x="890" y="674" width="50" height="8" rx="4" fill="url(#pr-brass)"/>
  <rect x="984" y="552" width="26" height="240" fill="url(#pr-walnut-h)"/>
  <path d="M414 520 L1026 520 L1040 536 L400 536 Z" fill="#5A3A26"/>
  <path d="M414 520 L1026 520 L1040 536 L400 536 Z" fill="#000" filter="url(#pr-wood)"/>
  <rect x="400" y="536" width="640" height="18" fill="url(#pr-walnut)"/><rect x="400" y="536" width="640" height="2" fill="#A07650" opacity="0.8"/>
  <rect x="400" y="554" width="640" height="8" fill="#000" opacity="0.5" filter="url(#pr-b3)"/>
  <!-- leather blotter -->
  <path d="M600 522 L860 522 L866 532 L594 532 Z" fill="#1E2A22" opacity="0.9"/>
</g>

<!-- lamp light on desk -->
<g opacity="{{lampOn}}" style="transition:opacity .5s">
  <ellipse cx="530" cy="527" rx="180" ry="14" fill="url(#pr-pool)" style="mix-blend-mode:screen"/>
</g>

<!-- lamp (decorative group, hotspot on top) -->
<g>
  <ellipse cx="530" cy="528" rx="44" ry="6" fill="#000" opacity="0.5" filter="url(#pr-b3)"/>
  <path d="M496 528 Q530 512 564 528 Z" fill="url(#pr-brass)"/>
  <rect x="526" y="452" width="8" height="70" fill="url(#pr-brass-v)"/>
  <path d="M520 452 Q530 440 540 452 Z" fill="url(#pr-brass)"/>
  <path d="M466 446 Q468 412 530 408 Q592 412 594 446 Z" fill="url(#pr-shade-green)"/>
  <path d="M466 446 L594 446" stroke="url(#pr-brass)" stroke-width="3"/>
  <path d="M486 422 Q520 412 552 416" stroke="#B6F0CF" stroke-width="2" fill="none" opacity="0.35"/>
  <ellipse cx="530" cy="447" rx="60" ry="4" fill="#FFE8B0" opacity="{{lampOn}}" filter="url(#pr-b1)"/>
  <path d="M572 446 L574 470" stroke="#C9A45A" stroke-width="1.4"/><circle cx="574" cy="473" r="2.6" fill="url(#pr-gold)"/>
</g>

<!-- laptop: writing -->
<g class="obj {{h.writing}}">
  <rect x="620" y="404" width="200" height="126" rx="8" fill="url(#pr-screenglow)" opacity="0.8"/>
  <rect x="620" y="404" width="200" height="118" rx="7" fill="#1C1E23"/>
  <rect x="620" y="404" width="200" height="118" rx="7" fill="none" stroke="#3A3D44" stroke-width="1.5"/>
  <rect x="630" y="414" width="180" height="100" rx="2" fill="#ECE7DC"/>
  <rect x="630" y="414" width="180" height="10" fill="#E8E4DA"/><circle cx="637" cy="419" r="2" fill="#E0625A"/><circle cx="644" cy="419" r="2" fill="#E3B341"/><circle cx="651" cy="419" r="2" fill="#5BB35E"/>
  <text x="642" y="444" font-family="Newsreader" font-size="15" fill="#16161A">Notes from the build</text>
  <rect x="642" y="452" width="150" height="5" rx="2.5" fill="#D6D1C4"/><rect x="642" y="462" width="128" height="5" rx="2.5" fill="#D6D1C4"/><rect x="642" y="472" width="140" height="5" rx="2.5" fill="#D6D1C4"/>
  <rect x="642" y="488" width="60" height="16" rx="8" fill="#C2410C"/>
  <path d="M630 414 L700 414 L630 470 Z" fill="#FFF" opacity="0.06"/>
  <path d="M598 522 L842 522 L854 532 L586 532 Z" fill="url(#pr-alu)"/>
  <rect x="586" y="531" width="268" height="3" rx="1.5" fill="#4A4E55"/>
  <rect x="700" y="522" width="40" height="3" rx="1.5" fill="#7A7F87"/>
</g>

<!-- mug -->
<g>
  <ellipse cx="871" cy="530" rx="22" ry="4" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <path d="M854 496 L888 496 L886 528 Q871 532 856 528 Z" fill="#203E66"/>
  <path d="M854 496 L888 496 L886 528 Q871 532 856 528 Z" fill="url(#pr-book)" opacity="0.8"/>
  <ellipse cx="871" cy="496" rx="17" ry="3.5" fill="#2B4E7E"/><ellipse cx="871" cy="497" rx="14" ry="2.4" fill="#2A1A10"/>
  <path d="M887 502 q14 2 12 12 q-2 8 -13 8" stroke="#203E66" stroke-width="5" fill="none"/>
  <g class="steam" opacity="0.5"><path d="M864 488 q-8 -12 2 -22 q8 -10 -2 -22" stroke="#E8E2D6" stroke-width="3" fill="none" filter="url(#pr-b3)"/><path d="M878 488 q-8 -12 2 -22 q8 -10 -2 -20" stroke="#E8E2D6" stroke-width="2.4" fill="none" filter="url(#pr-b3)"/></g>
</g>

<!-- envelope: contact -->
<g class="obj {{h.contact}}">
  <path d="M906 524 L992 524 L996 532 L902 532 Z" fill="#000" opacity="0.5" filter="url(#pr-b3)"/>
  <g transform="rotate(-6 948 510)">
    <rect x="908" y="488" width="80" height="44" rx="2" fill="#EFE7D6"/>
    <path d="M908 488 L948 514 L988 488" stroke="#BDB39E" stroke-width="1.5" fill="none"/>
    <path d="M908 532 L940 508 M988 532 L956 508" stroke="#D2C8B2" stroke-width="1.2"/>
    <rect x="908" y="488" width="80" height="44" fill="url(#pr-glass)"/>
    <circle cx="948" cy="514" r="7.5" fill="url(#pr-seal)"/><circle cx="948" cy="514" r="4" fill="none" stroke="#5A090C" stroke-width="1" opacity="0.6"/>
  </g>
  <g transform="rotate(-24 970 522)"><rect x="930" y="520" width="80" height="5" rx="2.5" fill="#101114"/><rect x="996" y="520" width="14" height="5" fill="url(#pr-brass)"/></g>
</g>

<!-- chair -->
<g>
  <path d="M650 900 L660 772 L780 772 L790 900" fill="#140B07"/>
  <rect x="634" y="584" width="172" height="196" rx="30" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>
  <rect x="632" y="580" width="176" height="196" rx="30" fill="url(#pr-leather)"/>
  <g fill="#1A0B06">__TUFT1__</g>
  <g fill="#B06A4E" opacity="0.5">__TUFT2__</g>
  <path d="M668 620 L694 664 L668 708 L694 752 M720 620 L694 664 L720 708 L694 752 M720 620 L746 664 L720 708 L746 752 M772 620 L746 664 L772 708 L746 752" stroke="#1A0B06" stroke-width="1.4" opacity="0.6" fill="none"/>
  <rect x="632" y="580" width="176" height="196" rx="30" fill="none" stroke="#9A5A3E" stroke-width="2" opacity="0.4"/>
  <path d="M650 600 Q720 584 790 600" stroke="#E8A07A" stroke-width="3" opacity="0.25" fill="none"/>
</g>

<!-- arcade: lab -->
<g class="obj {{h.lab}}">
  <ellipse cx="1245" cy="870" rx="150" ry="18" fill="#000" opacity="0.6" filter="url(#pr-b8)"/>
  <ellipse cx="1245" cy="880" rx="240" ry="30" fill="url(#pr-arcadeglow)"/>
  <path d="M1156 548 L1334 548 L1334 868 L1156 868 Z" fill="url(#pr-lacquer)"/>
  <rect x="1150" y="540" width="190" height="10" rx="3" fill="#191B22"/>
  <rect x="1166" y="552" width="158" height="34" rx="3" fill="url(#pr-marquee)"/>
  <rect x="1166" y="552" width="158" height="34" rx="3" fill="#B79CFF" opacity="0.25" filter="url(#pr-b8)"/>
  <text x="1245" y="575" text-anchor="middle" font-family="Inter" font-weight="800" font-size="16" letter-spacing="4" fill="#FFE39A" filter="url(#pr-bloom)">THE LAB</text>
  <rect x="1170" y="592" width="150" height="112" rx="6" fill="#0A0B10"/>
  <rect x="1176" y="598" width="138" height="100" rx="12" fill="url(#pr-crt)"/>
  <rect x="1186" y="618" width="4" height="24" fill="#E8FFF4"/><rect x="1300" y="642" width="4" height="24" fill="#E8FFF4"/>
  <path d="M1245 604v88" stroke="#E8FFF4" stroke-width="2" stroke-dasharray="4 5" opacity="0.45"/>
  <text x="1222" y="622" font-family="Inter" font-weight="700" font-size="12" fill="#E8FFF4" opacity="0.8">3</text><text x="1260" y="622" font-family="Inter" font-weight="700" font-size="12" fill="#E8FFF4" opacity="0.8">2</text>
  <path d="M1182 604 Q1210 600 1240 604 L1182 640 Z" fill="#FFF" opacity="0.06"/>
  <path d="M1160 712 L1330 712 L1336 752 L1154 752 Z" fill="#20222B"/><path d="M1160 712 L1330 712" stroke="#4A4E5C" stroke-width="2"/>
  <rect x="1206" y="716" width="5" height="18" fill="#2A2A2A"/><circle cx="1208" cy="716" r="9" fill="url(#pr-ball)"/>
  <circle cx="1262" cy="734" r="7" fill="url(#pr-ball)"/><circle cx="1284" cy="730" r="7" fill="#FFD23F"/><circle cx="1282" cy="728" r="2.5" fill="#FFF" opacity="0.6"/><circle cx="1306" cy="734" r="7" fill="#3C7CFF"/><circle cx="1304" cy="732" r="2.5" fill="#FFF" opacity="0.6"/>
  <rect x="1180" y="776" width="130" height="84" fill="#101218"/>
  <rect x="1226" y="790" width="38" height="50" rx="3" fill="#1A1C24"/><rect x="1234" y="800" width="8" height="14" rx="1" fill="#FF8A2B"/><rect x="1248" y="800" width="8" height="14" rx="1" fill="#FF8A2B"/>
  <rect x="1234" y="800" width="22" height="14" fill="#FF8A2B" opacity="0.5" filter="url(#pr-b3)"/>
  <path d="M1156 548 L1164 548 L1164 868 L1156 868 Z" fill="#6A3BD6" opacity="0.5"/><path d="M1326 548 L1334 548 L1334 868 L1326 868 Z" fill="#6A3BD6" opacity="0.5"/>
</g>

<!-- room light from lamp -->
<g opacity="{{lampOn}}" style="transition:opacity .5s">
  <rect width="1440" height="900" fill="url(#pr-roomlight)" style="mix-blend-mode:screen"/>
  <rect width="1440" height="470" fill="url(#pr-wall-lit)" style="mix-blend-mode:soft-light"/>
</g>
<!-- night -->
<g opacity="{{lampOff}}" style="transition:opacity .5s">
  <rect width="1440" height="900" fill="#03050C" opacity="0.62" mask="url(#pr-dimmask)"/>
  <path d="M180 440 L520 440 L760 900 L-40 900 Z" fill="#7C8CC9" opacity="0.08" filter="url(#pr-b16)"/>
</g>
<rect width="1440" height="900" fill="url(#pr-vignette)"/>
<rect width="1440" height="900" filter="url(#pr-grain)" style="mix-blend-mode:overlay"/>
</svg>"""


CSS = """
.hot{position:absolute;background:transparent;border:0;border-radius:24px;cursor:pointer;padding:0}
.hot:focus-visible{outline:2px solid #FFD98A;outline-offset:4px}
.hot .tag{position:absolute;left:50%;top:-12px;transform:translate(-50%,-100%);background:rgba(18,16,14,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,236,206,.22);color:#F6EFE2;font:500 13px Inter,sans-serif;letter-spacing:.01em;padding:8px 14px;border-radius:999px;white-space:nowrap;opacity:0;transition:opacity .2s, transform .2s;pointer-events:none}
.hot:hover .tag,.hot:focus-visible .tag{opacity:1;transform:translate(-50%,-110%)}
.dot{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#FFF4DC;box-shadow:0 0 0 2px rgba(255,244,220,.35),0 0 14px rgba(255,214,150,.9);pointer-events:none}
.dot::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:1.5px solid rgba(255,236,206,.7);animation:ping 2.6s cubic-bezier(.2,.6,.3,1) infinite}
.hot:hover .dot,.hot:focus-visible .dot{background:#FFFFFF;box-shadow:0 0 0 3px rgba(255,244,220,.5),0 0 22px rgba(255,214,150,1)}
@keyframes ping{0%{transform:scale(.6);opacity:.9}80%,100%{transform:scale(1.8);opacity:0}}
.obj{transition:filter .3s}
.obj.on{filter:brightness(1.22) drop-shadow(0 0 14px rgba(255,210,150,.55))}
.steam{animation:steam 5s ease-in-out infinite}
@keyframes steam{0%,100%{opacity:.18;transform:translateY(0)}50%{opacity:.5;transform:translateY(-6px)}}
.ball{position:absolute;width:6px;height:6px;border-radius:1px;background:#E8FFF4;box-shadow:0 0 8px rgba(232,255,244,.9);left:66px;top:44px;animation:pong 2.6s linear infinite}
@keyframes pong{0%{left:16px;top:16px}25%{left:62px;top:80px}50%{left:118px;top:34px}75%{left:62px;top:8px}100%{left:16px;top:16px}}
.sheet{animation:slidein .45s cubic-bezier(.2,.8,.2,1)}
@keyframes slidein{from{transform:translateX(48px)}}
@media (prefers-reduced-motion: reduce){.dot::after,.steam,.ball,.sheet{animation:none}}
"""


def panel():
    return """
<!--PANEL--><sc-if value="{{isOpen}}" hint-placeholder-val="{{ false }}">
  <div style="position:absolute;inset:0;display:flex;background:rgba(6,5,4,0.45)">
    <button onClick="{{close}}" aria-label="Close panel" style="flex:1;border:0;background:transparent;cursor:pointer"></button>
    <div class="sheet" style="width:480px;height:900px;box-sizing:border-box;overflow:auto;background:rgba(20,17,14,0.86);-webkit-backdrop-filter:blur(28px) saturate(1.2);backdrop-filter:blur(28px) saturate(1.2);border-left:1px solid rgba(255,236,206,0.14);color:#F3ECDF;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:22px 28px;border-bottom:1px solid rgba(255,236,206,0.12)">
        <span style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{p.glow}}">{{p.kicker}}</span>
        <button onClick="{{close}}" aria-label="Close panel" style="width:44px;height:44px;border:1px solid rgba(255,236,206,0.22);border-radius:50%;background:rgba(255,255,255,0.04);cursor:pointer;display:flex;align-items:center;justify-content:center">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="#F3ECDF" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>
      <div style="padding:32px 32px 40px;display:flex;flex-direction:column;gap:22px">
        <h2 style="margin:0;font-family:Newsreader,Georgia,serif;font-size:44px;line-height:1.04;font-weight:400;letter-spacing:-0.01em">{{p.title}}</h2>
        <p style="margin:0;font-size:16px;line-height:1.65;color:#CFC6B6">{{p.intro}}</p>
        <sc-if value="{{p.hasStat}}" hint-placeholder-val="{{ true }}">
          <div style="display:flex;gap:12px">
            <sc-for list="{{p.stats}}" as="s" hint-placeholder-count="2">
              <div style="flex:1;border:1px solid rgba(255,236,206,0.14);border-radius:14px;padding:18px;background:rgba(255,255,255,0.04)">
                <div style="font-family:Newsreader,Georgia,serif;font-size:36px;line-height:1;color:{{p.glow}}">{{s.v}}</div>
                <div style="font-size:13px;color:#B9B0A0;margin-top:8px">{{s.k}}</div>
              </div>
            </sc-for>
          </div>
        </sc-if>
        <sc-if value="{{p.isForm}}" hint-placeholder-val="{{ false }}">
          <form style="display:flex;flex-direction:column;gap:14px">
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">Name<input style="height:46px;border:1px solid rgba(255,236,206,0.22);border-radius:10px;padding:0 14px;font-size:15px;background:rgba(255,255,255,0.05);color:#F3ECDF"></label>
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">Email<input type="email" style="height:46px;border:1px solid rgba(255,236,206,0.22);border-radius:10px;padding:0 14px;font-size:15px;background:rgba(255,255,255,0.05);color:#F3ECDF"></label>
            <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500;color:#E6DECF">What’s on your mind?<textarea rows="5" style="border:1px solid rgba(255,236,206,0.22);border-radius:10px;padding:12px 14px;font-size:15px;font-family:inherit;background:rgba(255,255,255,0.05);color:#F3ECDF"></textarea></label>
            <button type="button" style="height:50px;border:0;border-radius:999px;background:#F3ECDF;color:#17130F;font-size:15px;font-weight:600;cursor:pointer">Send note</button>
          </form>
        </sc-if>
        <div style="display:flex;flex-direction:column">
          <sc-for list="{{p.rows}}" as="r" hint-placeholder-count="4">
            <div style="padding:15px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:16px">
              <span style="font-weight:600;font-size:15px">{{r.a}}</span>
              <span style="font-size:14px;color:#B9B0A0;text-align:right">{{r.b}}</span>
            </div>
          </sc-for>
        </div>
        <sc-if value="{{p.hasCta}}" hint-placeholder-val="{{ true }}">
          <a href="#" style="align-self:flex-start;text-decoration:none;color:#17130F;background:#F3ECDF;border-radius:999px;padding:14px 24px;font-size:15px;font-weight:600">{{p.cta}}</a>
        </sc-if>
      </div>
    </div>
  </div>
</sc-if><!--/PANEL-->"""


def build():
    body = f"""<div style="position:relative;width:1440px;height:900px;overflow:hidden;font-family:Inter,system-ui,sans-serif;background:#0B0A09">
{scene()}
<div style="position:absolute;left:1176px;top:598px;width:138px;height:100px;overflow:hidden;pointer-events:none;border-radius:12px"><div class="ball"></div></div>

<sc-for list="{{{{spots}}}}" as="s" hint-placeholder-count="9">
  <button class="hot" style="left:{{{{s.x}}}}px;top:{{{{s.y}}}}px;width:{{{{s.w}}}}px;height:{{{{s.h}}}}px" onClick="{{{{s.pick}}}}" onMouseEnter="{{{{s.enter}}}}" onMouseLeave="{{{{leave}}}}" onFocus="{{{{s.enter}}}}" onBlur="{{{{leave}}}}" aria-label="{{{{s.label}}}}"><span class="dot" style="left:{{{{s.dl}}}}px;top:{{{{s.dt}}}}px"></span><span class="tag" style="left:{{{{s.dl}}}}px;top:{{{{s.dt}}}}px">{{{{s.label}}}}</span></button>
</sc-for>

<div style="position:absolute;left:40px;bottom:40px;width:420px;box-sizing:border-box;background:rgba(16,14,12,0.55);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid rgba(255,236,206,0.16);border-radius:22px;padding:28px 30px;color:#F6EFE2;display:flex;flex-direction:column;gap:12px;box-shadow:0 30px 80px rgba(0,0,0,0.45)">
  <div style="font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#E9C88E">alexlorton.com</div>
  <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:40px;line-height:1.02;letter-spacing:-0.01em">Hi, I’m Alex.</h1>
  <p style="margin:0;font-size:15px;line-height:1.6;color:#D6CCBA">Operator, investor and marathoner in New York. Take a look around: every glowing point opens up.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">
    <button onClick="{{{{openContact}}}}" style="height:46px;padding:0 20px;border:0;border-radius:999px;background:#F6EFE2;color:#17130F;font:600 14px Inter,sans-serif;cursor:pointer">Say hello</button>
    <a href="#" style="height:46px;box-sizing:border-box;display:inline-flex;align-items:center;padding:0 20px;border:1px solid rgba(246,239,226,0.35);border-radius:999px;text-decoration:none;font-size:14px;font-weight:500;color:#F6EFE2">Browse as a list</a>
  </div>
</div>
<div style="position:absolute;top:30px;right:36px;color:#D6CCBA;font-size:13px;letter-spacing:0.02em">{{{{lampHint}}}}</div>
{panel()}
</div>"""
    fonts = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&amp;family=Inter:wght@400;500;600;700;800&amp;family=Caveat:wght@600&amp;display=swap"
    return page("The Study — photo-real", fonts, CSS, body, logic(SPOTS))


if __name__ == "__main__":
    import sys
    open(sys.argv[1], "w").write(build())
