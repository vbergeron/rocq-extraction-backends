# Type-checks an extracted TypeScript file with tsc: strict, and limited
# to the syntax Node's type stripping can run (--erasableSyntaxOnly).
# Rocq's messages before the code (warnings, e.g. about axioms) are
# skipped: the code starts at its first declaration or comment. Further
# files (a <t>.main.ts importing the extracted file) are checked along,
# as they are.
import os, re, shutil, subprocess, sys, tempfile

src, extra = sys.argv[1], sys.argv[2:]
lines = open(src).readlines()
start = next((i for i, l in enumerate(lines) if re.match(r"(export |const |/\*)", l)), None)
if start is None:
    sys.exit(f"{src}: no TypeScript code found")
with tempfile.TemporaryDirectory() as d:
    name = os.path.splitext(os.path.basename(src))[0] + ".ts"
    with open(os.path.join(d, name), "w") as f:
        f.writelines(lines[start:])
    for e in extra:
        shutil.copy(e, d)
    r = subprocess.run(
        ["tsc", "--noEmit", "--strict", "--target", "es2022", "--module", "es2022",
         "--isolatedModules", "--erasableSyntaxOnly", "--allowImportingTsExtensions",
         name] + [os.path.basename(e) for e in extra],
        cwd=d, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout + r.stderr)
        sys.exit(f"{' '.join(sys.argv[1:])}: tsc failed")
