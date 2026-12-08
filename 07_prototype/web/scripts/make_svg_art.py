# Generated first-party SVG art for Tidebound Fortune.
# Run: python scripts/make_svg_art.py
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "art"
OUT.mkdir(parents=True, exist_ok=True)


def head(w=1024, h=1024, defs="", body=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f"<defs>{defs}</defs>{body}</svg>"
    )


# ----------------------------------------------------------------------
# Ocean
# ----------------------------------------------------------------------
def make_ocean():
    defs = """
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a8aa8"/><stop offset="0.45" stop-color="#0d4a6a"/>
      <stop offset="1" stop-color="#071e34"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.3" cy="0.2" r="0.6">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.65"/>
      <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfeef7" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#cfeef7" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#cfeef7" stop-opacity="0"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="22"/></filter>
    """
    body = """
    <rect width="1024" height="1024" fill="url(#sea)"/>
    <rect width="1024" height="1024" fill="url(#sun)"/>
    <g opacity="0.35" fill="#0b334e">
      <path d="M-40 760 Q160 690 360 740 Q560 790 760 730 Q900 690 1060 740 L1060 1024 L-40 1024Z"/>
      <path d="M-40 850 Q180 790 390 840 Q600 890 820 830 Q940 800 1060 840 L1060 1024 L-40 1024Z"/>
    </g>
    <g opacity="0.55">
      <path d="M80 700 Q180 665 280 700 Q380 735 480 700" fill="none" stroke="#8fd8e8" stroke-width="5" stroke-linecap="round"/>
      <path d="M540 780 Q650 740 760 780 Q870 820 980 780" fill="none" stroke="#8fd8e8" stroke-width="4" stroke-linecap="round"/>
      <path d="M180 880 Q300 840 420 880 Q540 920 660 880" fill="none" stroke="#8fd8e8" stroke-width="4" stroke-linecap="round"/>
    </g>
    <!-- distant islands -->
    <g opacity="0.5">
      <path d="M60 650 Q110 590 170 610 Q220 630 260 680 Q160 700 60 650Z" fill="#275a54"/>
      <path d="M760 620 Q820 555 885 580 Q940 605 980 665 Q870 690 760 620Z" fill="#275a54"/>
      <path d="M600 210 Q645 175 690 195 Q725 215 740 250 Q670 260 600 210Z" fill="#2d615a"/>
    </g>
    <!-- coral silhouettes -->
    <g fill="#0b2a3f" opacity="0.9">
      <path d="M20 980 Q40 880 70 860 Q55 930 90 980Z"/>
      <path d="M120 1000 Q130 900 165 870 Q160 940 200 1000Z"/>
      <path d="M850 1010 Q865 900 900 870 Q890 950 930 1010Z"/>
      <path d="M950 1000 Q960 920 990 890 Q985 960 1024 1000Z"/>
    </g>
    <!-- compass -->
    <g opacity="0.18" fill="none" stroke="#ffe9a8" stroke-width="4">
      <circle cx="800" cy="220" r="70"/>
      <circle cx="800" cy="220" r="52"/>
      <path d="M800 160 L812 220 L800 280 L788 220Z"/>
      <path d="M740 220 L800 208 L860 220 L800 232Z"/>
    </g>
    <!-- fog -->
    <g filter="url(#blur)" opacity="0.5">
      <ellipse cx="330" cy="520" rx="300" ry="60" fill="url(#fog)"/>
      <ellipse cx="760" cy="560" rx="260" ry="55" fill="url(#fog)"/>
    </g>
    <!-- bubbles -->
    <g fill="#d8f6ff" opacity="0.35">
      <circle cx="180" cy="760" r="5"/><circle cx="210" cy="820" r="3"/>
      <circle cx="720" cy="700" r="4"/><circle cx="760" cy="760" r="6"/>
      <circle cx="460" cy="900" r="3"/><circle cx="600" cy="950" r="4"/>
    </g>
    <rect width="1024" height="1024" fill="none" stroke="#071a2e" stroke-width="40" opacity="0.35"/>
    """
    (OUT / "ocean.svg").write_text(head(defs=defs, body=body), encoding="utf-8")


