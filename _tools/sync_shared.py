#!/usr/bin/env python3
"""Recopie le socle commun (_shared) dans chaque package et y remet le groupe d'options Habillage.

Chaque package doit rester autonome : la marketplace zippe le dossier tel quel. On garde donc une copie
de slide.css et slide.js dans chaque template, régénérée par ce script. Lancer après toute modification de _shared.
Usage : python3 _tools/sync_shared.py [--check]
"""
import json, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARED = ROOT / "_shared"
COMMON = ["slide.css", "slide.js"]
EXTRA = {"qrcode.js": ["qr-code"]}  # fichiers réservés à certains templates (nom de dossier)


def packages():
    for manifest in sorted(ROOT.rglob("manifest.json")):
        rel = manifest.relative_to(ROOT).parts
        if any(p.startswith((".", "_")) for p in rel):
            continue
        yield manifest.parent


def main(check):
    habillage = json.loads((SHARED / "habillage.json").read_text(encoding="utf-8"))
    stale = []
    for pkg in packages():
        files = COMMON + [f for f, owners in EXTRA.items() if pkg.name in owners]
        for name in files:
            src, dst = SHARED / name, pkg / name
            if not dst.exists() or dst.read_bytes() != src.read_bytes():
                stale.append(str(dst.relative_to(ROOT)))
                if not check:
                    shutil.copyfile(src, dst)
        path = pkg / "manifest.json"
        manifest = json.loads(path.read_text(encoding="utf-8"))
        groups = [g for g in manifest["optionGroups"] if g.get("code") != "habillage"] + [habillage]
        manifest["optionGroups"] = groups
        text = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
        if path.read_text(encoding="utf-8") != text:
            stale.append(str(path.relative_to(ROOT)))
            if not check:
                path.write_text(text, encoding="utf-8")
    if check and stale:
        print("Socle commun pas à jour, lancer python3 _tools/sync_shared.py :\n  " + "\n  ".join(stale))
        return 1
    print(("Vérifié" if check else "Synchronisé") + f" : {len(list(packages()))} packages.")
    return 0


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv))
