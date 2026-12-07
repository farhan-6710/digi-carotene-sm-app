"""Replace inline `import("x").Name` type references with top-level `import type`.

Usage: python3 scripts/refactor/fix-inline-imports.py <file> [<file> ...]
Then run: bunx tsc -p tsconfig.app.json --noEmit
Refactor-only helper (see docs/PLAYBOOK.md). Delete in the Phase 5 sweep.
"""
import re
import sys

INLINE = re.compile(r'import\("([^"]+)"\)\.(\w+)')


def add_imports(text: str, wanted: dict[str, set[str]]) -> str:
    lines = text.split("\n")
    for module, names in wanted.items():
        pattern = re.compile(r'^import type \{ (.*) \} from "' + re.escape(module) + r'";$')
        hit = next((i for i, l in enumerate(lines) if pattern.match(l)), None)
        if hit is not None:
            have = set(pattern.match(lines[hit]).group(1).split(", "))
            lines[hit] = f'import type {{ {", ".join(sorted(have | names))} }} from "{module}";'
            continue
        last_import = max((i for i, l in enumerate(lines) if l.startswith("import ") or l.startswith("} from ")), default=-1)
        new_line = f'import type {{ {", ".join(sorted(names))} }} from "{module}";'
        lines[last_import + 1:last_import + 1] = [new_line] if last_import >= 0 else [new_line, ""]
    return "\n".join(lines)


def fix(path: str) -> None:
    text = open(path).read()
    wanted: dict[str, set[str]] = {}
    for module, name in INLINE.findall(text):
        wanted.setdefault(module, set()).add(name)
    if not wanted:
        return
    text = INLINE.sub(lambda m: m.group(2), text)
    open(path, "w").write(add_imports(text, wanted))
    print(f"{path}: {sum(len(v) for v in wanted.values())} names")


for file_path in sys.argv[1:]:
    fix(file_path)
