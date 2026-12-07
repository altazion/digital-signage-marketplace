#!/usr/bin/env python3
"""Valide les packages du dépôt avec les règles de l'import Core-Business (SignagePackageManifestReader et
SignagePackageArchive, version signage-1). Lancé par la CI sur chaque push et chaque pull request.
Usage : python3 _tools/validate.py
"""
import json, pathlib, re, sys, unicodedata
from datetime import datetime
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parent.parent
CODE = re.compile(r"\A[A-Za-z0-9][A-Za-z0-9_.-]*\Z")
VERSION = re.compile(r"\A[A-Za-z0-9][A-Za-z0-9_.+-]*\Z")
COLOR = re.compile(r"\A#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\Z")
DATETIME = re.compile(r"\A\d{4}-\d{2}-\d{2}T\d{2}:\d{2}\Z")
TYPES = {"text", "multilineText", "number", "boolean", "color", "choice", "image", "media", "url",
         "segmentation", "productSelection", "html", "dateTime"}
MAX_FILES, MAX_CONTENT, MAX_MANIFEST = 5000, 250_000_000, 1024 * 1024


class Invalid(Exception):
    pass


def need(cond, msg):
    if not cond:
        raise Invalid(msg)


def no_duplicates(pairs):
    seen = set()
    for k, _ in pairs:
        need(k.lower() not in seen, f"propriété JSON en double : {k}")
        seen.add(k.lower())
    return dict(pairs)


def only(obj, ctx, *allowed):
    need(isinstance(obj, dict), f"{ctx} doit être un objet")
    for k in obj:
        need(k in allowed, f"propriété inconnue dans {ctx} : {k}")


def string(obj, name, maxlen):
    v = obj.get(name)
    need(isinstance(v, str) and v.strip() and len(v) <= maxlen, f"{name} manquant, vide ou trop long")
    return v


def code(obj, name):
    v = string(obj, name, 100)
    need(CODE.match(v), f"{name} doit être un code ASCII stable : {v}")
    return v


def number(v, name):
    need(isinstance(v, (int, float)) and not isinstance(v, bool), f"{name} doit être un nombre")
    return v


def local_dt(v, name):
    need(isinstance(v, str) and DATETIME.match(v), f"{name} doit être au format yyyy-MM-ddTHH:mm")
    return datetime.strptime(v, "%Y-%m-%dT%H:%M")


def safe_url(v, name):
    need(isinstance(v, str) and v == v.strip() and "\\" not in v and len(v) <= 2048, f"{name} : URL invalide")
    u = urlparse(v)
    need(u.scheme in ("http", "https") and u.hostname and not u.username, f"{name} : URL http(s) absolue attendue")


def check_default(opt, v):
    t = opt["type"]
    if t in ("text", "multilineText", "html"):
        need(isinstance(v, str), "defaultValue doit être une chaîne")
        need(not opt.get("required") or v.strip(), "defaultValue vide pour une option obligatoire")
    elif t == "number":
        number(v, "defaultValue")
        need(("min" not in opt or v >= opt["min"]) and ("max" not in opt or v <= opt["max"]), "defaultValue hors bornes")
    elif t == "boolean":
        need(isinstance(v, bool), "defaultValue doit être un booléen")
    elif t == "color":
        need(isinstance(v, str) and COLOR.match(v), "defaultValue doit être une couleur hexadécimale")
    elif t == "choice":
        need(v in [c["value"] for c in opt["choices"]], "defaultValue absente des choix")
    elif t == "url":
        safe_url(v, "defaultValue")
    elif t in ("image", "media"):
        only(v, "defaultValue média", "kind", "id", "documentType", "documentId", "url")
        if v.get("kind") == "asset":
            for k in ("id", "documentType", "documentId"):
                string(v, k, 500)
            need("url" not in v, "une référence asset ne peut pas contenir url")
        elif v.get("kind") == "url":
            safe_url(v.get("url"), "url")
            need(not any(k in v for k in ("id", "documentType", "documentId")), "une référence url ne peut pas contenir d'identifiant")
        else:
            raise Invalid("kind d'une référence média : asset ou url")
    elif t == "segmentation":
        need(isinstance(v, int) and not isinstance(v, bool) and v > 0, "defaultValue de segmentation : entier positif")
    elif t == "productSelection":
        need(isinstance(v, str) and re.match(r"\A[0-9a-fA-F-]{36}\Z", v) and set(v) != {"0", "-"}, "defaultValue : GUID non vide")
    elif t == "dateTime":
        if v != "slideValidityEnd":
            d = local_dt(v, "defaultValue")
            need(("min" not in opt or d >= local_dt(opt["min"], "min")) and ("max" not in opt or d <= local_dt(opt["max"], "max")), "defaultValue hors bornes")


