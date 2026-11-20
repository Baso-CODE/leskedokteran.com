#!/usr/bin/env python3

import argparse
import re
import sys
from pathlib import Path

ROOT = Path.cwd()

OLD_TO_NEW = {
    # ======================================
    # UTBK SNBT
    # ======================================
    "/bimbel-privat-supercamp-utbk-snbt":
        "/bimbel-utbk-snbt-di-kota",

    "/les-privat-supercamp-utbk-snbt":
        "/les-utbk-snbt-di-kabupaten",

    "/guru-privat-supercamp-utbk-snbt":
        "/guru-utbk-snbt-di-kecamatan",

    "/bimbingan-privat-supercamp-utbk-snbt":
        "/les-utbk-snbt-di-kelurahan",

    # ======================================
    # MASUK PTN
    # ======================================
    "/bimbel-masuk-ptn":
        "/bimbel-persiapan-ptn",

    "/les-privat-masuk-ptn":
        "/les-masuk-ptn-di-kota",

    "/bimbel-les-privat-masuk-ptn":
        "/bimbel-masuk-ptn-di-kabupaten",

    "/bimbingan-masuk-ptn":
        "/bimbingan-ptn-di-kecamatan",

    "/guru-bimbel-masuk-ptn":
        "/guru-privat-ptn-di-kelurahan",

    # ======================================
    # KEDOKTERAN
    # ======================================
    "/bimbel-masuk-kedokteran":
        "/bimbel-kedokteran",

    "/les-privat-masuk-kedokteran":
        "/les-kedokteran-di-kota",

    "/bimbingan-masuk-kedokteran":
        "/bimbel-kedokteran-di-kabupaten",

    "/bimbel-les-privat-masuk-kedokteran":
        "/les-kedokteran-di-kecamatan",

    "/guru-les-privat-masuk-kedokteran":
        "/guru-kedokteran-di-kelurahan",

    # ======================================
    # SIMAK UI
    # ======================================
    "/bimbel-simak-ui":
        "/persiapan-simak-ui",

    "/les-privat-simak-ui":
        "/les-simak-ui-di-kota",

    "/bimbel-privat-simak-ui":
        "/bimbel-simak-ui-di-kabupaten",

    "/bimbingan-simak-ui":
        "/bimbingan-simak-ui-di-kecamatan",

    "/guru-les-privat-simak-ui":
        "/guru-simak-ui-di-kelurahan",

    # ======================================
    # CBT UGM
    # ======================================
    "/bimbel-cbt-ugm":
        "/persiapan-cbt-ugm",

    "/les-privat-cbt-ugm":
        "/les-cbt-ugm-di-kota",

    "/bimbel-privat-cbt-ugm":
        "/bimbel-cbt-ugm-di-kabupaten",

    "/bimbingan-privat-cbt-ugm":
        "/bimbingan-cbt-ugm-di-kecamatan",

    "/guru-les-privat-cbt-ugm":
        "/guru-cbt-ugm-di-kelurahan",

    # ======================================
    # IUP UGM
    # ======================================
    "/bimbel-iup-ugm":
        "/persiapan-iup-ugm",

    "/bimbel-privat-iup-ugm":
        "/bimbel-iup-ugm-di-kota",

    "/les-privat-iup-ugm":
        "/les-iup-ugm-di-kabupaten",

    "/bimbel-les-privat-iup-ugm":
        "/bimbingan-iup-ugm-di-kecamatan",

    "/bimbingan-privat-iup-ugm":
        "/guru-iup-ugm-di-kelurahan",
}

NEW_DOMAIN = "https://leskedokteran.com"

OLD_DOMAINS = (
    "https://supercampmatrix.co.id",
    "https://supercampmatrix.com",
)

EXTENSIONS = {
    ".js", ".jsx", ".ts", ".tsx",
    ".json", ".xml", ".html",
    ".txt", ".md", ".yml", ".yaml",
}

