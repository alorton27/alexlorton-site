import random
from common import logic, page
from photoreal_v1 import skyline, CSS as CSS1

R = random.Random(5)

SPOTS = [
    ("about", 150, 96, 400, 368, 350, 300),
    ("buckeyes", 604, 100, 256, 104, 822, 158),
    ("life", 586, 204, 140, 112, 700, 214),
    ("running", 868, 116, 150, 290, 1010, 240),
    ("career", 566, 322, 308, 212, 852, 334),
    ("career", 1082, 104, 106, 98, 1135, 112),
    ("books", 1078, 214, 304, 96, 1230, 222),
    ("writing", 1078, 324, 132, 96, 1144, 332),
    ("contact", 900, 470, 100, 66, 978, 492),
    ("lab", 1150, 548, 190, 330, 1180, 600),
    ("lamp", 446, 380, 112, 150, 520, 420),
]
BLURBS = {
    "career": "My professional background, front and center.",
    "writing": "A stack of notebooks: my writing on Substack.",
    "lab": "The filing cabinet: small tools and games I built.",
    "about": "The view from the study. Who I am, in short.",
}

COLS = ["#2E3A4F", "#7A2E2A", "#C9B48A", "#3F5A46", "#1F2226", "#B5673A", "#E2DCCF", "#5B4A6B", "#8C8F94", "#A88A3E", "#24435E", "#D9CDB8"]


def books_row(x0, x1, base, hmin, hmax):
    out = []
    x = x0
    while x < x1 - 10:
        w = R.choice([10, 12, 14, 15, 16, 18, 20])
        if x + w > x1:
            break
        h = R.randint(hmin, hmax)
        c = R.choice(COLS)
        out.append(f'<rect x="{x}" y="{base-h}" width="{w-1}" height="{h}" fill="{c}"/>')
        out.append(f'<rect x="{x}" y="{base-h}" width="{w-1}" height="{h}" fill="url(#pr-book)"/>')
        if R.random() < 0.6:
            out.append(f'<rect x="{x+2}" y="{base-h+10}" width="{w-5}" height="2" fill="#FFFFFF" opacity="0.35"/>')
        if R.random() < 0.5 and w >= 14:
            out.append(f'<rect x="{x+3}" y="{base-h+20}" width="{w-7}" height="{min(16,h-34)}" fill="#000" opacity="0.15"/>')
        x += w
    return "".join(out)


def notebooks():
    out = []
    x = 1086
    for c, h in (("#1C1D20", 80), ("#2A3B52", 78), ("#B4532F", 76), ("#6E8A6A", 80), ("#C79A3A", 74), ("#4A4D53", 78)):
        w = 15
        out.append(f'<rect x="{x}" y="{420-h}" width="{w}" height="{h}" rx="2" fill="{c}"/>')
        out.append(f'<rect x="{x}" y="{420-h}" width="{w}" height="{h}" rx="2" fill="url(#pr-book)"/>')
        out.append(f'<rect x="{x+w-5}" y="{420-h}" width="1.6" height="{h}" fill="#0B0B0C" opacity="0.6"/>')
        out.append(f'<rect x="{x+2}" y="{420-h+8}" width="{w-6}" height="1.4" fill="#FFF" opacity="0.18"/>')
        x += w + 1
    # pen cup
    out.append('<path d="M1186 420 L1188 384 L1210 384 L1212 420 Z" fill="#E9E8E4"/><path d="M1186 420 L1188 384 L1210 384 L1212 420 Z" fill="url(#pr-book)" opacity="0.5"/>')
    out.append('<path d="M1194 384 L1190 356 M1200 384 L1203 350 M1206 384 L1212 360" stroke="#1C1D20" stroke-width="2.6" stroke-linecap="round"/><path d="M1203 350 L1203.5 346" stroke="#C79A3A" stroke-width="2.6"/>')
    return "".join(out)