# ----------------------------------------------------------------------
# Islands
# ----------------------------------------------------------------------
THEMES = {
    "shoals": dict(sky1="#6fb7c8", sky2="#0c3b52", sea1="#1a6f8a", sea2="#082c44",
                   land1="#5a9c63", land2="#2b6044", cliff="#2a4a3f", sand="#d9b97a",
                   sun="#ffe9a8", accent="#ffd166", kind="lighthouse", sunx=780, suny=180),
    "bazaar": dict(sky1="#f2b56b", sky2="#4b2b52", sea1="#1c7f8e", sea2="#0a3348",
                   land1="#7ab55f", land2="#3a6a3f", cliff="#5b3a33", sand="#e8c27a",
                   sun="#ffd166", accent="#e05a4f", kind="market", sunx=220, suny=210),
    "stormglass": dict(sky1="#4b4f7d", sky2="#101627", sea1="#123a52", sea2="#061522",
                       land1="#35545c", land2="#1b3038", cliff="#1a222c", sand="#6f7f86",
                       sun="#bfe8ff", accent="#6fe0ff", kind="storm", sunx=760, suny=170),
    "sunken": dict(sky1="#2a7180", sky2="#0a2233", sea1="#0f4b63", sea2="#061a28",
                   land1="#4b7a70", land2="#24463f", cliff="#1d3a38", sand="#a8b8a8",
                   sun="#c8f5e8", accent="#7ef0d0", kind="archive", sunx=760, suny=190),
    "ember": dict(sky1="#8a3b30", sky2="#1a1016", sea1="#4b1f27", sea2="#170b10",
                  land1="#4a302a", land2="#2a1a18", cliff="#1e1414", sand="#b98254",
                  sun="#ffb25e", accent="#ff7a2f", kind="volcano", sunx=280, suny=180),
    "void": dict(sky1="#3a2a66", sky2="#06060f", sea1="#1b1740", sea2="#070612",
                 land1="#3a3158", land2="#1d1830", cliff="#14101f", sand="#6f6a8a",
                 sun="#d8ccff", accent="#b58cff", kind="void", sunx=720, suny=160),
}


