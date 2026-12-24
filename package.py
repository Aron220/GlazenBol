#!/usr/bin/env python3
"""
Bouwt één zip-bestand dat zowel naar de Chrome Web Store als naar
addons.mozilla.org kan.

Eén manifest.json (MV3) dient beide browsers:
  - Chrome gebruikt background.service_worker en negeert background.scripts.
  - Firefox gebruikt background.scripts en browser_specific_settings.gecko.

Twee dingen die misgaan als je met de hand zipt, en die dit script voorkomt:

  1. manifest.json moet in de wortel van het archief staan. Zip je de map zelf,
     dan zit alles een niveau te diep en weigeren beide winkels het bestand.
  2. De repo bevat meer dan de extensie: DESIGN.md, README, git-historie,
     editorinstellingen. Niets daarvan hoort bij een gebruiker terecht te komen.

Wat er wél in gaat is bewust een lijst en geen "alles behalve": een nieuw
bestand in src/ of images/ gaat vanzelf mee, maar nieuwe rommel in de wortel niet.

Draaien:  python3 package.py
"""

import fnmatch
import json
import pathlib
import sys
import zipfile

ROOT = pathlib.Path(__file__).parent.resolve()

FILES = ["manifest.json"]
DIRS = ["src", "images"]

SKIP = {
    # Bronafbeelding van het logo (1,5 MB). Geen enkel bestand laadt hem, maar
    # door "images/*" in web_accessible_resources zou hij wel aan elke
    # bol.com-pagina blootgesteld worden.
    "images/glazenbol.png",
}


def collect():
    """Elk bestand dat mee moet, als pad relatief aan de repo-wortel."""
    members = []
    for name in FILES:
        if not (ROOT / name).exists():
            sys.exit(f"ontbreekt: {name}")
        members.append(name)

    for folder in DIRS:
        base = ROOT / folder
        if not base.is_dir():
            sys.exit(f"ontbreekt: {folder}/")
        for path in sorted(base.rglob("*")):
            if not path.is_file():
                continue
            # Verborgen bestanden (.DS_Store, editor-swapfiles) nooit meesturen.
            if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
                continue
            rel = path.relative_to(ROOT).as_posix()
            if rel not in SKIP:
                members.append(rel)
    return members


def check_manifest(members):
    """
    De winkel weigert een archief waarin het manifest naar iets wijst dat er
    niet in zit, en dat merk je pas na het uploaden. Hier merken is sneller.
    """
    manifest = json.loads((ROOT / "manifest.json").read_text())

    if manifest.get("manifest_version") != 3:
        sys.exit("manifest.json moet MV3 zijn: één manifest voor Chrome én Firefox.")
    if "gecko" not in manifest.get("browser_specific_settings", {}):
        sys.exit("browser_specific_settings.gecko ontbreekt: AMO weigert de upload zonder add-on-id.")

    referenced = set()

    background = manifest.get("background", {})
    referenced.update(background.get("scripts", []))
    if "service_worker" in background:
        referenced.add(background["service_worker"])

    for script in manifest.get("content_scripts", []):
        referenced.update(script.get("js", []))
        referenced.update(script.get("css", []))

    referenced.update(manifest.get("icons", {}).values())
    referenced.update(manifest.get("action", {}).get("default_icon", {}).values())

    for entry in manifest.get("web_accessible_resources", []):
        for resource in entry.get("resources", []):
            if "*" in resource:
                # Een patroon dat niets raakt is vrijwel altijd een tikfout.
                if not any(fnmatch.fnmatch(m, resource) for m in members):
                    sys.exit(f"web_accessible_resources-patroon raakt geen enkel bestand: {resource}")
            else:
                referenced.add(resource)

    missing = sorted(referenced - set(members))
    if missing:
        sys.exit("manifest verwijst naar bestanden die niet in de zip zitten:\n  " + "\n  ".join(missing))

    # Chrome draait alleen de service worker, Firefox alleen background.scripts.
    # Lopen die uit elkaar, dan werkt de achtergrond in één browser niet.
    worker = background.get("service_worker")
    scripts = background.get("scripts", [])
    if worker and scripts != [worker]:
        sys.exit(
            "background.service_worker en background.scripts lopen uit elkaar:\n"
            f"  service_worker: {worker}\n"
            f"  scripts:        {scripts}"
        )

    return manifest["version"]


def main():
    members = collect()
    version = check_manifest(members)

    out = ROOT / f"glazenbol-{version}.zip"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        for name in members:
            archive.write(ROOT / name, name)

    print(f"{out.name} — {out.stat().st_size / 1024:.0f} KB, {len(members)} bestanden\n")
    for name in members:
        print(f"  {name}")


if __name__ == "__main__":
    main()
