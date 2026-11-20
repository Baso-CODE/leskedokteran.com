from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit, urlunsplit
import xml.etree.ElementTree as ET
import re
import sys

ROOT = Path.cwd()
APP = ROOT / "src/App.jsx"
SITEMAP = ROOT / "public/sitemap.xml"
DOMAIN = "leskedokteran.com"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"

# Pemetaan URL lama -> URL baru sesuai App.jsx
MAPPING = {
    # UTBK SNBT
    "/bimbel-privat-supercamp-utbk-snbt": "/bimbel-utbk-snbt-di-kota",
    "/les-privat-supercamp-utbk-snbt": "/les-utbk-snbt-di-kabupaten",
    "/guru-privat-supercamp-utbk-snbt": "/guru-utbk-snbt-di-kecamatan",
    "/bimbingan-privat-supercamp-utbk-snbt": "/les-utbk-snbt-di-kelurahan",

    # MASUK PTN
    "/bimbel-masuk-ptn": "/bimbel-persiapan-ptn",
    "/les-privat-masuk-ptn": "/les-masuk-ptn-di-kota",
    "/bimbel-les-privat-masuk-ptn": "/bimbel-masuk-ptn-di-kabupaten",
    "/bimbingan-masuk-ptn": "/bimbingan-ptn-di-kecamatan",
    "/guru-bimbel-masuk-ptn": "/guru-privat-ptn-di-kelurahan",

    # KEDOKTERAN
    "/bimbel-masuk-kedokteran": "/bimbel-kedokteran",
    "/les-privat-masuk-kedokteran": "/les-kedokteran-di-kota",
    "/bimbingan-masuk-kedokteran": "/bimbel-kedokteran-di-kabupaten",
    "/bimbel-les-privat-masuk-kedokteran": "/les-kedokteran-di-kecamatan",
    "/guru-les-privat-masuk-kedokteran": "/guru-kedokteran-di-kelurahan",

    # SIMAK UI
    "/bimbel-simak-ui": "/persiapan-simak-ui",
    "/les-privat-simak-ui": "/les-simak-ui-di-kota",
    "/bimbel-privat-simak-ui": "/bimbel-simak-ui-di-kabupaten",
    "/bimbingan-simak-ui": "/bimbingan-simak-ui-di-kecamatan",
    "/guru-les-privat-simak-ui": "/guru-simak-ui-di-kelurahan",

    # CBT UGM
    "/bimbel-cbt-ugm": "/persiapan-cbt-ugm",
    "/les-privat-cbt-ugm": "/les-cbt-ugm-di-kota",
    "/bimbel-privat-cbt-ugm": "/bimbel-cbt-ugm-di-kabupaten",
    "/bimbingan-privat-cbt-ugm": "/bimbingan-cbt-ugm-di-kecamatan",
    "/guru-les-privat-cbt-ugm": "/guru-cbt-ugm-di-kelurahan",

    # IUP UGM
    "/bimbel-iup-ugm": "/persiapan-iup-ugm",
    "/bimbel-privat-iup-ugm": "/bimbel-iup-ugm-di-kota",
    "/les-privat-iup-ugm": "/les-iup-ugm-di-kabupaten",
    "/bimbel-les-privat-iup-ugm": "/bimbingan-iup-ugm-di-kecamatan",
    "/bimbingan-privat-iup-ugm": "/guru-iup-ugm-di-kelurahan",
}

def migrate_path(path):
    for old, new in sorted(
        MAPPING.items(), key=lambda item: len(item[0]), reverse=True
    ):
        if path == old:
            return new
        if path.startswith(old + "/"):
            return new + path[len(old):]
    return path

def matches_route(path, patterns):
    for pattern in patterns:
        regex = "^" + re.sub(
            r":[A-Za-z_][A-Za-z_0-9]*",
            r"[^/]+",
            re.escape(pattern).replace(r"\:", ":")
        ) + "$"
        if re.fullmatch(regex, path):
            return True
    return False

def main():
    if not APP.exists() or not SITEMAP.exists():
        sys.exit("ERROR: src/App.jsx atau public/sitemap.xml tidak ditemukan.")

    app_text = APP.read_text(encoding="utf-8")
    routes = re.findall(r'path\s*=\s*"([^"]+)"', app_text)
    routes = [route for route in routes if route != "*"]

    ET.register_namespace("", NS)
    ET.register_namespace("news", "http://www.google.com/schemas/sitemap-news/0.9")
    ET.register_namespace("xhtml", "http://www.w3.org/1999/xhtml")
    ET.register_namespace("image", "http://www.google.com/schemas/sitemap-image/1.1")
    ET.register_namespace("video", "http://www.google.com/schemas/sitemap-video/1.1")

    tree = ET.parse(SITEMAP)
    root = tree.getroot()

    if root.tag != f"{{{NS}}}urlset":
        sys.exit("ERROR: File bukan sitemap urlset yang valid.")

    original_count = 0
    changed_count = 0
    duplicate_count = 0
    seen = set()
    invalid = []
    changes = Counter()

    for entry in list(root):
        if entry.tag != f"{{{NS}}}url":
            continue

        loc = entry.find(f"{{{NS}}}loc")
        if loc is None or not loc.text:
            invalid.append("Entri tanpa loc")
            continue

        original_count += 1
        original_url = loc.text.strip()
        parsed = urlsplit(original_url)

        if parsed.scheme != "https" or parsed.netloc != DOMAIN:
            invalid.append(original_url)
            continue

        new_path = migrate_path(parsed.path)

        if new_path != parsed.path:
            changed_count += 1
            changes[new_path.rsplit("/", 1)[0]] += 1

        new_url = urlunsplit((
            parsed.scheme,
            parsed.netloc,
            new_path,
            parsed.query,
            parsed.fragment,
        ))

        if not matches_route(new_path, routes):
            invalid.append(new_url)
            continue

        if new_url in seen:
            root.remove(entry)
            duplicate_count += 1
            continue

        seen.add(new_url)
        loc.text = new_url

    print("\n=== AUDIT SITEMAP ===")
    print("URL awal           :", original_count)
    print("URL berubah        :", changed_count)
    print("Duplikat dihapus   :", duplicate_count)
    print("URL unik           :", len(seen))
    print("URL tidak cocok    :", len(invalid))

    if invalid:
        print("\nCONTOH URL TIDAK COCOK:")
        for url in invalid[:20]:
            print(" -", url)
        sys.exit("\nBATAL: Sitemap tidak diubah. Periksa URL di atas.")

    ET.indent(tree, space="  ")
    temporary = SITEMAP.with_suffix(".xml.tmp")

    tree.write(
        temporary,
        encoding="utf-8",
        xml_declaration=True,
    )

    # Pastikan hasil bisa dibaca sebelum mengganti file asli.
    ET.parse(temporary)

    # Validasi ukuran standar sitemap (50 MB).
    if temporary.stat().st_size > 50_000_000:
        temporary.unlink()
        sys.exit("ERROR: Sitemap melebihi 50 MB.")

    if len(seen) > 50_000:
        temporary.unlink()
        sys.exit("ERROR: Sitemap melebihi 50.000 URL.")

    temporary.replace(SITEMAP)

    print("\nBERHASIL!")
    print("File:", SITEMAP)
    print("Semua URL sitemap cocok dengan pola route App.jsx.")

if __name__ == "__main__":
    main()