def island_svg(t):
    defs = f"""
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{t['sky1']}"/><stop offset="1" stop-color="{t['sky2']}"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{t['sea1']}"/><stop offset="1" stop-color="{t['sea2']}"/>
    </linearGradient>
    <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{t['land1']}"/><stop offset="1" stop-color="{t['land2']}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.35" r="0.5">
      <stop offset="0" stop-color="{t['accent']}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="{t['accent']}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
    """
    s = ""
    if t["kind"] == "lighthouse":
        s = """
        <g>
          <path d="M600 620 L640 430 L690 430 L700 620Z" fill="#e8e1c8" stroke="#6b4a32" stroke-width="5"/>
          <path d="M628 480 L670 480 L676 560 L624 560Z" fill="#8a5a3a"/>
          <rect x="620" y="398" width="90" height="38" rx="8" fill="#4b3226"/>
          <path d="M638 350 Q665 315 692 350 L682 398 L648 398Z" fill="#ffd166"/>
          <path d="M610 380 L500 300 L520 380Z" fill="#ffe9a8" opacity="0.45"/>
          <path d="M610 380 L500 460 L520 380Z" fill="#ffe9a8" opacity="0.35"/>
          <path d="M250 700 L360 680 L370 710 L260 730Z" fill="#6b4a32"/>
          <path d="M300 690 L310 780 L330 780 L320 690Z" fill="#5a3d2a"/>
          <path d="M360 700 L430 760 L410 775 L340 715Z" fill="#5a3d2a"/>
          <path d="M430 690 Q480 720 500 760 Q450 770 410 740Z" fill="#e8e1c8" opacity="0.75"/>
        </g>
        """
    elif t["kind"] == "market":
        s = """
        <g>
          <path d="M420 610 L610 600 L630 660 L400 670Z" fill="#8a5a3a"/>
          <path d="M430 560 L600 560 L620 610 L410 610Z" fill="#e05a4f"/>
          <path d="M430 560 L470 560 L460 610 L410 610Z" fill="#f7e6c4"/>
          <path d="M520 560 L560 560 L550 610 L510 610Z" fill="#f7e6c4"/>
          <path d="M600 560 L620 610 L580 610Z" fill="#f2c14e"/>
          <rect x="450" y="620" width="35" height="55" fill="#5a3d2a"/>
          <rect x="520" y="620" width="35" height="55" fill="#5a3d2a"/>
          <circle cx="470" cy="545" r="12" fill="#ffd166"/>
          <circle cx="560" cy="545" r="12" fill="#ffd166"/>
          <path d="M470 545 L470 520" stroke="#5a3d2a" stroke-width="3"/>
          <path d="M560 545 L560 520" stroke="#5a3d2a" stroke-width="3"/>
          <path d="M300 690 Q350 670 400 700 L400 720 Q350 700 300 720Z" fill="#7a4b2a"/>
          <path d="M360 680 L370 790 L390 790 L380 680Z" fill="#5a3d2a"/>
        </g>
        """
    elif t["kind"] == "storm":
        s = """
        <g>
          <path d="M390 700 L430 420 L470 700Z" fill="#5f7f8f" opacity="0.9"/>
          <path d="M470 720 L540 360 L600 720Z" fill="#7fe7ff" opacity="0.85"/>
          <path d="M590 720 L640 470 L690 720Z" fill="#5f7f8f" opacity="0.9"/>
          <path d="M525 380 L495 470 L530 460 L500 560" fill="none" stroke="#fff3b0" stroke-width="8" stroke-linejoin="round"/>
          <path d="M470 360 L430 250 L500 300 L540 220 L560 320 L640 270 L600 380Z" fill="#1b2a3a" opacity="0.85"/>
        </g>
        """
    elif t["kind"] == "archive":
        s = """
        <g>
          <path d="M390 660 L390 450 Q510 360 630 450 L630 660Z" fill="#cfd8d0" opacity="0.9"/>
          <path d="M420 660 L420 470 Q510 400 600 470 L600 660Z" fill="#8fa8a0" opacity="0.6"/>
          <path d="M430 490 L590 490 L590 660 L430 660Z" fill="#7ef0d0" opacity="0.12"/>
          <rect x="410" y="650" width="230" height="20" fill="#8fa8a0"/>
          <path d="M350 700 Q380 620 420 620 L420 710Z" fill="#4b7a70"/>
          <path d="M660 700 Q650 610 610 600 L610 710Z" fill="#4b7a70"/>
          <path d="M470 500 L500 500 L500 560 L470 560Z" fill="#7ef0d0" opacity="0.35"/>
          <circle cx="520" cy="530" r="8" fill="#7ef0d0"/>
        </g>
        """
    elif t["kind"] == "volcano":
        s = """
        <g>
          <path d="M300 690 L500 420 L700 690Z" fill="#3a2422"/>
          <path d="M470 470 Q500 520 520 470 Q540 540 560 480 L540 690 L450 690Z" fill="#ff7a2f" opacity="0.85"/>
          <path d="M480 500 Q500 560 520 520" fill="none" stroke="#ffd166" stroke-width="6"/>
          <path d="M430 690 L460 600 L500 640 L530 580 L580 690Z" fill="#2a1a18"/>
          <g fill="#ffb25e" opacity="0.4" filter="url(#soft)">
            <ellipse cx="500" cy="420" rx="90" ry="40"/>
            <ellipse cx="470" cy="360" rx="50" ry="30"/>
          </g>
          <rect x="620" y="600" width="60" height="70" fill="#2a1a18"/>
          <path d="M610 600 L650 560 L690 600Z" fill="#ff7a2f" opacity="0.7"/>
        </g>
        """
    elif t["kind"] == "void":
        s = """
        <g>
          <circle cx="560" cy="520" r="130" fill="none" stroke="#b58cff" stroke-width="10" opacity="0.6"/>
          <circle cx="560" cy="520" r="95" fill="#b58cff" opacity="0.12"/>
          <circle cx="560" cy="520" r="55" fill="#6fe0ff" opacity="0.18"/>
          <path d="M330 650 L390 610 L420 670 L370 700Z" fill="#3a3158"/>
          <path d="M680 590 L740 560 L760 640 L700 660Z" fill="#3a3158"/>
          <path d="M240 760 L300 720 L320 790Z" fill="#3a3158" opacity="0.8"/>
          <path d="M760 760 L820 720 L840 800Z" fill="#3a3158" opacity="0.8"/>
          <g fill="#d8ccff">
            <circle cx="260" cy="240" r="3"/><circle cx="340" cy="180" r="2"/>
            <circle cx="760" cy="300" r="3"/><circle cx="840" cy="200" r="2"/>
            <circle cx="700" cy="120" r="2"/><circle cx="420" cy="260" r="2"/>
          </g>
        </g>
        """
    body = f"""
    <rect width="1024" height="1024" fill="url(#sky)"/>
    <rect width="1024" height="1024" fill="url(#glow)"/>
    <circle cx="{t['sunx']}" cy="{t['suny']}" r="95" fill="{t['sun']}" opacity="0.55"/>
    <g opacity="0.35" fill="#ffffff">
      <path d="M120 250 Q220 200 320 250 Q220 270 120 250Z"/>
      <path d="M640 300 Q720 260 800 300 Q720 320 640 300Z"/>
    </g>
    <path d="M0 610 Q180 570 360 600 Q540 630 720 590 Q880 555 1024 600 L1024 1024 L0 1024Z" fill="url(#sea)"/>
    <g opacity="0.35" fill="#0b2a3f">
      <path d="M-20 740 Q80 690 190 710 Q120 760 40 780Z"/>
      <path d="M850 720 Q920 680 1020 700 L1020 790 Q920 760 850 720Z"/>
    </g>
    <ellipse cx="512" cy="690" rx="330" ry="210" fill="#061a2a" opacity="0.45"/>
    <path d="M210 650 C270 500 430 455 545 480 C710 515 810 590 790 690 C770 795 610 840 470 805 C330 770 200 745 210 650Z" fill="url(#land)"/>
    <path d="M230 690 C300 640 420 620 520 640 C650 665 760 710 780 760 C700 820 560 845 450 815 C340 785 250 760 230 690Z" fill="{t['cliff']}" opacity="0.75"/>
    <path d="M230 660 C320 620 430 615 530 635 C650 660 740 695 775 730 C690 760 560 770 460 745 C350 718 270 700 230 660Z" fill="{t['sand']}" opacity="0.45"/>
    {s}
    <g opacity="0.45" fill="#d8f6ff">
      <path d="M60 900 Q160 870 260 900 Q160 925 60 900Z"/>
      <path d="M700 930 Q820 895 940 930 Q820 960 700 930Z"/>
    </g>
    <rect width="1024" height="1024" fill="none" stroke="#04101e" stroke-width="46" opacity="0.22"/>
    """
    return head(defs=defs, body=body)