SCENE = """
<svg width="1440" height="900" viewBox="0 0 1440 900" style="position:absolute;inset:0" aria-hidden="true">
<defs>
  <linearGradient id="pr-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2226"/><stop offset="1" stop-color="#34383E"/></linearGradient>
  <linearGradient id="pr-wains" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B6BABE"/><stop offset="1" stop-color="#999EA3"/></linearGradient>
  <linearGradient id="pr-batten" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#CDD0D3"/><stop offset="0.6" stop-color="#B9BDC1"/><stop offset="1" stop-color="#8F9499"/></linearGradient>
  <linearGradient id="pr-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9EBEC"/><stop offset="0.5" stop-color="#D2D5D8"/><stop offset="1" stop-color="#A9ADB1"/></linearGradient>
  <linearGradient id="pr-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C7C57"/><stop offset="1" stop-color="#6E5236"/></linearGradient>
  <linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1230"/><stop offset="0.45" stop-color="#232E63"/><stop offset="0.75" stop-color="#5A4778"/><stop offset="0.92" stop-color="#C47A63"/><stop offset="1" stop-color="#E9A06A"/></linearGradient>
  <linearGradient id="pr-book" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.25" stop-color="#FFF" stop-opacity="0.12"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/></linearGradient>
  <linearGradient id="pr-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAFAF8"/><stop offset="1" stop-color="#DCDCD8"/></linearGradient>
  <linearGradient id="pr-white-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D2D2CE"/><stop offset="0.4" stop-color="#F4F4F1"/><stop offset="1" stop-color="#C6C6C2"/></linearGradient>
  <linearGradient id="pr-shelfback" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E8F8C"/><stop offset="0.25" stop-color="#C9CAC6"/><stop offset="1" stop-color="#D8D8D4"/></linearGradient>
  <linearGradient id="pr-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C838B"/><stop offset="0.2" stop-color="#B9BFC5"/><stop offset="0.55" stop-color="#9EA5AC"/><stop offset="1" stop-color="#6A7179"/></linearGradient>
  <linearGradient id="pr-drawer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C3C8CD"/><stop offset="0.5" stop-color="#A6ADB4"/><stop offset="1" stop-color="#8E959D"/></linearGradient>
  <linearGradient id="pr-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.45" stop-color="#9AA0A7"/><stop offset="1" stop-color="#3A3F45"/></linearGradient>
  <linearGradient id="pr-matte" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A4D52"/><stop offset="0.5" stop-color="#1B1C1F"/><stop offset="1" stop-color="#0E0F11"/></linearGradient>
  <linearGradient id="pr-alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E1E3E6"/><stop offset="0.5" stop-color="#A7ABB2"/><stop offset="1" stop-color="#62666D"/></linearGradient>
  <linearGradient id="pr-pennant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A30E12"/><stop offset="0.6" stop-color="#C21C1C"/><stop offset="1" stop-color="#6E0608"/></linearGradient>
  <linearGradient id="pr-ribbon-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#16348C"/><stop offset="0.5" stop-color="#2F5BD8"/><stop offset="1" stop-color="#112A70"/></linearGradient>
  <linearGradient id="pr-ribbon-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C3510"/><stop offset="0.5" stop-color="#F06A33"/><stop offset="1" stop-color="#7E2A0C"/></linearGradient>
  <linearGradient id="pr-ribbon-t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A4F49"/><stop offset="0.5" stop-color="#16968A"/><stop offset="1" stop-color="#083F3A"/></linearGradient>
  <linearGradient id="pr-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.10"/><stop offset="0.4" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="pr-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9E3D6"/><stop offset="1" stop-color="#CFC6B4"/></linearGradient>
  <linearGradient id="pr-rug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFCBC2"/><stop offset="1" stop-color="#E3DFD6"/></linearGradient>
  <radialGradient id="pr-gold" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF4C4"/><stop offset="0.35" stop-color="#E7B93C"/><stop offset="0.8" stop-color="#8F6510"/><stop offset="1" stop-color="#5E420A"/></radialGradient>
  <radialGradient id="pr-silver" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.4" stop-color="#C3C8D0"/><stop offset="0.85" stop-color="#6E747E"/><stop offset="1" stop-color="#474C55"/></radialGradient>
  <radialGradient id="pr-bronze" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFD7B0"/><stop offset="0.4" stop-color="#C27A3E"/><stop offset="0.85" stop-color="#6E3A15"/><stop offset="1" stop-color="#4A250B"/></radialGradient>
  <radialGradient id="pr-leather" cx="0.4" cy="0.25" r="0.9"><stop offset="0" stop-color="#8A4A2C"/><stop offset="0.55" stop-color="#5A2A16"/><stop offset="1" stop-color="#2A120A"/></radialGradient>
  <radialGradient id="pr-seal" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#E0474A"/><stop offset="0.7" stop-color="#8E1418"/><stop offset="1" stop-color="#5A090C"/></radialGradient>
  <radialGradient id="pr-pool" cx="540" cy="526" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE3A8" stop-opacity="0.9"/><stop offset="0.45" stop-color="#FFC774" stop-opacity="0.35"/><stop offset="1" stop-color="#FFB45E" stop-opacity="0"/></radialGradient>
  <radialGradient id="pr-roomlight" cx="560" cy="430" r="820" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFCB8A" stop-opacity="0.42"/><stop offset="0.25" stop-color="#F2A863" stop-opacity="0.16"/><stop offset="0.6" stop-color="#C07A43" stop-opacity="0.05"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="pr-vignette" cx="0.5" cy="0.48" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.62"/></radialGradient>
  <radialGradient id="pr-screenglow" cx="720" cy="440" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#E6EEFF" stop-opacity="0.38"/><stop offset="1" stop-color="#E6EEFF" stop-opacity="0"/></radialGradient>
  <pattern id="pr-mesh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#26282C"/><rect width="6" height="1.4" fill="#3A3D42"/><rect width="1.4" height="6" fill="#3A3D42"/></pattern>
  <filter id="pr-plaster" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.14 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.2" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.16  0 0 0 0 0.08  1.2 0 0 0 -0.5"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-brushed" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.01" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.5 0 0 0 -0.18"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-fabric" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.25 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="pr-crayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="pr-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="13" stitchTiles="stitch"/><feColorMatrix values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 0.08"/></filter>
  <filter id="pr-b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>
  <filter id="pr-b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="pr-b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="pr-b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
  <clipPath id="pr-glassclip"><rect x="178" y="118" width="344" height="324"/></clipPath>
  <mask id="pr-dimmask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
    <rect width="1440" height="900" fill="#FFF"/>
    <rect x="178" y="170" width="344" height="272" fill="#000" filter="url(#pr-b3)"/>
    <rect x="588" y="336" width="264" height="172" fill="#2A2A2A" filter="url(#pr-b3)"/>
  </mask>
</defs>

<!-- upper wall: charcoal paint -->
<rect width="1440" height="446" fill="url(#pr-wall)"/>
<rect width="1440" height="446" fill="#000" filter="url(#pr-plaster)"/>
<rect width="1440" height="8" fill="#16181B"/>
<!-- wainscoting: light gray board and batten -->
<rect y="446" width="1440" height="214" fill="url(#pr-wains)"/>
<rect y="446" width="1440" height="214" fill="#000" filter="url(#pr-plaster)" opacity="0.5"/>
__BATTENS__
<rect y="436" width="1440" height="14" fill="url(#pr-cap)"/>
<rect y="450" width="1440" height="10" fill="#000" opacity="0.28" filter="url(#pr-b3)"/>
<rect y="640" width="1440" height="40" fill="url(#pr-cap)"/>
<rect y="640" width="1440" height="2" fill="#F2F3F4"/>
<!-- floor: light oak -->
<rect y="680" width="1440" height="220" fill="url(#pr-floor)"/>
<rect y="680" width="1440" height="220" fill="#000" filter="url(#pr-wood)"/>
<path d="M0 704H1440M0 734H1440M0 770H1440M0 814H1440M0 866H1440" stroke="#5A4128" stroke-width="1.6" opacity="0.7"/>
<path d="M210 680V704M640 680V704M1100 680V704M90 704V734M520 704V734M930 704V734M1320 704V734M300 734V770M760 734V770M1180 734V770M140 770V814M600 770V814M1010 770V814M420 814V866M880 814V866M1290 814V866M240 866V900M700 866V900M1130 866V900" stroke="#5A4128" stroke-width="1.6" opacity="0.7"/>
<rect y="680" width="1440" height="18" fill="#000" opacity="0.28"/>
<!-- rug: flat-weave, neutral -->
<g>
  <path d="M300 756 L1140 756 L1270 900 L170 900 Z" fill="url(#pr-rug)"/>
  <path d="M300 756 L1140 756 L1270 900 L170 900 Z" fill="#000" filter="url(#pr-fabric)"/>
  <path d="M326 766 L1114 766 L1226 900 M214 900 L326 766" fill="none" stroke="#3A3D42" stroke-width="3" opacity="0.75"/>
  <path d="M342 774 L1098 774 L1200 900 M240 900 L342 774" fill="none" stroke="#3A3D42" stroke-width="1.2" opacity="0.55"/>
  <path d="M300 756 L1140 756 L1146 763 L294 763 Z" fill="#000" opacity="0.15"/>
</g>

<!-- window: single pane, black frame, roller shade (about) -->
<g class="obj {{h.about}}">
  <rect x="152" y="100" width="396" height="372" fill="#000" opacity="0.45" filter="url(#pr-b8)"/>
  <rect x="160" y="100" width="380" height="358" fill="#24272B"/>
  <rect x="168" y="108" width="364" height="344" fill="#111214"/>
  <g clip-path="url(#pr-glassclip)">
    <rect x="178" y="118" width="344" height="324" fill="url(#pr-sky)"/>
    <g fill="#FFFFFF"><circle cx="214" cy="190" r="0.9" opacity="0.8"/><circle cx="262" cy="206" r="0.7" opacity="0.6"/><circle cx="318" cy="186" r="0.8" opacity="0.7"/><circle cx="386" cy="198" r="0.6" opacity="0.6"/><circle cx="496" cy="214" r="0.7" opacity="0.5"/><circle cx="240" cy="226" r="0.6" opacity="0.5"/></g>
    <circle cx="468" cy="206" r="13" fill="#F7EED8"/><circle cx="462" cy="202" r="13" fill="#C9C2B6" opacity="0.25"/><circle cx="468" cy="206" r="32" fill="#F7EED8" opacity="0.22" filter="url(#pr-b8)"/>
    __SKY__
    <rect x="178" y="118" width="344" height="324" fill="url(#pr-glass)"/>
    <path d="M300 442 L522 210 L522 250 L338 442 Z" fill="#FFF" opacity="0.035"/>
    <!-- roller shade -->
    <rect x="178" y="118" width="344" height="58" fill="url(#pr-shade)"/>
    <rect x="178" y="118" width="344" height="58" fill="#000" filter="url(#pr-fabric)" opacity="0.6"/>
    <rect x="178" y="170" width="344" height="7" rx="2" fill="#B3AA97"/>
    <rect x="178" y="177" width="344" height="6" fill="#000" opacity="0.25" filter="url(#pr-b3)"/>
    <path d="M350 177 L350 196" stroke="#9A917F" stroke-width="1.5"/><circle cx="350" cy="200" r="4" fill="none" stroke="#9A917F" stroke-width="2"/>
  </g>
  <rect x="170" y="104" width="360" height="16" rx="2" fill="url(#pr-white)"/><rect x="170" y="118" width="360" height="3" fill="#000" opacity="0.3"/>
  <rect x="178" y="118" width="344" height="324" fill="none" stroke="#0A0B0C" stroke-width="2"/>
  <rect x="150" y="452" width="400" height="12" rx="1" fill="url(#pr-white)"/><rect x="150" y="464" width="400" height="8" fill="#000" opacity="0.3" filter="url(#pr-b3)"/>
</g>

<!-- pennant: buckeyes -->
<g class="obj {{h.buckeyes}}">
  <path d="M624 128 L850 166 L624 216 Z" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>
  <path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="url(#pr-pennant)"/>
  <path d="M620 118 Q736 150 846 156 Q734 172 620 206 Z" fill="#000" filter="url(#pr-fabric)" opacity="0.8"/>
  <path d="M700 132 Q740 158 700 192 L760 172 Q780 160 760 150 Z" fill="#000" opacity="0.18"/>
  <rect x="608" y="112" width="16" height="102" rx="2" fill="#B8B4AC"/><rect x="608" y="112" width="16" height="102" fill="url(#pr-book)" opacity="0.6"/>
  <text x="640" y="170" fill="#F7F2E8" font-family="Inter" font-weight="800" font-size="22" letter-spacing="3" transform="rotate(3 640 166)" opacity="0.95">OHIO STATE</text>
  <circle cx="616" cy="120" r="5" fill="url(#pr-silver)"/>
</g>

<!-- kid drawing: life -->
<g class="obj {{h.life}}" transform="translate(0 -86) rotate(-4 650 350)">
  <rect x="600" y="302" width="118" height="104" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <rect x="596" y="296" width="118" height="104" fill="#F3EFE4"/>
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

<!-- running: black frame + medals -->
<g class="obj {{h.running}}">
  <rect x="884" y="132" width="124" height="90" fill="#000" opacity="0.55" filter="url(#pr-b8)"/>
  <rect x="878" y="124" width="124" height="88" fill="#121315"/>
  <rect x="884" y="130" width="112" height="76" fill="#F4F3EF"/>
  <g transform="rotate(-2 940 168)">
    <rect x="896" y="140" width="88" height="58" fill="#FFFFFF"/><rect x="896" y="140" width="88" height="12" fill="#F05A22"/>
    <text x="940" y="149" text-anchor="middle" font-family="Inter" font-weight="700" font-size="7" letter-spacing="1.5" fill="#FFF">MARATHON</text>
    <text x="940" y="186" text-anchor="middle" font-family="Inter" font-weight="800" font-size="30" fill="#17171B">239</text>
    <path d="M900 144 l6 0 M974 144 l6 0 M900 194 l6 0 M974 194 l6 0" stroke="#B9BEC6" stroke-width="2"/>
  </g>
  <rect x="884" y="130" width="112" height="76" fill="url(#pr-glass)"/>
  <rect x="878" y="236" width="128" height="6" rx="3" fill="url(#pr-matte)"/>
  <path d="M898 243 L908 330 M924 243 L934 362 M958 243 L954 320 M984 243 L990 346" stroke="#000" stroke-width="9" opacity="0.35" filter="url(#pr-b3)" transform="translate(4 4)"/>
  <path d="M896 242 L912 330" stroke="url(#pr-ribbon-b)" stroke-width="8"/>
  <path d="M928 242 L936 360" stroke="url(#pr-ribbon-o)" stroke-width="8"/>
  <path d="M958 242 L954 320" stroke="url(#pr-ribbon-b)" stroke-width="8"/>
  <path d="M984 242 L990 346" stroke="url(#pr-ribbon-t)" stroke-width="8"/>
  <g><circle cx="916" cy="352" r="19" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="912" cy="346" r="19" fill="url(#pr-gold)"/><circle cx="912" cy="346" r="12" fill="none" stroke="#7A5508" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="940" cy="384" r="21" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="936" cy="378" r="21" fill="url(#pr-silver)"/><circle cx="936" cy="378" r="13" fill="none" stroke="#5A606A" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="958" cy="342" r="17" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="954" cy="336" r="17" fill="url(#pr-bronze)"/><circle cx="954" cy="336" r="10" fill="none" stroke="#5A2E10" stroke-width="1.5" opacity="0.7"/></g>
  <g><circle cx="994" cy="370" r="19" fill="#000" opacity="0.4" filter="url(#pr-b3)"/><circle cx="990" cy="364" r="19" fill="url(#pr-gold)"/><circle cx="990" cy="364" r="12" fill="none" stroke="#7A5508" stroke-width="1.5" opacity="0.7"/></g>
</g>

<!-- white bookshelf -->
<g>
  <rect x="1052" y="96" width="346" height="440" fill="#000" opacity="0.5" filter="url(#pr-b16)"/>
  <rect x="1060" y="88" width="330" height="432" fill="url(#pr-white-h)"/>
  <rect x="1072" y="100" width="306" height="408" fill="url(#pr-shelfback)"/>
  <g fill="#000" opacity="0.35" filter="url(#pr-b8)"><rect x="1072" y="100" width="306" height="12"/><rect x="1072" y="212" width="306" height="10"/><rect x="1072" y="322" width="306" height="10"/><rect x="1072" y="432" width="306" height="10"/></g>
  <rect x="1072" y="100" width="8" height="408" fill="#000" opacity="0.12"/><rect x="1370" y="100" width="8" height="408" fill="#000" opacity="0.18"/>
</g>

<!-- shelf 1: diploma (career) -->
<g class="obj {{h.career}}">
  <rect x="1092" y="118" width="92" height="84" fill="#000" opacity="0.4" filter="url(#pr-b3)"/>
  <rect x="1088" y="112" width="92" height="88" fill="#16171A"/><rect x="1093" y="117" width="82" height="78" fill="#FBFAF6"/>
  <rect x="1101" y="125" width="66" height="62" fill="#F4EFE0"/>
  <text x="1134" y="148" text-anchor="middle" font-family="Newsreader" font-size="13" fill="#2A2210">Wharton</text>
  <path d="M1110 156h48M1114 163h40" stroke="#9C927A" stroke-width="1"/>
  <text x="1134" y="179" text-anchor="middle" font-family="Newsreader" font-size="9.5" fill="#3B2E12">B.S. 2006</text>
  <rect x="1093" y="117" width="82" height="78" fill="url(#pr-glass)"/>
</g>
<!-- shelf 1: headshot frame (photo is an HTML picture slot) -->
<g>
  <path d="M1206 200 L1214 176 L1218 200 Z" fill="#000" opacity="0.4"/>
  <rect x="1202" y="122" width="72" height="80" fill="#000" opacity="0.45" filter="url(#pr-b3)"/>
  <rect x="1198" y="118" width="72" height="82" fill="#1A1B1E"/>
  <rect x="1203" y="123" width="62" height="72" fill="#F7F6F2"/>
</g>
<!-- shelf 1: vase -->
<g>
  <ellipse cx="1330" cy="200" rx="18" ry="3" fill="#000" opacity="0.3" filter="url(#pr-b3)"/>
  <path d="M1318 200 C1312 184,1314 168,1322 158 L1338 158 C1346 168,1348 184,1342 200 Z" fill="#EDEBE6"/><path d="M1318 200 C1312 184,1314 168,1322 158 L1338 158 C1346 168,1348 184,1342 200 Z" fill="url(#pr-book)" opacity="0.6"/>
  <path d="M1330 158 C1326 136,1312 120,1300 108 M1330 158 C1336 132,1350 118,1364 112 M1328 150 C1320 140,1314 136,1306 134" stroke="#4A3A28" stroke-width="1.6" fill="none"/>
  <g fill="#6E8A5E"><ellipse cx="1302" cy="110" rx="5" ry="2.5" transform="rotate(-30 1302 110)"/><ellipse cx="1314" cy="122" rx="5" ry="2.5" transform="rotate(20 1314 122)"/><ellipse cx="1360" cy="114" rx="5" ry="2.5" transform="rotate(25 1360 114)"/><ellipse cx="1346" cy="126" rx="5" ry="2.5" transform="rotate(-20 1346 126)"/><ellipse cx="1308" cy="134" rx="4" ry="2" transform="rotate(10 1308 134)"/></g>
</g>
<!-- shelf 2: reading list -->
<g class="obj {{h.books}}">
  <rect x="1082" y="294" width="12" height="16" fill="#16171A"/><rect x="1082" y="276" width="3" height="34" fill="#16171A"/>
  __BOOKS2__
  <rect x="1362" y="294" width="12" height="16" fill="#16171A"/><rect x="1371" y="276" width="3" height="34" fill="#16171A"/>
</g>
<!-- shelf 3: notebooks (writing) -->
<g class="obj {{h.writing}}">__NOTEBOOKS__</g>
<g transform="rotate(-18 1320 400)"><ellipse cx="1322" cy="408" rx="42" ry="20" fill="#000" opacity="0.35" filter="url(#pr-b3)"/><ellipse cx="1320" cy="400" rx="42" ry="23" fill="url(#pr-leather)"/><path d="M1300 400H1340" stroke="#F4F2EC" stroke-width="2.5"/><path d="M1308 395v10M1316 395v10M1324 395v10M1332 395v10" stroke="#F4F2EC" stroke-width="2"/></g>
<!-- shelf 4: stacks and basket -->
<g>
  <rect x="1090" y="494" width="84" height="12" fill="#2E3A4F"/><rect x="1094" y="482" width="76" height="12" fill="#E2DCCF"/><rect x="1088" y="470" width="80" height="12" fill="#7A2E2A"/><rect x="1088" y="470" width="86" height="36" fill="url(#pr-book)" opacity="0.4"/>
  <path d="M1222 506 L1226 452 L1334 452 L1338 506 Z" fill="#B99B6E"/><path d="M1222 506 L1226 452 L1334 452 L1338 506 Z" fill="#000" filter="url(#pr-fabric)"/>
  <path d="M1226 466 H1334 M1225 480 H1336 M1224 494 H1337" stroke="#8A7048" stroke-width="2"/>
  <rect x="1226" y="452" width="108" height="5" fill="#D2B88C"/>
</g>
<!-- shelf boards -->
<g>
  <rect x="1072" y="200" width="306" height="12" fill="url(#pr-white)"/><rect x="1072" y="310" width="306" height="12" fill="url(#pr-white)"/><rect x="1072" y="420" width="306" height="12" fill="url(#pr-white)"/><rect x="1072" y="506" width="306" height="4" fill="#C9C9C5"/>
  <g fill="#FFFFFF" opacity="0.8"><rect x="1072" y="200" width="306" height="1.5"/><rect x="1072" y="310" width="306" height="1.5"/><rect x="1072" y="420" width="306" height="1.5"/></g>
</g>

<!-- desk: white -->
<g>
  <ellipse cx="720" cy="800" rx="330" ry="24" fill="#000" opacity="0.4" filter="url(#pr-b16)"/>
  <rect x="414" y="542" width="14" height="250" fill="url(#pr-white-h)"/><rect x="1012" y="542" width="14" height="250" fill="url(#pr-white-h)"/>
  <rect x="428" y="560" width="584" height="6" fill="#D8D8D4"/><rect x="428" y="566" width="584" height="4" fill="#000" opacity="0.15"/>
  <path d="M410 518 L1030 518 L1040 530 L400 530 Z" fill="#F6F6F3"/>
  <rect x="400" y="530" width="640" height="12" fill="#E4E4E0"/><rect x="400" y="530" width="640" height="1.5" fill="#FFFFFF"/>
  <rect x="400" y="542" width="640" height="8" fill="#000" opacity="0.3" filter="url(#pr-b3)"/>
</g>

<!-- lamp light pool -->
<g opacity="{{lampOn}}" style="transition:opacity .5s">
  <ellipse cx="520" cy="524" rx="150" ry="11" fill="url(#pr-pool)" style="mix-blend-mode:screen"/>
</g>

<!-- laptop: professional background (career) -->
<g class="obj {{h.career}}">
  <ellipse cx="720" cy="440" rx="270" ry="170" fill="url(#pr-screenglow)"/>
  <rect x="578" y="326" width="284" height="192" rx="11" fill="#202226"/>
  <rect x="578" y="326" width="284" height="192" rx="11" fill="none" stroke="#5B5F66" stroke-width="1.5"/>
  <rect x="588" y="336" width="264" height="172" rx="3" fill="#F7F5F0"/>
  <rect x="588" y="336" width="264" height="16" fill="#E7E4DD"/><circle cx="597" cy="344" r="2.6" fill="#E0625A"/><circle cx="606" cy="344" r="2.6" fill="#E3B341"/><circle cx="615" cy="344" r="2.6" fill="#5BB35E"/>
  <rect x="660" y="339" width="120" height="10" rx="5" fill="#FBFAF7"/><text x="720" y="346.6" text-anchor="middle" font-family="Inter" font-size="6.8" fill="#6B675F">alexlorton.com/background</text>
  <text x="602" y="368" font-family="Inter" font-weight="700" font-size="7.4" letter-spacing="1.3" fill="#8A5A00">PROFESSIONAL BACKGROUND</text>
  <text x="602" y="386" font-family="Newsreader" font-size="17" fill="#16161A">Fifteen years building</text>
  <text x="602" y="404" font-family="Newsreader" font-size="17" fill="#16161A">one company.</text>
  __CVROWS__
  <path d="M588 336 L668 336 L588 410 Z" fill="#FFF" opacity="0.05"/>
  <path d="M560 518 L880 518 L892 530 L548 530 Z" fill="url(#pr-alu)"/>
  <rect x="548" y="529" width="344" height="3" rx="1.5" fill="#4A4E55"/>
  <rect x="692" y="518" width="56" height="3" rx="1.5" fill="#7A7F87"/>
</g>

<!-- mug: white ceramic -->
<g>
  <ellipse cx="886" cy="526" rx="22" ry="4" fill="#000" opacity="0.35" filter="url(#pr-b3)"/>
  <path d="M870 488 L902 488 L900 524 Q886 528 872 524 Z" fill="#F1F0EC"/>
  <path d="M870 488 L902 488 L900 524 Q886 528 872 524 Z" fill="url(#pr-book)" opacity="0.55"/>
  <ellipse cx="886" cy="488" rx="16" ry="3.4" fill="#FBFBF9"/><ellipse cx="886" cy="489" rx="13" ry="2.3" fill="#2A1A10"/>
  <path d="M901 494 q13 2 11 12 q-2 8 -12 8" stroke="#E2E1DC" stroke-width="5" fill="none"/>
  <g class="steam" opacity="0.5"><path d="M880 480 q-8 -12 2 -22 q8 -10 -2 -22" stroke="#E8E2D6" stroke-width="3" fill="none" filter="url(#pr-b3)"/><path d="M893 480 q-8 -12 2 -22 q8 -10 -2 -20" stroke="#E8E2D6" stroke-width="2.4" fill="none" filter="url(#pr-b3)"/></g>
</g>

<!-- envelope: contact -->
<g class="obj {{h.contact}}">
  <path d="M910 524 L996 524 L1000 532 L906 532 Z" fill="#000" opacity="0.4" filter="url(#pr-b3)"/>
  <g transform="rotate(-6 952 508)">
    <rect x="912" y="488" width="80" height="42" rx="2" fill="#EFE7D6"/>
    <path d="M912 488 L952 512 L992 488" stroke="#BDB39E" stroke-width="1.5" fill="none"/>
    <path d="M912 530 L944 506 M992 530 L960 506" stroke="#D2C8B2" stroke-width="1.2"/>
    <circle cx="952" cy="512" r="7" fill="url(#pr-seal)"/>
  </g>
</g>

<!-- modern task lamp -->
<g>
  <ellipse cx="500" cy="520" rx="34" ry="5" fill="#000" opacity="0.4" filter="url(#pr-b3)"/>
  <path d="M470 520 Q500 508 530 520 Z" fill="url(#pr-matte)"/>
  <path d="M500 514 L476 440" stroke="#151618" stroke-width="5" stroke-linecap="round"/>
  <path d="M476 440 L536 404" stroke="#151618" stroke-width="5" stroke-linecap="round"/>
  <circle cx="476" cy="440" r="5" fill="#2A2C30"/><circle cx="476" cy="440" r="2" fill="#8A8E94"/>
  <g transform="rotate(28 548 410)"><rect x="528" y="400" width="58" height="20" rx="10" fill="url(#pr-matte)"/><rect x="534" y="416" width="46" height="4" rx="2" fill="#FFE8B6" opacity="{{lampOn}}"/></g>
  <circle cx="536" cy="404" r="4.5" fill="#2A2C30"/>
</g>

<!-- office chair: mesh back -->
<g>
  <ellipse cx="720" cy="884" rx="150" ry="14" fill="#000" opacity="0.45" filter="url(#pr-b8)"/>
  <g stroke="#17181B" stroke-width="10" stroke-linecap="round"><path d="M720 850 L590 878 M720 850 L850 878 M720 850 L660 894 M720 850 L780 894"/></g>
  <g fill="#1F2023"><circle cx="590" cy="880" r="9"/><circle cx="850" cy="880" r="9"/><circle cx="660" cy="894" r="9"/><circle cx="780" cy="894" r="9"/></g>
  <rect x="712" y="790" width="16" height="62" fill="url(#pr-chrome)"/>
  <path d="M624 772 Q720 790 816 772 L812 796 Q720 812 628 796 Z" fill="#1B1C1F"/>
  <path d="M650 560 Q720 540 790 560 Q808 640 796 740 Q720 768 644 740 Q632 640 650 560 Z" fill="url(#pr-mesh)"/>
  <path d="M650 560 Q720 540 790 560 Q808 640 796 740 Q720 768 644 740 Q632 640 650 560 Z" fill="none" stroke="#141517" stroke-width="9"/>
  <path d="M648 672 Q720 690 794 672" stroke="#141517" stroke-width="12" fill="none"/>
  <path d="M664 566 Q720 552 776 566" stroke="#6A6E75" stroke-width="2" fill="none" opacity="0.6"/>
  <rect x="610" y="700" width="16" height="70" rx="6" fill="#141517"/><rect x="814" y="700" width="16" height="70" rx="6" fill="#141517"/>
  <rect x="604" y="694" width="34" height="10" rx="5" fill="#26282C"/><rect x="802" y="694" width="34" height="10" rx="5" fill="#26282C"/>
</g>

<!-- filing cabinet: the lab -->
<g class="obj {{h.lab}}">
  <ellipse cx="1245" cy="872" rx="120" ry="12" fill="#000" opacity="0.5" filter="url(#pr-b8)"/>
  <rect x="1160" y="560" width="170" height="310" fill="url(#pr-steel)"/>
  <rect x="1160" y="560" width="170" height="310" fill="#000" filter="url(#pr-brushed)"/>
  <rect x="1154" y="552" width="182" height="10" rx="2" fill="url(#pr-drawer)"/><rect x="1154" y="552" width="182" height="1.5" fill="#E9ECEF"/>
  __DRAWERS__
  <rect x="1160" y="864" width="170" height="6" fill="#4A5058"/>
  <!-- succulent on top -->
  <path d="M1290 552 L1293 530 L1319 530 L1322 552 Z" fill="#F2F1ED"/><path d="M1290 552 L1293 530 L1319 530 L1322 552 Z" fill="url(#pr-book)" opacity="0.5"/>
  <g fill="#7FA38A"><ellipse cx="1306" cy="524" rx="6" ry="10"/><ellipse cx="1298" cy="526" rx="5" ry="9" transform="rotate(-30 1298 526)"/><ellipse cx="1314" cy="526" rx="5" ry="9" transform="rotate(30 1314 526)"/></g>
  <g fill="#9CC0A6"><ellipse cx="1306" cy="522" rx="2.5" ry="6"/></g>
</g>

<!-- room light from lamp -->
<g opacity="{{lampOn}}" style="transition:opacity .5s">
  <rect width="1440" height="900" fill="url(#pr-roomlight)" style="mix-blend-mode:screen"/>
</g>
<!-- night -->
<g opacity="{{lampOff}}" style="transition:opacity .5s">
  <rect width="1440" height="900" fill="#03050C" opacity="0.6" mask="url(#pr-dimmask)"/>
  <path d="M178 442 L522 442 L760 900 L-40 900 Z" fill="#7C8CC9" opacity="0.07" filter="url(#pr-b16)"/>
</g>
<rect width="1440" height="900" fill="url(#pr-vignette)"/>
<rect width="1440" height="900" filter="url(#pr-grain)" style="mix-blend-mode:overlay"/>
</svg>"""

