"""Build an install-ready ZIP with manifest.json at the archive root."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ("manifest.json", "background.js", "tracking-core.mjs",
           "popup.html", "popup.js", "style.css",
           "icons/icon16.png", "icons/icon48.png", "icons/icon128.png")

def package(output):
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    references = [manifest["background"]["service_worker"], manifest["action"]["default_popup"],
                  *manifest["icons"].values(), *manifest["action"]["default_icon"].values()]
    if not set(references).issubset(RUNTIME):
        raise ValueError("Manifest refers to a file missing from the runtime allowlist")
    for name in RUNTIME:
        path = ROOT / name
        if not path.is_file() or path.stat().st_size == 0:
            raise ValueError(f"Missing or empty runtime asset: {name}")
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "w", ZIP_DEFLATED) as archive:
        for name in RUNTIME:
            archive.write(ROOT / name, name)
    with ZipFile(output) as archive:
        if set(archive.namelist()) != set(RUNTIME) or archive.testzip() is not None:
            raise ValueError("Invalid extension archive")
        assert json.loads(archive.read("manifest.json")) == manifest
    print(f"Created {output}: {len(RUNTIME)} files; manifest at archive root")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist/time-tracker-pro.zip")
    package(parser.parse_args().output)