# ----------------------------------------------------------------------
# Scenes
# ----------------------------------------------------------------------
def scene_svg(kind):
    bg = {
        "story": ("#2a2118", "#0b0907"),
        "monster": ("#123a52", "#050b12"),
        "shop": ("#3a2a1f", "#0c0806"),
        "shrine": ("#143f4a", "#06151c"),
        "treasure": ("#4a3318", "#0d0805"),
        "finish": ("#4a2f5d", "#0b0712"),
        "boon": ("#123c4a", "#060b16"),
    }[kind]
    defs = f"""
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.38" r="0.45">
      <stop offset="0" stop-color="#ffd166" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
    </radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
    """
    body = '<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#halo)"/>'
    if kind == "monster":
        body += """
        <ellipse cx="520" cy="520" rx="250" ry="190" fill="#061018" opacity="0.9"/>
        <ellipse cx="520" cy="430" rx="120" ry="60" fill="#0a1a22"/>
        <circle cx="470" cy="420" r="18" fill="#ff5b5b"/>
        <circle cx="570" cy="420" r="18" fill="#ff5b5b"/>
        <path d="M400 560 Q330 700 240 760 Q360 760 430 640" fill="#0a1a22"/>
        <path d="M640 560 Q720 700 820 750 Q690 760 620 640" fill="#0a1a22"/>
        <path d="M470 520 Q520 580 570 520" fill="none" stroke="#ff5b5b" stroke-width="6" opacity="0.5"/>
        <path d="M120 780 L300 700 L330 760 L160 840Z" fill="#050a10"/>
        <rect x="120" y="760" width="220" height="18" fill="#3a2a1f"/>
        <path d="M120 760 L100 700 L140 700 L160 760Z" fill="#3a2a1f"/>
        """
    elif kind == "shop":
        body += """
        <path d="M180 760 Q260 700 520 700 Q780 700 860 760 Q760 840 520 850 Q280 840 180 760Z" fill="#5a3d2a"/>
        <path d="M240 690 L790 690 L740 760 L290 760Z" fill="#e05a4f"/>
        <path d="M240 690 L340 690 L320 760 L290 760Z" fill="#f7e6c4"/>
        <path d="M440 690 L540 690 L520 760 L430 760Z" fill="#f7e6c4"/>
        <path d="M640 690 L740 690 L720 760 L630 760Z" fill="#f7e6c4"/>
        <rect x="320" y="760" width="60" height="70" fill="#3a2a1f"/>
        <rect x="620" y="760" width="60" height="70" fill="#3a2a1f"/>
        <circle cx="300" cy="660" r="16" fill="#ffd166"/>
        <circle cx="720" cy="660" r="16" fill="#ffd166"/>
        <path d="M300 660 L300 610 M720 660 L720 610" stroke="#3a2a1f" stroke-width="4"/>
        <g opacity="0.7" fill="#ffd166">
          <circle cx="380" cy="800" r="10"/><circle cx="410" cy="815" r="8"/><circle cx="450" cy="800" r="9"/>
        </g>
        """
    elif kind == "shrine":
        body += """
        <circle cx="512" cy="300" r="100" fill="#d8f6ff" opacity="0.8"/>
        <path d="M180 760 Q300 700 512 700 Q724 700 844 760 Q720 830 512 830 Q304 830 180 760Z" fill="#0a3340" opacity="0.8"/>
        <rect x="360" y="420" width="34" height="260" fill="#8a6a4a"/>
        <rect x="630" y="420" width="34" height="260" fill="#8a6a4a"/>
        <rect x="300" y="400" width="424" height="30" fill="#a8794f"/>
        <rect x="330" y="470" width="364" height="20" fill="#8a6a4a"/>
        <path d="M512 500 L512 760" stroke="#7ef0d0" stroke-width="10" opacity="0.5"/>
        <g fill="#7ef0d0" opacity="0.6">
          <circle cx="470" cy="600" r="8"/><circle cx="550" cy="650" r="6"/><circle cx="500" cy="700" r="5"/>
        </g>
        """
    elif kind == "treasure":
        body += """
        <ellipse cx="512" cy="700" rx="260" ry="100" fill="#1a1008" opacity="0.8"/>
        <path d="M360 560 Q512 500 664 560 L664 720 Q512 780 360 720Z" fill="#7a4b2a"/>
        <path d="M360 560 Q512 610 664 560 L664 620 Q512 670 360 620Z" fill="#a86a3a"/>
        <rect x="500" y="610" width="24" height="46" rx="6" fill="#ffd166"/>
        <g fill="#ffd166">
          <circle cx="420" cy="720" r="18"/><circle cx="470" cy="742" r="14"/><circle cx="560" cy="730" r="17"/>
          <circle cx="610" cy="710" r="12"/><circle cx="520" cy="760" r="10"/>
        </g>
        <g fill="#ffe9a8" opacity="0.35" filter="url(#blur)">
          <circle cx="512" cy="640" r="130"/>
        </g>
        """
    elif kind == "story":
        body += """
        <rect x="0" y="700" width="1024" height="324" fill="#3a2a1f"/>
        <path d="M170 650 Q300 560 470 610 L470 760 Q300 720 170 780Z" fill="#e8d8b8"/>
        <path d="M470 610 Q640 560 820 640 L820 800 Q640 730 470 760Z" fill="#f2e6c8"/>
        <path d="M250 670 Q360 620 440 650 M250 710 Q360 660 440 690 M250 750 Q360 700 440 730" stroke="#8a7a5a" stroke-width="5" fill="none"/>
        <circle cx="730" cy="650" r="48" fill="#2a2118" stroke="#ffd166" stroke-width="6"/>
        <path d="M730 610 L730 650 L758 668" stroke="#ffd166" stroke-width="5" fill="none"/>
        <path d="M120 760 L190 700 L240 760Z" fill="#4a3318"/>
        <circle cx="180" cy="730" r="22" fill="#ffd166" opacity="0.8"/>
        """
    elif kind == "boon":
        body += """
        <circle cx="512" cy="300" r="170" fill="#7ef0d0" opacity="0.08"/>
        <circle cx="512" cy="300" r="96" fill="#d8f6ff" opacity="0.78"/>
        <circle cx="540" cy="282" r="86" fill="#123c4a" opacity="0.55"/>
        <g fill="#d8f6ff">
          <circle cx="220" cy="180" r="4"/><circle cx="300" cy="260" r="3"/>
          <circle cx="760" cy="200" r="4"/><circle cx="820" cy="300" r="3"/>
          <circle cx="660" cy="140" r="3"/><circle cx="180" cy="330" r="2"/>
          <circle cx="860" cy="140" r="2"/>
        </g>
        <g stroke="#7ef0d0" stroke-width="2" opacity="0.4" fill="none">
          <path d="M220 180 L300 260 L360 220"/>
          <path d="M660 140 L760 200 L820 300"/>
          <path d="M300 260 L420 360"/>
        </g>
        <g transform="translate(380 430) rotate(-10)">
          <rect width="104" height="148" rx="10" fill="#0b2e3a" stroke="#7ef0d0" stroke-width="3"/>
          <path d="M24 40 L80 40 M24 62 L70 62 M24 84 L80 84" stroke="#7ef0d0" stroke-width="4" opacity="0.5"/>
          <circle cx="52" cy="116" r="12" fill="#7ef0d0" opacity="0.7"/>
        </g>
        <g transform="translate(520 440) rotate(8)">
          <rect width="104" height="148" rx="10" fill="#0b2e3a" stroke="#ffd166" stroke-width="3"/>
          <path d="M24 40 L80 40 M24 62 L70 62 M24 84 L80 84" stroke="#ffd166" stroke-width="4" opacity="0.5"/>
          <path d="M36 116 L52 132 L70 100" stroke="#ffd166" stroke-width="5" fill="none"/>
        </g>
        <path d="M0 800 Q180 760 360 790 Q560 820 760 780 Q900 755 1024 790 L1024 1024 L0 1024Z" fill="#061a28" opacity="0.8"/>
        <g opacity="0.45">
          <path d="M80 860 Q180 830 280 860 Q180 885 80 860Z" fill="#d8f6ff"/>
          <path d="M720 890 Q830 860 940 890 Q830 915 720 890Z" fill="#d8f6ff"/>
        </g>
        """
    elif kind == "finish":
        body += """
        <circle cx="512" cy="360" r="150" fill="#ffb25e" opacity="0.5"/>
        <path d="M220 760 Q340 690 512 690 Q684 690 804 760 Q680 830 512 830 Q344 830 220 760Z" fill="#1b0e24" opacity="0.85"/>
        <path d="M470 700 L500 330 L540 330 L570 700Z" fill="#e8e1c8"/>
        <path d="M486 330 L554 330 L540 270 L500 270Z" fill="#ffd166"/>
        <path d="M540 300 L860 160 L860 260Z" fill="#ffe9a8" opacity="0.35"/>
        <path d="M100 760 L300 690 L330 730 L140 810Z" fill="#1b0e24"/>
        <rect x="300" y="690" width="30" height="90" fill="#1b0e24"/>
        """
    body += '<rect width="1024" height="1024" fill="none" stroke="#05060a" stroke-width="60" opacity="0.35"/>'
    return head(defs=defs, body=body)