CV = [("Cater2.me", "Cofounder & Co-CEO · 2010–25"), ("Onbrane", "Chairman · 2021–"), ("Rep’d", "Advisor & Mentor · 2021–"),
      ("The Azure", "Board Treasurer · 2023–"), ("Oliver Wyman", "Engagement Manager · 2006–10")]


def cvrows():
    out = []
    y = 422
    for a, b in CV:
        out.append(f'<path d="M602 {y-8} H838" stroke="#E2DED4" stroke-width="0.8"/>')
        out.append(f'<text x="602" y="{y+2}" font-family="Inter" font-weight="700" font-size="8.6" fill="#16161A">{a}</text>')
        out.append(f'<text x="838" y="{y+2}" text-anchor="end" font-family="Inter" font-size="8" fill="#5A574F">{b}</text>')
        y += 15
    out.append(f'<rect x="602" y="{y-4}" width="70" height="13" rx="6.5" fill="#16161A"/><text x="637" y="{y+4.6}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="7" fill="#F7F5F0">Download résumé</text>')
    return "".join(out)


def battens():
    out = []
    for x in range(30, 1440, 96):
        out.append(f'<rect x="{x}" y="450" width="16" height="190" fill="url(#pr-batten)"/><rect x="{x+16}" y="450" width="5" height="190" fill="#000" opacity="0.12"/>')
    return "".join(out)


