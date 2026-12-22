"""Execute au build Cloudflare Pages : telecharge les photos du site d'origine et les convertit en WebP redimensionnes.
Commande de build : pip install pillow && python3 _build/build_images.py"""
import json, os, sys, io, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images")
os.makedirs(OUT, exist_ok=True)
man = json.load(open(os.path.join(ROOT, "_build", "images.json")))

FALLBACK = "https://site-antiquaire-normandie.pages.dev"  # derniere version publiee (contient les originaux copies sous /wp-content/uploads/)
def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (site build)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()
def get(url):
    path = url.split("://", 1)[1].split("/", 1)[1]  # wp-content/uploads/...
    last = None
    for u in (url, FALLBACK + "/" + path):
        try:
            data = fetch(u)
            Image.open(io.BytesIO(data)).verify()  # refuse une page HTML d'erreur
            dst = os.path.join(ROOT, path)  # on republie l'original au meme chemin que l'ancien site (SEO images)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, "wb").write(data)
            return data
        except Exception as e:
            last = e
    raise last

errors = 0
for key, m in man.items():
    try:
        data = get(m["src"])
        if key == "_logo":
            open(os.path.join(OUT, "logo.jpg"), "wb").write(data)  # logo conserve tel quel
            continue
        im = Image.open(io.BytesIO(data))
        im = im.convert("RGBA") if im.mode in ("P", "LA") else im
        if im.mode == "RGBA":
            bg = Image.new("RGB", im.size, (12, 26, 40)); bg.paste(im, mask=im.split()[3]); im = bg
        im = im.convert("RGB")
        if m.get("crop"):
            t, btm = m["crop"]; im = im.crop((0, round(im.height * t), im.width, round(im.height * btm)))
        for w in m["widths"]:
            h = round(im.height * w / im.width)
            im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, "%s-%d.webp" % (key, w)), "WEBP", quality=80, method=6)
        print("ok", key, m["widths"])
    except Exception as e:
        errors += 1
        print("ERREUR", key, e, file=sys.stderr)
if errors:
    sys.exit(1)