def check_option(opt, keys):
    only(opt, "option", "key", "label", "type", "required", "description", "defaultValue", "min", "max", "choices")
    key = code(opt, "key")
    need(key.lower() not in keys, f"clé d'option en double : {key}")
    keys.add(key.lower())
    string(opt, "label", 250)
    t = string(opt, "type", 50)
    need(t in TYPES, f"type d'option inconnu : {t}")
    if "required" in opt:
        need(isinstance(opt["required"], bool), "required doit être un booléen")
    if "description" in opt:
        need(isinstance(opt["description"], str) and len(opt["description"]) <= 4000, "description trop longue")
    for b in ("min", "max"):
        if b in opt:
            need(t in ("number", "dateTime"), f"{b} réservé aux options number et dateTime ({key})")
            (local_dt if t == "dateTime" else number)(opt[b], b)
    if "min" in opt and "max" in opt:
        need(opt["min"] <= opt["max"], "min dépasse max")
    if "choices" in opt or t == "choice":
        need(t == "choice", f"choices réservé aux options choice ({key})")
        need(isinstance(opt.get("choices"), list) and opt["choices"], f"choices obligatoire et non vide ({key})")
        seen = set()
        for c in opt["choices"]:
            only(c, "choice", "value", "label")
            v = string(c, "value", 250)
            string(c, "label", 250)
            need(v.lower() not in seen, f"valeur de choix en double : {v}")
            seen.add(v.lower())
    if "defaultValue" in opt:
        check_default(opt, opt["defaultValue"])


def check_path(rel):
    need(len(rel) <= 500 and unicodedata.is_normalized("NFC", rel), f"chemin invalide : {rel}")
    need(not any(ord(c) < 32 or c in '\\:?#%\ufffd' for c in rel), f"caractère interdit dans le chemin : {rel}")
    need(all(s and s not in (".", "..") and not s.endswith(" ") for s in rel.split("/")), f"segment invalide : {rel}")


def check_package(pkg):
    files = [p for p in pkg.rglob("*") if p.is_file()]
    need(len(files) <= MAX_FILES, "trop de fichiers")
    need(sum(p.stat().st_size for p in files) <= MAX_CONTENT, "package trop volumineux")
    rels = set()
    for p in pkg.rglob("*"):
        need(not p.is_symlink(), f"lien symbolique interdit : {p.relative_to(pkg)}")
        rel = p.relative_to(pkg).as_posix()
        check_path(rel)
        need(rel.lower() not in rels, f"chemin ambigu (casse) : {rel}")
        rels.add(rel.lower())
    raw = (pkg / "manifest.json").read_bytes()
    need(len(raw) <= MAX_MANIFEST, "manifest.json dépasse 1 Mio")
    m = json.loads(raw.decode("utf-8"), object_pairs_hook=no_duplicates)
    need(m.get("kind") == "slide", "ce dépôt ne contient que des templates de slides (kind: slide)")
    only(m, "manifest", "schemaVersion", "kind", "template", "entryPoint", "optionGroups", "orientations", "defaultDurationSeconds")
    need(m.get("schemaVersion") == "signage-1", "schemaVersion doit valoir signage-1")
    o = m.get("orientations")
    need(isinstance(o, list) and o and all(x in ("landscape", "portrait") for x in o) and len(set(o)) == len(o), "orientations : landscape et/ou portrait, sans doublon")
    d = m.get("defaultDurationSeconds")
    need(isinstance(d, int) and not isinstance(d, bool) and 1 <= d <= 3600, "defaultDurationSeconds : entier de 1 à 3600")
    t = m.get("template")
    only(t, "template", "code", "name", "version")
    code(t, "code")
    string(t, "name", 250)
    need(VERSION.match(string(t, "version", 100)), "version : identifiant ASCII")
    ep = string(m, "entryPoint", 500)
    need(ep.lower().endswith(".html") and (pkg / ep).is_file() and ep != "manifest.json" and ep in {p.relative_to(pkg).as_posix() for p in files}, "entryPoint doit désigner un fichier HTML du package (casse exacte)")
    need(isinstance(m.get("optionGroups"), list), "optionGroups doit être un tableau")
    groups, keys = set(), set()
    for g in m["optionGroups"]:
        only(g, "groupe d'options", "code", "label", "options")
        c = code(g, "code")
        need(c.lower() not in groups, f"code de groupe en double : {c}")
        groups.add(c.lower())
        string(g, "label", 250)
        need(isinstance(g.get("options"), list), "options doit être un tableau")
        for opt in g["options"]:
            check_option(opt, keys)
    return t["code"]


def main():
    errors, codes, count = [], {}, 0
    market = ROOT / "marketplace.json"
    if market.exists():
        try:
            mk = json.loads(market.read_text(encoding="utf-8"), object_pairs_hook=no_duplicates)
            only(mk, "marketplace.json", "format", "name", "root", "categories")
            need(mk.get("format") == "altazion-signage-market-1", "marketplace.json : format altazion-signage-market-1 attendu")
            for path, cat in mk.get("categories", {}).items():
                only(cat, f"catégorie {path}", "label", "order")
                need((ROOT / mk.get("root", "") / path).is_dir(), f"catégorie sans dossier : {path}")
        except (Invalid, ValueError) as e:
            errors.append(f"marketplace.json : {e}")
    for manifest in sorted(ROOT.rglob("manifest.json")):
        rel = manifest.relative_to(ROOT)
        if any(p.startswith((".", "_")) for p in rel.parts):
            continue
        pkg = manifest.parent
        count += 1
        try:
            c = check_package(pkg)
            need(c.lower() not in codes, f"code de template déjà utilisé par {codes.get(c.lower())}")
            codes[c.lower()] = str(pkg.relative_to(ROOT))
            for name in ("README.md", "preview.png"):
                need((pkg / name).is_file(), f"{name} manquant")
        except (Invalid, ValueError, KeyError, TypeError) as e:
            errors.append(f"{pkg.relative_to(ROOT)} : {e}")
    for e in errors:
        print("ERREUR " + e)
    print(f"{count} package(s) vérifié(s), {len(errors)} erreur(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