def drawers():
    labels = ["THE LAB", "TIMER · PONG", "WHITEBOARD", "PIZZA PARTY"]
    out = []
    for i, lab in enumerate(labels):
        y = 566 + i * 74
        out.append(f'<rect x="1168" y="{y}" width="154" height="68" rx="2" fill="url(#pr-drawer)"/>')
        out.append(f'<rect x="1168" y="{y}" width="154" height="68" rx="2" fill="#000" filter="url(#pr-brushed)"/>')
        out.append(f'<rect x="1168" y="{y}" width="154" height="1.5" fill="#E6E9EC"/><rect x="1168" y="{y+66.5}" width="154" height="1.5" fill="#4C535B"/>')
        out.append(f'<rect x="1213" y="{y+12}" width="64" height="16" rx="1.5" fill="url(#pr-chrome)"/><rect x="1216" y="{y+14.5}" width="58" height="11" fill="#F7F5EE"/>')
        out.append(f'<text x="1245" y="{y+23}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="{7.5 if len(lab) > 8 else 8.5}" letter-spacing="0.6" fill="#1F2226">{lab}</text>')
        out.append(f'<rect x="1215" y="{y+38}" width="60" height="12" rx="6" fill="#4C535B"/><rect x="1215" y="{y+38}" width="60" height="7" rx="3.5" fill="url(#pr-chrome)"/>')
    return "".join(out)


