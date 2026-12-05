# Contribuer à Hansarmark

## Signaler un bug
Ouvre une *issue* sur le dépôt de l'outil concerné, avec les étapes pour reproduire, le navigateur et sa version.

## Signaler une faille de sécurité
Pas d'*issue* publique : contacte le mainteneur en privé (voir le profil GitHub Hansarmark) et laisse le temps de corriger avant toute publication.

## Traduire
Le français est la langue source : chaque texte français du site sert de clé.

1. Copie `locales/hansarmark.pot` vers `locales/<code>.po` (ex. `de.po`), renseigne l'en-tête (`Language`, `X-Native-Name` : le nom de la langue dans la langue elle-même, ex. `Deutsch`) et remplis les `msgstr`, à la main ou avec [Poedit](https://poedit.net).
2. Teste en local : `pip install polib && python3 tools/po2json.py`, puis sers le dossier avec `python3 -m http.server 8000`.
3. La CI convertit les `.po` en `.json` et génère `locales/index.json` ; la langue apparaît dans le menu dès que le site est redéployé.

Les variables se notent `{nom}` : garde-les telles quelles dans la traduction.

### Quand le site change
Si tu ajoutes ou modifies un texte (`data-i18n="…"`), régénère le modèle et fusionne-le dans les traductions :

    python3 tools/extract_pot.py --update

La CI échoue si `locales/hansarmark.pot` n'est pas à jour.

## Vérifier tes changements en local

    pip install polib
    python3 tools/po2json.py
    python3 -m http.server 8000

Ouvre http://localhost:8000 (pas `file://` : le fetch des langues exige HTTP(S)).

## Licence
En contribuant, tu acceptes que tes contributions soient publiées sous licence MIT.