IGNORED_DIRS = {
    ".git",
    "node_modules",
    "dist",
    "build",
    ".next",
    ".astro",
    "coverage",
    ".cache",
}

# Cocokkan satu prefix URL secara utuh.
# Tidak mengganti sebagian nama route baru.
prefixes = sorted(
    OLD_TO_NEW,
    key=len,
    reverse=True,
)

pattern = re.compile(
    r"(?<![A-Za-z0-9_-])("
    + "|".join(re.escape(p) for p in prefixes)
    + r")(?=/|[\"'`?#<\s]|$)"
)

def should_scan(path):
    if any(
        part in IGNORED_DIRS
        for part in path.parts
    ):
        return False

    if path.resolve() == Path(__file__).resolve():
        return False

    return path.suffix.lower() in EXTENSIONS

def is_own_site_file(path):
    rel = path.relative_to(ROOT)

    # Perbaiki origin pada halaman SEO
    # dan sumber sitemap milik website ini.
    if rel.parts and rel.parts[0] == "src":
        return len(rel.parts) > 1 and rel.parts[1] == "pages"

    if rel.parts and rel.parts[0] in ("scripts", "public"):
        return "sitemap" in str(rel).lower()

    return rel.as_posix() == "index.html"

def replace_url_paths(content):
    return pattern.sub(
        lambda match: OLD_TO_NEW[match.group(1)],
        content,
    )

def change_content(path, content):
    new_content = replace_url_paths(content)

    # Normalisasi domain khusus source halaman SEO
    # dan sitemap. Audit diff untuk memastikan
    # tidak ada external link yang ikut berubah.
    if is_own_site_file(path):
        for old_domain in OLD_DOMAINS:
            new_content = new_content.replace(
                old_domain,
                NEW_DOMAIN,
            )

    return new_content

def generate_nginx_redirects():
    lines = [
        "# Redirect URL lama leskedokteran.com",
        "# Tempel di dalam server { ... } Nginx",
        "# sebelum aturan SPA fallback.",
        "",
    ]

    for old, new in OLD_TO_NEW.items():
        escaped = re.escape(old)

        lines.append(
            f"rewrite ^{escaped}(/.*)?$ "
            f"{new}$1 permanent;"
        )

    lines.append("")

    return "\n".join(lines)

def main():
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Terapkan perubahan ke file",
    )

    args = parser.parse_args()

    if not (ROOT / "src").exists():
        sys.exit(
            "ERROR: Jalankan dari root project "
            "yang memiliki folder src."
        )

    changed = []
    total_replacements = 0

    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue

        rel = path.relative_to(ROOT)

        if not should_scan(rel):
            continue

        try:
            original = path.read_text(encoding="utf-8")
        except (UnicodeError, OSError):
            continue

        updated = change_content(path, original)

        if updated == original:
            continue

        changed.append(str(rel))

        total_replacements += sum(
            original.count(old)
            for old in OLD_TO_NEW
        )

        if args.apply:
            path.write_text(
                updated,
                encoding="utf-8",
            )

    print("\n=== MIGRASI URL LESKEDOKTERAN ===")
    print(f"Pola URL: {len(OLD_TO_NEW)}")
    print(f"File terdampak: {len(changed)}")
    print(
        "Referensi prefix lama terdeteksi: "
        f"{total_replacements}"
    )

    for file in sorted(changed):
        print(f" - {file}")

    if args.apply:
        redirects = (
            ROOT / "nginx-redirects-leskedokteran.conf"
        )

        redirects.write_text(
            generate_nginx_redirects(),
            encoding="utf-8",
        )

        print("\nPERUBAHAN DITERAPKAN")
        print(f"Redirect Nginx: {redirects.name}")
    else:
        print("\nDRY RUN: Belum ada file diubah.")
        print(
            "Gunakan --apply untuk "
            "menerapkan perubahan."
        )

if __name__ == "__main__":
    main()