def scene():
    return (SCENE.replace("__SKY__", skyline()).replace("__BOOKS2__", books_row(1096, 1360, 310, 62, 86))
            .replace("__NOTEBOOKS__", notebooks()).replace("__CVROWS__", cvrows()).replace("__BATTENS__", battens())
            .replace("__DRAWERS__", drawers()))


CSS = CSS1


def panel():
    from photoreal_v1 import panel as p1
    s = p1()
    sections = """<sc-if value="{{p.hasSections}}" hint-placeholder-val="{{ false }}">
          <div style="display:flex;flex-direction:column;gap:26px">
            <sc-for list="{{p.sections}}" as="sec" hint-placeholder-count="2">
              <div style="display:flex;flex-direction:column">
                <div style="font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:{{p.glow}};padding-bottom:10px">{{sec.h}}</div>
                <sc-for list="{{sec.rows}}" as="br" hint-placeholder-count="3">
                  <div style="padding:14px 0;border-top:1px solid rgba(255,236,206,0.12);display:flex;justify-content:space-between;gap:16px">
                    <span style="font-family:Newsreader,Georgia,serif;font-size:19px;line-height:1.2">{{br.a}}</span>
                    <span style="font-size:14px;color:#B9B0A0;text-align:right">{{br.b}}</span>
                  </div>
                </sc-for>
              </div>
            </sc-for>
          </div>
        </sc-if>
        <div style="display:flex;flex-direction:column">"""
    return s.replace('<div style="display:flex;flex-direction:column">\n          <sc-for list="{{p.rows}}"', sections + '\n          <sc-for list="{{p.rows}}"', 1)


