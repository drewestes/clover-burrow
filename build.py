"""Build the GitHub Pages game, or a self-contained HTML copy with --offline."""
import argparse
import base64
import json
import re
from pathlib import Path
import shutil
import subprocess

BASE = Path(__file__).resolve().parent
SRC = BASE / "src"
SCRIPTS = """paint furniture land rooms sim icons ridge neighbors activities extensions
valley music render ui playroom residents outdoors keepsakes picturehouse briar hearth
caverns kitchen intent heavens flight steve ensemble saves fill encore drive roadtrip main""".split()
TRACKS = """porch jig waltz slow galliard chopsticks joy morning kiki maple jimothy
cardinal0 cardinal1 cardinal2 briar lanterns guitar drums bleat jam""".split()
# The short, timing-sensitive calls are always ready, even on a slow connection.
CALLS = {"cardinal0", "cardinal1", "cardinal2", "bleat"}


def encoded(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def concert(offline):
    # Safari can read the playlist directly. Other browsers get the same
    # timings for seeking without a second playlist request or a player library.
    directory = BASE / "docs/media/encore"
    playlist = (directory / "index.m3u8").read_text(encoding="utf-8")
    clips = re.findall(r"#EXTINF:([\d.]+),\n(cap\d+\.mp4)", playlist)
    files = ["init.mp4"] + [name for _, name in clips]
    duration, starts = 0, []
    for seconds, name in clips:
        starts.append(duration)
        duration = round(duration + float(seconds), 3)
    if duration != 180 or not all((directory / name).is_file() for name in files):
        raise ValueError("Incomplete concert in docs/media/encore")
    if offline:
        data = b"".join((directory / name).read_bytes() for name in files)
        return {"url": "data:video/mp4;base64," + base64.b64encode(data).decode("ascii")}
    return {"files": files, "starts": starts, "duration": duration}


def build(offline=False):
    output = BASE / ("dist" if offline else "docs")
    output.mkdir(exist_ok=True)
    if not offline:
        (output / "media").mkdir(exist_ok=True)
        (output / ".nojekyll").touch()
        shutil.copyfile(BASE / "art" / "clover-burrow.png", output / "clover-burrow.png")

    def media(path):
        relative = "media/" + path.name
        shutil.copyfile(path, output / relative)
        return relative

    html = (SRC / "shell.html").read_text(encoding="utf-8")
    html = html.replace('/*WELCOME_STYLE*/', (SRC / 'welcome.css').read_text(encoding='utf-8'))
    html = html.replace('<!--WELCOME_CARD-->', (SRC / 'welcome.html').read_text(encoding='utf-8'))
    html = html.replace('FRAUNCES_DATA', (BASE / 'mountains/fraunces.b64').read_text().strip())
    license_text = (BASE / 'mountains/fraunces-OFL.txt').read_text(encoding='utf-8')
    html = html.replace('FRAUNCES_LICENSE', license_text)
    # The Family button's groundhog, available before the game initializes.
    icon = BASE / "art" / "groundhog.png"
    if offline:
        html = html.replace('href="favicon.png"', 'href="data:image/png;base64,' + encoded(icon) + '"')
    else:
        shutil.copyfile(icon, output / "favicon.png")
    for face, tag in [("text", "TEXTDATA"), ("clover", "CLOVERDATA")]:
        html = html.replace(tag, encoded(SRC / (face + ".woff")))
    font_license = re.sub(r'[ \t]+$', '', (SRC / 'OFL.txt').read_text(encoding='utf-8'), flags=re.M)
    html = html.replace('FONTLICENSE', font_license)
    code = "\n".join((SRC / (name + ".js")).read_text(encoding="utf-8") for name in SCRIPTS)
    for tag, name in [("BEAK_TIMING", "beaks"), ("PIANO_KEYS", "keys")]:
        code = code.replace(f"/*{tag}*/[]", (SRC / "radio" / (name + ".json")).read_text(encoding="utf-8"))
    # Companion files stay out of the initial download on Pages. The offline game
    # carries the exact same trip, music and sound effects inside its single file.
    for tag, filename in [("MOUNTAIN_MUSIC","media/mountain-breeze.mp3"), ("HEARTH_MUSIC","media/homers-hearth.mp3"), ("TOY_MOTOR","media/toy-motor.mp3"), ("PIP_BITE","media/pip-bite.mp3"), ("PIP_SIGH","media/pip-sigh.mp3"), ("PIP_TURN","media/pip-turn.png"), ("SCENERY_PAGE","shenandoah.html")]:
        asset = BASE / "docs" / filename
        if not asset.is_file():
            raise FileNotFoundError(asset)
        if offline:
            data = encoded(asset)
            if filename.endswith(".mp3"):
                data = "data:audio/mpeg;base64," + data
            elif filename.endswith(".png"):
                data = "data:image/png;base64," + data
            code = code.replace("/*" + tag + "*/null", json.dumps(data))
    tapes = []
    for name in TRACKS:
        path = SRC / "radio" / (name + ".mp3")
        # An external recording has a URL field. Inline calls retain their base64 data.
        tapes.append(encoded(path) if offline or name in CALLS else {"url": media(path)})
    code = code.replace("/*INLINE_MIXES*/[]", json.dumps(tapes, separators=(",", ":")))
    code = code.replace("/*CONCERT*/null", json.dumps(concert(offline), separators=(",", ":")))
    for name in ("dust", "ember", "pearl"):
        path = SRC / (name + ".webp")
        url = "data:image/webp;base64," + encoded(path) if offline else media(path)
        code = code.replace("IMAGE_" + name, url)
    subprocess.run(["node", "--check"], input=code.encode("utf-8"), check=True)
    # The cover owns the address, title and icon before and during play.
    # The inner game loads only on Play now, including on a direct visit.
    head = html.split('<style id="design">', 1)[0]
    entry = head + (SRC / 'entry.html').read_text(encoding='utf-8')
    entry = entry.replace('/*DESK_STYLE*/', (SRC / 'entry.css').read_text(encoding='utf-8'))
    script = (SRC / 'entry.js').read_text(encoding='utf-8')
    entry = entry.replace('TEXTDATA', encoded(SRC / 'text.woff'))
    entry = entry.replace('FONTLICENSE', font_license)

    def picture(name):
        path = BASE / 'art' / (name + '.webp')
        return 'data:image/webp;base64,' + encoded(path) if offline else media(path)

    for name in ('workbench-top', 'clover-burrow-twilight'):
        entry = entry.replace('media/' + name + '.webp', picture(name))
    html = html.replace('media/welcome.webp', picture('welcome'))
    if offline:
        # Avoid copying large audio and film data into a frame attribute.
        markup = html.replace('GAMECODE', (SRC / 'inline.js').read_text(encoding='utf-8'))
        embed = ''.join('<script type="application/json" id="' + tag + '">' +
                        json.dumps(text, ensure_ascii=False).replace('<', r'\u003c') + '</script>'
                        for tag, text in [('game-page', markup), ('game-code', code)])
        entry = entry.replace('<!--OFFLINE_GAME-->', embed)
        script = script.replace("frame.src='play.html';",
                                "frame.srcdoc=JSON.parse(byId('game-page').textContent);")
    else:
        html = html.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
        (output / 'play.html').write_text(html.replace('GAMECODE', code), encoding='utf-8')
    subprocess.run(['node', '--check'], input=script.encode('utf-8'), check=True)
    (output / 'index.html').write_text(entry.replace('/*DESK_SCRIPT*/', script), encoding='utf-8')


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="Write one portable dist/index.html")
    build(parser.parse_args().offline)
