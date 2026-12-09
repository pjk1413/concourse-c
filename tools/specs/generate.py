"""One-off generator for the initial specs (see specs_data.py). Refuses to overwrite an existing spec.md."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from specs_data import S  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
bullets = lambda xs: "\n".join(f"- {x}" for x in xs) if xs else "- none"
for s in S:
    d = ROOT / "specs" / f"{s['id']}-{s['slug']}"
    d.mkdir(parents=True, exist_ok=True)
    p = d / "spec.md"
    if p.exists():
        continue
    deps = ", ".join(s["deps"]) if s["deps"] else "none"
    p.write_text(f"""# {s['id']} · {s['title']}

## Status
{s['status']}

## Linear
TBD

## Lane
{s['lane']}

## Wave
{s['wave']}

## Depends on
{deps}

## Owns paths
{bullets(s['owns'])}

## Design
{s['design']}

## Why
{s['why']}

## Scope
In:
{bullets(s['scope_in'])}

Out:
{bullets(s['scope_out'])}

## Acceptance criteria
{chr(10).join(f'- [ ] {a}' for a in s['ac'])}

## Verification
{bullets(s['verify'])}

## Escalate
{bullets(s['escalate'])}
""")
    (d / "progress.md").write_text(f"# {s['id']} progress\n\nAppend-only log: date, agent, what was done, commands run and results, next step.\n")
print(f"{len(S)} specs")