# ----------------------------------------------------------------------
# Crew portraits (256x256)
# ----------------------------------------------------------------------
CREW = [
    ("marlow", "#2f7d7a", "#3b2a22", "#f1c27d", "#ffd166", "tricorn", False, False),
    ("sable", "#5a3a7a", "#2a1a1a", "#c68642", "#ffd166", "scarf", False, False),
    ("iona", "#2d5f9a", "#7a4a2a", "#f1c27d", "#7ef0d0", "wave", False, False),
    ("brann", "#4a5a3a", "#6a6a6a", "#c68642", "#e05a4f", "beard", True, False),
    ("pip", "#9a6a2f", "#8a4a1a", "#f1c27d", "#ffd166", "cap", False, False),
    ("vesk", "#3a6a4a", "#3b2a22", "#c68642", "#7ef0d0", "hood", False, True),
    ("nyra", "#2a7a8a", "#1a3a4a", "#c68642", "#7ef0d0", "goggles", False, True),
    ("orin", "#6a5a8a", "#4a3a2a", "#f1c27d", "#ffd166", "glasses", False, True),
    ("tavi", "#a85a3a", "#2a1a1a", "#8a5a3a", "#ffd166", "chef", True, False),
]


def crew_svg(name, coat, hair, skin, accent, hat, beard, glasses):
    defs = f"""
    <radialGradient id="bg" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="{accent}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#07182c"/>
    </radialGradient>
    """
    body = f"""
    <rect width="256" height="256" rx="128" fill="url(#bg)"/>
    <circle cx="128" cy="128" r="118" fill="none" stroke="{accent}" stroke-width="3" opacity="0.4"/>
    <path d="M42 256 Q52 178 128 178 Q204 178 214 256Z" fill="{coat}"/>
    <path d="M86 186 Q128 206 170 186 L178 256 L78 256Z" fill="#0d2338" opacity="0.55"/>
    <rect x="112" y="148" width="32" height="42" rx="12" fill="{skin}"/>
    <ellipse cx="128" cy="118" rx="50" ry="56" fill="{skin}"/>
    <path d="M78 112 Q84 52 128 50 Q172 52 178 112 Q150 84 128 86 Q106 84 78 112Z" fill="{hair}"/>
    <circle cx="108" cy="118" r="5" fill="#101820"/>
    <circle cx="148" cy="118" r="5" fill="#101820"/>
    <path d="M114 146 Q128 154 142 146" fill="none" stroke="#7a3a2a" stroke-width="4" stroke-linecap="round"/>
    """
    if beard:
        body += f'<path d="M88 138 Q96 190 128 194 Q160 190 168 138 Q150 170 128 168 Q106 170 88 138Z" fill="{hair}" opacity="0.9"/>'
    if hat == "tricorn":
        body += f'<path d="M66 78 Q128 40 190 78 Q170 96 128 88 Q86 96 66 78Z" fill="#1c2a38"/><path d="M82 74 Q128 52 174 74" stroke="{accent}" stroke-width="4" fill="none"/>'
    elif hat == "scarf":
        body += f'<path d="M78 86 Q128 66 178 86 Q160 104 128 98 Q96 104 78 86Z" fill="{accent}"/><path d="M170 92 L196 140 L178 146 L154 104Z" fill="{accent}" opacity="0.8"/>'
    elif hat == "wave":
        body += f'<path d="M76 84 Q100 64 128 72 Q156 64 180 84 Q158 98 128 90 Q98 98 76 84Z" fill="#7ef0d0" opacity="0.8"/>'
    elif hat == "cap":
        body += f'<path d="M76 88 Q128 52 180 88 L180 102 Q128 78 76 102Z" fill="#e05a4f"/><circle cx="128" cy="62" r="10" fill="#e05a4f"/>'
    elif hat == "hood":
        body += f'<path d="M70 110 Q74 40 128 38 Q182 40 186 110 Q166 76 128 74 Q90 76 70 110Z" fill="{coat}" opacity="0.9"/>'
    elif hat == "goggles":
        body += f'<rect x="92" y="108" width="72" height="22" rx="10" fill="#0d2338" opacity="0.8"/><circle cx="108" cy="118" r="10" fill="#7ef0d0" opacity="0.8"/><circle cx="148" cy="118" r="10" fill="#7ef0d0" opacity="0.8"/>'
    elif hat == "glasses":
        body += f'<circle cx="108" cy="118" r="14" fill="none" stroke="{accent}" stroke-width="3"/><circle cx="148" cy="118" r="14" fill="none" stroke="{accent}" stroke-width="3"/><path d="M122 118 L134 118" stroke="{accent}" stroke-width="3"/>'
    elif hat == "chef":
        body += f'<path d="M78 82 Q78 46 106 52 Q112 30 128 36 Q144 30 150 52 Q178 46 178 82 L170 96 L86 96Z" fill="#f7f3e8"/><rect x="86" y="94" width="84" height="14" fill="#f7f3e8"/>'
    if glasses and hat not in ("goggles", "glasses"):
        body += f'<circle cx="108" cy="118" r="14" fill="none" stroke="{accent}" stroke-width="3"/><circle cx="148" cy="118" r="14" fill="none" stroke="{accent}" stroke-width="3"/><path d="M122 118 L134 118" stroke="{accent}" stroke-width="3"/>'
    return head(256, 256, defs=defs, body=body)


