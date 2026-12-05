#!/usr/bin/env python3
"""Hansarmark — © 2026 Hansarmark — MIT
Extrait les textes à traduire (attributs data-i18n, data-i18n-title,
data-i18n-aria-label, data-i18n-placeholder dans les *.html et js/*.js)
et écrit locales/hansarmark.pot.

  python3 tools/extract_pot.py            réécrit le .pot
  python3 tools/extract_pot.py --check    échoue si le .pot n'est plus à jour (CI)
  python3 tools/extract_pot.py --update   réécrit le .pot et fusionne dans les .po (polib)
"""
import html
import pathlib
import re
import sys

racine = pathlib.Path(__file__).resolve().parent.parent
pot_path = racine / "locales" / "hansarmark.pot"
ATTR = re.compile(r'data-i18n(?:-title|-aria-label|-placeholder)?="([^"]*)"')
SKIP = {"_site", ".git", "node_modules", "tools"}

COMMENTS = re.compile(r"<!--.*?-->|/\*.*?\*/", re.S)

def sources():
    fichiers = [p for p in racine.rglob("*.html") if not SKIP & set(p.relative_to(racine).parts)]
    fichiers += sorted((racine / "js").glob("*.js"))
    return sorted(fichiers, key=lambda p: (len(p.relative_to(racine).parts), str(p)))

def q(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n") + '"'

def construire():
    cles = {}
    for f in sources():
        rel = f.relative_to(racine).as_posix()
        for m in ATTR.finditer(COMMENTS.sub("", f.read_text(encoding="utf-8"))):
            cle = html.unescape(m.group(1))
            if cle:
                cles.setdefault(cle, [])
                if rel not in cles[cle]:
                    cles[cle].append(rel)
    out = [
        "# Hansarmark — modèle de traduction (généré par tools/extract_pot.py, ne pas éditer à la main)",
        'msgid ""', 'msgstr ""',
        '"Project-Id-Version: Hansarmark\\n"',
        '"MIME-Version: 1.0\\n"',
        '"Content-Type: text/plain; charset=UTF-8\\n"',
        '"Content-Transfer-Encoding: 8bit\\n"',
        '"Language: \\n"',
        '"X-Native-Name: \\n"',
        "",
    ]
    for cle, fichiers in cles.items():
        out.append("#: " + " ".join(fichiers))
        out.append("msgid " + q(cle))
        out.append('msgstr ""')
        out.append("")
    return "\n".join(out), len(cles)

texte, n = construire()
def msgids(texte):
    return {m for m in re.findall(r'^msgid "(.*)"$', texte, re.M) if m}

if "--check" in sys.argv:
    attendu = msgids(texte)
    actuel = msgids(pot_path.read_text(encoding="utf-8")) if pot_path.exists() else set()
    if attendu != actuel:
        for m in sorted(attendu - actuel):
            print("manquant dans le .pot :", m[:70])
        for m in sorted(actuel - attendu):
            print("en trop dans le .pot  :", m[:70])
        sys.exit("locales/hansarmark.pot n'est plus à jour : lance python3 tools/extract_pot.py --update et commite le résultat.")
    print(f"hansarmark.pot à jour ({n} textes)")
else:
    pot_path.write_text(texte, encoding="utf-8")
    print(f"locales/hansarmark.pot : {n} textes")
    if "--update" in sys.argv:
        import polib
        ref = polib.pofile(str(pot_path))
        for p in sorted(pot_path.parent.glob("*.po")):
            po = polib.pofile(str(p))
            po.merge(ref)
            po.save()
            print(f"{p.name} fusionné")