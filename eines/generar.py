#!/usr/bin/env python3
"""
Genera dades.js a partir de les carpetes repertori/, passacarrers/ i qui-som/.

No cal executar-lo a mà: GitHub ho fa tot sol cada vegada que es puja un canvi
(vegeu .github/workflows/publicar.yml). Només fa falta per veure la web a
l'ordinador abans de pujar-la:

    python3 eines/generar.py

Cada carpeta de repertori/ és una cançó:
    notes.txt              títol, etiquetes i les notes
    *.pdf, *.jpg, *.png    partitures
    *.mp3, *.m4a, *.ogg    àudios

Cada carpeta de passacarrers/ és un esquema:
    esquema.txt            títol, descripció, ordre i l'explicació
    (qualsevol altre fitxer surt com a fitxer adjunt)
"""
import json
import os
import re
import sys
from datetime import datetime, timezone
from urllib.parse import quote

ARREL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PARTITURA = {".pdf", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}
AUDIO = {".mp3", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".wav", ".flac"}

# Claus que es poden posar a dalt de tot dels fitxers .txt («clau: valor»)
CLAUS = {
    "títol": "titol", "titol": "titol",
    "etiquetes": "etiquetes", "etiqueta": "etiquetes",
    "comentari": "comentari",
    "descripció": "descripcio", "descripcio": "descripcio",
    "ordre": "ordre",
    "enllaç": "enllacos", "enllac": "enllacos", "enllaços": "enllacos", "enllacos": "enllacos",
}
CAPCALERA = re.compile(r"^\s*([A-Za-zÀ-ÿ·]+)\s*:\s*(.*)$")

avisos = []


def llegeix(cami):
    with open(cami, encoding="utf-8-sig") as f:
        return f.read().replace("\r\n", "\n")


def separa_capcalera(text):
    """Les primeres línies «clau: valor» són la capçalera; la resta, el cos."""
    meta, linies = {"enllacos": []}, text.split("\n")
    i = 0
    while i < len(linies):
        l = linies[i]
        if l.strip().startswith("//"):
            i += 1
            continue
        m = CAPCALERA.match(l)
        if not m or m.group(1).lower() not in CLAUS:
            break
        clau, valor = CLAUS[m.group(1).lower()], m.group(2).strip()
        if clau == "enllacos":
            if valor:
                meta["enllacos"].append(valor)
        else:
            meta[clau] = valor
        i += 1
    return meta, "\n".join(linies[i:]).strip("\n")


def url(*parts):
    return "/".join(quote(p) for p in parts)


def nom_bonic(carpeta):
    return carpeta.replace("-", " ").replace("_", " ").strip().capitalize()


def fitxers(carpeta_rel):
    cami = os.path.join(ARREL, carpeta_rel)
    return sorted(f for f in os.listdir(cami) if not f.startswith(".") and os.path.isfile(os.path.join(cami, f)))


def subcarpetes(nom):
    cami = os.path.join(ARREL, nom)
    if not os.path.isdir(cami):
        return []
    return sorted(d for d in os.listdir(cami) if not d.startswith((".", "_")) and os.path.isdir(os.path.join(cami, d)))


def mida(carpeta_rel, f):
    return os.path.getsize(os.path.join(ARREL, carpeta_rel, f))


def cancons():
    out = []
    for id_ in subcarpetes("repertori"):
        rel = f"repertori/{id_}"
        fs = fitxers(rel)
        txts = [f for f in fs if f.lower().endswith(".txt")]
        meta, notes = ({"enllacos": []}, "")
        if "notes.txt" in fs:
            meta, notes = separa_capcalera(llegeix(os.path.join(ARREL, rel, "notes.txt")))
        elif txts:
            meta, notes = separa_capcalera(llegeix(os.path.join(ARREL, rel, txts[0])))
        else:
            avisos.append(f"{rel}: no hi ha notes.txt (surt sense notes)")
        partitures, audios = [], []
        for f in fs:
            ext = os.path.splitext(f)[1].lower()
            if ext in PARTITURA:
                partitures.append({"nom": f, "url": url("repertori", id_, f), "tipus": "pdf" if ext == ".pdf" else "imatge"})
            elif ext in AUDIO:
                audios.append({"nom": f, "url": url("repertori", id_, f)})
                if mida(rel, f) > 15 * 1024 * 1024:
                    avisos.append(f"{rel}/{f}: l'àudio fa més de 15 MB; convé comprimir-lo")
        out.append({
            "id": id_,
            "titol": meta.get("titol") or nom_bonic(id_),
            "etiquetes": [e.strip() for e in meta.get("etiquetes", "").split(",") if e.strip()],
            "comentari": meta.get("comentari", ""),
            "enllacos": meta["enllacos"],
            "notes": notes,
            "partitures": partitures,
            "audios": audios,
        })
    return out


def passacarrers():
    out = []
    for id_ in subcarpetes("passacarrers"):
        rel = f"passacarrers/{id_}"
        fs = fitxers(rel)
        meta, cos = ({"enllacos": []}, "")
        if "esquema.txt" in fs:
            meta, cos = separa_capcalera(llegeix(os.path.join(ARREL, rel, "esquema.txt")))
        else:
            avisos.append(f"{rel}: no hi ha esquema.txt")
        try:
            ordre = float(meta.get("ordre", "") or 999)
        except ValueError:
            ordre = 999
        out.append({
            "id": id_,
            "titol": meta.get("titol") or nom_bonic(id_),
            "descripcio": meta.get("descripcio", ""),
            "ordre": ordre,
            "cos": cos,
            "enllacos": meta["enllacos"],
            "fitxers": [{"nom": f, "url": url("passacarrers", id_, f)} for f in fs if f != "esquema.txt"],
        })
    out.sort(key=lambda e: (e["ordre"], e["titol"].lower()))
    return out


def qui_som():
    rel = "qui-som"
    cos = ""
    if os.path.isfile(os.path.join(ARREL, rel, "qui-som.txt")):
        cos = separa_capcalera(llegeix(os.path.join(ARREL, rel, "qui-som.txt")))[1]
    fotos = []
    if os.path.isdir(os.path.join(ARREL, rel, "fotos")):
        fotos = [url("qui-som", "fotos", f) for f in fitxers(f"{rel}/fotos")
                 if os.path.splitext(f)[1].lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}]
    return {"cos": cos, "fotos": fotos}


def main():
    dades = {
        "generat": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "cancons": cancons(),
        "passacarrers": passacarrers(),
        "quiSom": qui_som(),
    }
    js = ("// FITXER GENERAT AUTOMÀTICAMENT per eines/generar.py: no l'editis a mà.\n"
          "window.DADES = " + json.dumps(dades, ensure_ascii=False, indent=1) + ";\n")
    with open(os.path.join(ARREL, "dades.js"), "w", encoding="utf-8") as f:
        f.write(js)
    n_notes = sum(1 for c in dades["cancons"] if any(l.strip() and not l.strip().startswith("//") for l in c["notes"].split("\n")))
    print(f"dades.js: {len(dades['cancons'])} cançons ({n_notes} amb notes), "
          f"{len(dades['passacarrers'])} passacarrers, {len(dades['quiSom']['fotos'])} fotos")
    for a in avisos:
        print("  AVÍS:", a)


if __name__ == "__main__":
    sys.exit(main())