# ----------------------------------------------------------------------
# UI icons (64x64, transparent)
# ----------------------------------------------------------------------
def icon_svg(kind):
    defs = """
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#d99a2b"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a86a3a"/><stop offset="1" stop-color="#6b3f22"/>
    </linearGradient>
    <linearGradient id="ice" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#bff4ff"/><stop offset="0.5" stop-color="#5fd0f0"/>
      <stop offset="1" stop-color="#2f6fd0"/>
    </linearGradient>
    """
    body = ""
    if kind == "chest":
        body = """
        <path d="M10 26 Q10 16 20 16 L44 16 Q54 16 54 26 L54 32 L10 32Z" fill="url(#wood)" stroke="#3a2114" stroke-width="3"/>
        <path d="M8 32 L56 32 L56 52 Q56 56 52 56 L12 56 Q8 56 8 52Z" fill="url(#wood)" stroke="#3a2114" stroke-width="3"/>
        <rect x="26" y="14" width="12" height="42" fill="url(#gold)" opacity="0.85"/>
        <rect x="8" y="32" width="48" height="6" fill="url(#gold)"/>
        <rect x="27" y="36" width="10" height="13" rx="4" fill="#ffe9a8" stroke="#8a5a1a" stroke-width="2"/>
        <circle cx="32" cy="42" r="2.4" fill="#5a3a12"/>
        <path d="M12 22 Q16 18 22 18" stroke="#ffd166" stroke-width="2" fill="none" opacity="0.6"/>
        """
    elif kind == "dice":
        body = """
        <rect x="10" y="10" width="44" height="44" rx="10" fill="#f4ead2" stroke="#7a5a32" stroke-width="3"/>
        <rect x="14" y="14" width="36" height="36" rx="7" fill="none" stroke="#c9a86a" stroke-width="2" opacity="0.6"/>
        <circle cx="23" cy="23" r="4" fill="#2a1a12"/>
        <circle cx="41" cy="23" r="4" fill="#2a1a12"/>
        <circle cx="32" cy="32" r="4" fill="#2a1a12"/>
        <circle cx="23" cy="41" r="4" fill="#2a1a12"/>
        <circle cx="41" cy="41" r="4" fill="#2a1a12"/>
        """
    elif kind == "gem":
        body = """
        <path d="M18 14 L46 14 L56 28 L32 56 L8 28Z" fill="url(#ice)" stroke="#1d4a8a" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18 14 L24 28 L8 28Z" fill="#dff8ff" opacity="0.7"/>
        <path d="M46 14 L40 28 L56 28Z" fill="#8fe0ff" opacity="0.7"/>
        <path d="M18 14 L32 56 L46 14Z" fill="#ffffff" opacity="0.18"/>
        <path d="M8 28 L56 28" stroke="#e8fbff" stroke-width="2" opacity="0.7"/>
        <path d="M24 28 L32 56 L40 28Z" fill="#ffffff" opacity="0.22"/>
        """
    elif kind == "crown":
        body = """
        <path d="M8 46 L12 20 L24 32 L32 14 L40 32 L52 20 L56 46Z" fill="url(#gold)" stroke="#8a5a1a" stroke-width="3" stroke-linejoin="round"/>
        <rect x="8" y="46" width="48" height="10" rx="3" fill="url(#gold)" stroke="#8a5a1a" stroke-width="3"/>
        <circle cx="18" cy="49" r="2.5" fill="#e05a4f"/>
        <circle cx="32" cy="49" r="2.5" fill="#2f8fd0"/>
        <circle cx="46" cy="49" r="2.5" fill="#4aa86a"/>
        <circle cx="12" cy="20" r="3" fill="#ffe9a8"/>
        <circle cx="32" cy="14" r="3" fill="#ffe9a8"/>
        <circle cx="52" cy="20" r="3" fill="#ffe9a8"/>
        """
    elif kind == "ship":
        body = """
        <path d="M12 48 Q20 58 32 58 Q44 58 52 48 L46 44 L18 44Z" fill="url(#wood)" stroke="#3a2114" stroke-width="3" stroke-linejoin="round"/>
        <path d="M32 8 L32 44" stroke="#6b4a32" stroke-width="3"/>
        <path d="M34 12 Q48 22 34 32Z" fill="#f7f3e8" stroke="#c9a86a" stroke-width="2"/>
        <path d="M30 16 Q18 24 30 34Z" fill="#ffe9a8" stroke="#c9a86a" stroke-width="2"/>
        <path d="M18 44 Q32 40 46 44" stroke="#ffd166" stroke-width="3" fill="none"/>
        <path d="M48 8 L48 16" stroke="#e05a4f" stroke-width="3"/>
        <path d="M48 8 L58 12 L48 16Z" fill="#e05a4f"/>
        """
    elif kind == "event":
        body = """
        <path d="M16 10 L48 10 Q52 10 52 14 L52 50 Q52 54 48 54 L16 54 Q12 54 12 50 L12 14 Q12 10 16 10Z" fill="#f2e6c8" stroke="#7a5a32" stroke-width="3"/>
        <path d="M20 10 Q16 10 16 14 L16 50 Q16 54 20 54" fill="none" stroke="#c9a86a" stroke-width="4"/>
        <path d="M24 22 L44 22 M24 31 L44 31 M24 40 L36 40" stroke="#8a7a5a" stroke-width="3" stroke-linecap="round"/>
        <circle cx="46" cy="44" r="8" fill="#e05a4f"/>
        <path d="M46 40 Q50 44 46 48 Q42 44 46 40Z" fill="#ffe9a8"/>
        """
    elif kind == "beacon":
        body = """
        <path d="M24 54 L28 26 L36 26 L40 54Z" fill="#e8e1c8" stroke="#5a3a22" stroke-width="3"/>
        <path d="M26 42 L38 42 L39 48 L25 48Z" fill="#e05a4f"/>
        <rect x="25" y="18" width="14" height="9" rx="2" fill="#3a2a1f"/>
        <circle cx="32" cy="20" r="4" fill="#ffe9a8"/>
        <path d="M22 18 L6 10 L8 20Z" fill="#ffe9a8" opacity="0.55"/>
        <path d="M42 18 L58 10 L56 20Z" fill="#ffe9a8" opacity="0.55"/>
        <path d="M18 54 L46 54" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/>
        """
    elif kind == "shipyard":
        body = """
        <path d="M8 40 Q18 52 32 52 Q46 52 56 40 L50 36 L14 36Z" fill="url(#wood)" stroke="#3a2114" stroke-width="3"/>
        <path d="M32 10 L32 36" stroke="#6b4a32" stroke-width="4"/>
        <path d="M34 12 Q48 22 34 32Z" fill="#f7f3e8" stroke="#c9a86a" stroke-width="2"/>
        <path d="M14 30 Q24 26 32 30" stroke="#ffd166" stroke-width="3" fill="none"/>
        <path d="M44 8 L52 16 M52 8 L44 16" stroke="#e05a4f" stroke-width="3" stroke-linecap="round"/>
        <path d="M10 56 L54 56" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/>
        """
    elif kind == "market":
        body = """
        <path d="M10 26 L54 26 L48 40 L16 40Z" fill="#e05a4f" stroke="#7a2a22" stroke-width="3"/>
        <path d="M10 26 L22 26 L20 40 L16 40Z" fill="#f7e6c4"/>
        <path d="M26 26 L38 26 L36 40 L28 40Z" fill="#f7e6c4"/>
        <path d="M42 26 L54 26 L48 40 L44 40Z" fill="#f7e6c4"/>
        <rect x="14" y="40" width="36" height="16" fill="#8a5a3a" stroke="#4a2a18" stroke-width="2"/>
        <rect x="26" y="44" width="12" height="12" fill="#5a3a22"/>
        <circle cx="20" cy="20" r="4" fill="#ffd166"/>
        <circle cx="32" cy="18" r="4" fill="#ffd166"/>
        <circle cx="44" cy="20" r="4" fill="#ffd166"/>
        """
    elif kind == "tavern":
        body = """
        <path d="M16 24 L44 24 L44 52 Q44 56 40 56 L20 56 Q16 56 16 52Z" fill="#8a5a3a" stroke="#4a2a18" stroke-width="3"/>
        <path d="M44 30 Q54 30 54 40 Q54 50 44 50" fill="none" stroke="#4a2a18" stroke-width="4"/>
        <path d="M22 32 L38 32 L38 40 L22 40Z" fill="#f7e6c4" opacity="0.9"/>
        <path d="M16 20 Q22 14 28 20 Q34 14 40 20 Q46 14 50 20" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>
        <circle cx="26" cy="47" r="3" fill="#ffd166"/>
        <circle cx="36" cy="47" r="3" fill="#ffd166"/>
        """
    elif kind == "vault":
        body = """
        <path d="M8 24 L32 10 L56 24Z" fill="#e8e1c8" stroke="#5a4a3a" stroke-width="3" stroke-linejoin="round"/>
        <rect x="12" y="24" width="40" height="30" fill="#cfd8d0" stroke="#5a4a3a" stroke-width="3"/>
        <path d="M18 26 L18 52 M26 26 L26 52 M38 26 L38 52 M46 26 L46 52" stroke="#8a9a92" stroke-width="3"/>
        <rect x="10" y="52" width="44" height="6" fill="#8a9a92" stroke="#5a4a3a" stroke-width="2"/>
        <circle cx="32" cy="40" r="7" fill="#ffd166" stroke="#8a5a1a" stroke-width="2"/>
        <path d="M32 36 L32 40 L35 42" stroke="#8a5a1a" stroke-width="2" fill="none"/>
        """
    return head(64, 64, defs=defs, body=body)


def main():
    make_ocean()
    for name, t in THEMES.items():
        (OUT / f"island-{name}.svg").write_text(island_svg(t), encoding="utf-8")
    for kind in ("story", "monster", "shop", "shrine", "treasure", "finish", "boon"):
        (OUT / f"scene-{kind}.svg").write_text(scene_svg(kind), encoding="utf-8")
    for args in CREW:
        (OUT / f"crew-{args[0]}.svg").write_text(crew_svg(*args), encoding="utf-8")
    for kind in ("chest", "dice", "gem", "crown", "ship", "event", "beacon", "shipyard", "market", "tavern", "vault"):
        (OUT / f"icon-{kind}.svg").write_text(icon_svg(kind), encoding="utf-8")
    print("wrote", len(list(OUT.glob('*.svg'))), "SVG files to", OUT)


if __name__ == "__main__":
    main()
