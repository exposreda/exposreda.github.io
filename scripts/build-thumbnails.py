from pathlib import Path
from PIL import Image
import json

root = Path("assets")
out = root / "thumbs"
manifest = {}
for folder in ("events", "expik", "expik06818", "expik06819"):
    for source in sorted((root / folder).glob("*.webp")):
        try:
            with Image.open(source) as image:
                if getattr(image, "is_animated", False):
                    continue
                target = out / folder / source.name
                target.parent.mkdir(parents=True, exist_ok=True)
                if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
                    image.thumbnail((480, 480), Image.Resampling.LANCZOS)
                    image.save(target, "WEBP", quality=82, method=6)
                if target.stat().st_size < source.stat().st_size:
                    manifest[source.as_posix()] = target.as_posix()
                else:
                    target.unlink(missing_ok=True)
        except Exception as exc:
            raise RuntimeError(f"Thumbnail failed: {source}") from exc
out.mkdir(parents=True, exist_ok=True)
(out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n", encoding="utf-8")
print(f"Generated {len(manifest)} thumbnail mappings")