def build():
    body = f"""<div style="position:relative;width:1440px;height:900px;overflow:hidden;font-family:Inter,system-ui,sans-serif;background:#0B0A09">
{scene()}
<div data-picture-slot style="position:absolute;left:1203px;top:123px;width:62px;height:72px;background:#D9D6CE;color:#6B675F;font:500 9px Inter,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center">Headshot</div>
<div style="position:absolute;left:1203px;top:123px;width:62px;height:72px;background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,0) 45%),radial-gradient(circle at 30% 20%,rgba(255,200,140,.10),rgba(0,0,0,.18));pointer-events:none"></div>
<div style="position:absolute;left:1203px;top:123px;width:62px;height:72px;background:#03050C;opacity:{{{{lampOff}}}};transition:opacity .5s;pointer-events:none;mix-blend-mode:multiply"></div>

<sc-for list="{{{{spots}}}}" as="s" hint-placeholder-count="11">
  <button class="hot" style="left:{{{{s.x}}}}px;top:{{{{s.y}}}}px;width:{{{{s.w}}}}px;height:{{{{s.h}}}}px" onClick="{{{{s.pick}}}}" onMouseEnter="{{{{s.enter}}}}" onMouseLeave="{{{{leave}}}}" onFocus="{{{{s.enter}}}}" onBlur="{{{{leave}}}}" aria-label="{{{{s.label}}}}"><span class="dot" style="left:{{{{s.dl}}}}px;top:{{{{s.dt}}}}px"></span><span class="tag" style="left:{{{{s.dl}}}}px;top:{{{{s.dt}}}}px">{{{{s.label}}}}</span></button>
</sc-for>

<div style="position:absolute;left:40px;bottom:40px;width:420px;box-sizing:border-box;background:rgba(16,16,18,0.58);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid rgba(255,255,255,0.16);border-radius:22px;padding:28px 30px;color:#F6F4EF;display:flex;flex-direction:column;gap:12px;box-shadow:0 30px 80px rgba(0,0,0,0.45)">
  <div style="font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#E9C88E">alexlorton.com</div>
  <h1 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:40px;line-height:1.02;letter-spacing:-0.01em">Hi, I’m Alex.</h1>
  <p style="margin:0;font-size:15px;line-height:1.6;color:#D9D6CF">Operator, investor and marathoner in New York. Take a look around: every glowing point opens up.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">
    <button onClick="{{{{openContact}}}}" style="height:46px;padding:0 20px;border:0;border-radius:999px;background:#F6F4EF;color:#16161A;font:600 14px Inter,sans-serif;cursor:pointer">Say hello</button>
    <a href="#" style="height:46px;box-sizing:border-box;display:inline-flex;align-items:center;padding:0 20px;border:1px solid rgba(246,244,239,0.35);border-radius:999px;text-decoration:none;font-size:14px;font-weight:500;color:#F6F4EF">Browse as a list</a>
  </div>
</div>
<div style="position:absolute;top:30px;right:36px;color:#D9D6CF;font-size:13px;letter-spacing:0.02em">{{{{lampHint}}}}</div>
{panel()}
</div>"""
    fonts = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&amp;family=Inter:wght@400;500;600;700;800&amp;family=Caveat:wght@600&amp;display=swap"
    return page("The Study — photo-real, modern", fonts, CSS, body, logic(SPOTS, blurbs=BLURBS))


if __name__ == "__main__":
    import sys
    open(sys.argv[1], "w").write(build())
