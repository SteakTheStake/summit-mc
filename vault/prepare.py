"""Stage and verify immutable Vault sources. Takes existing release archives as input."""
import argparse
import hashlib
import json
import os
import shutil
from pathlib import Path

BASES = {
    "3.0": "cc23576f0c23fa2040f2241013ddad699da68794b712a0929dc6c318c037c1adc32bfae54b9f1519dac08cc23cf6bac25f710e8899971074f695028176f756c1",
    "2.2.6": "02f49682a8c84f8c5c09e5e7f9c47c2be0e446882907d64e55e67b1964434f8c50f23f03a021bad48e35d598280a0b83ecd3197b6677714f5396bbedadb21c13",
}
CATALOG = "c21657322ce526b7fef4db6c08dd80ee2b6d0c8ca43f4eefc1b5422f865031bd"
TOOLS = "5851a6b19b36c0f56bea513043215a3210f910d38285c3591042f8e00669415e"


def stage(source, dest, expected, algorithm="sha256"):
    with open(source, "rb") as handle:
        if hashlib.file_digest(handle, algorithm).hexdigest() != expected:
            raise ValueError(f"Digest mismatch for {source.name}")
    if dest.exists():
        with open(dest, "rb") as handle:
            if hashlib.file_digest(handle, algorithm).hexdigest() != expected:
                raise ValueError(f"Select an empty output directory. Conflict at {dest.name}")
        return
    # Copy through a sibling temporary file so a failed transfer can be resumed.
    temporary = dest.with_suffix(".partial")
    shutil.copyfile(source, temporary)
    os.replace(temporary, dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--releases", required=True, type=Path, help="Directory containing 3.0.zip and 2.2.6.zip")
    parser.add_argument("--mods", required=True, type=Path, help="Directory containing catalog.json and per-mod/")
    parser.add_argument("--tools", required=True, type=Path, help="Scoped 64x 3D tools ZIP")
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    stage(args.mods / "catalog.json", args.out / "catalog.json", CATALOG)
    for version, digest in BASES.items():
        stage(args.releases / (version + ".zip"), args.out / f"release-{version}.zip", digest, "sha512")
    stage(args.tools, args.out / "tools-3d.zip", TOOLS)
    for key, item in json.loads((args.out / "catalog.json").read_bytes())["packs"].items():
        stage(args.mods / "per-mod" / item["zip"], args.out / (key + ".zip"), item["sha256"])
        if audio := item.get("audio"):
            stage(args.mods / "per-mod" / "audio" / audio["zip"], args.out / (key + ".audio.zip"), audio["sha256"])
    print("Verified both releases and all compatibility sources.")

