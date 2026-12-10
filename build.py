from pathlib import Path
import json

projects = [
    p.name
    for p in Path("projects").glob("*.md")
]

Path("projects/index.json").write_text(
    json.dumps(projects, indent=2)
)
