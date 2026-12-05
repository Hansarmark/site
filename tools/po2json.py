#!/usr/bin/env python3
"""Hansarmark — © 2026 Hansarmark — MIT
Convertit locales/<code>.po en locales/<code>.json et écrit locales/index.json
(liste des langues du menu : code -> nom natif, lu dans l'en-tête X-Native-Name).
Un msgstr vide ou fuzzy est ignoré : le texte français s'affiche à la place.
Nécessite : pip install polib"""
import json
import pathlib
import re
import sys

try:
    import polib
except ImportError:
    sys.exit("polib manquant : pip install polib")

racine = pathlib.Path(__file__).resolve().parent.parent
locales = racine / "locales"
CODE = re.compile(r"^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$")
VAR = re.compile(r"\{[a-zA-Z_]+\}")

index = {"fr": "Français"}
erreurs = 0
for po_path in sorted(locales.glob("*.po")):
    code = po_path.stem
    if not CODE.match(code) or code == "fr":
        print(f"{po_path.name} : ignoré (code de langue invalide ou « fr », la langue source)")
        continue
    po = polib.pofile(str(po_path))
    data = {}
    for entry in po:
        if entry.obsolete or not entry.msgstr or "fuzzy" in entry.flags:
            continue
        if sorted(VAR.findall(entry.msgid)) != sorted(VAR.findall(entry.msgstr)):
            print(f"{po_path.name} : variables {{...}} différentes dans « {entry.msgid[:50]} »")
            erreurs += 1
            continue
        data[entry.msgid] = entry.msgstr
    out = po_path.with_suffix(".json")
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
    index[code] = po.metadata.get("X-Native-Name", "").strip() or code
    print(f"{out.relative_to(racine)} : {len(data)} entrées")

(locales / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
print(f"locales/index.json : {', '.join(sorted(index))}")
sys.exit(1 if erreurs else 0)