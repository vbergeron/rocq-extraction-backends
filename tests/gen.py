# Regenerates the dune.inc of the tests of one backend: run from
# tests/<language>/ as `python3 ../gen.py <language>`. Each test lives in
# its own directory <t>/, with <t>.v and its expected output (<ext> is
# the backend's file suffix, .scala or .ts):
#
# - <t><ext> alone: the output of `rocq c` on <t>.v is a single
#   extracted file, and is compared with it.
# - <t>.out alone: the output of `rocq c` is something else (error
#   messages, several extractions), and is compared with it.
# - <t>.out and <t><ext>: <t>.v also writes a file with
#   [Extraction "name" ...]; the output of `rocq c` is compared with
#   <t>.out and name<ext> with <t><ext>.
#
# The extracted code is also checked by the backend's compiler, when it
# is installed: scalac (alias scalac) for every output, tsc (alias tsc)
# for the extracted files only (the TypeScript outputs of `rocq c` are
# not split into files). TypeScript tests may also have a
# <t>.main.ts, which imports the written file and prints values: it is
# run with Node (alias node, when node is installed), and its output
# compared with <t>.main.out. Run with `dune build @gen --auto-promote`.
#
# Every rule belongs to the backend's package, so that `dune build -p`
# of another package of the repository leaves them out.
import glob, os, re, sys

LANGUAGES = {
    "scala": dict(ext=".scala", theory="ScalaExtraction",
                  package="rocq-extraction-scala", checker="check_scala.py",
                  alias="scalac", check_logs=True),
    "typescript": dict(ext=".ts", theory="TypeScriptExtraction",
                       package="rocq-extraction-typescript", checker="check_ts.py",
                       alias="tsc", check_logs=False),
}

lang = sys.argv[1]
L = LANGUAGES[lang]
ext, package, checker, alias = L["ext"], L["package"], L["checker"], L["alias"]

tests = sorted(os.path.dirname(f) for f in glob.glob("*/*.v")
               if os.path.basename(f) == os.path.dirname(f) + ".v")
for t in tests:
    has_out = os.path.exists(f"{t}/{t}.out")
    src = open(f"{t}/{t}.v").read()
    written = re.search(r'^Extraction "(\w+)"', src, re.M)
    if has_out and written:
        file = written.group(1) + ext
        targets = f"\n  (targets {t}.log {file})"
        diffs = [(f"{t}.out", f"{t}.log"), (f"{t}{ext}", file)]
        checked = file
    else:
        file = None
        targets = ""
        diffs = [(f"{t}.out" if has_out else f"{t}{ext}", f"{t}.log")]
        checked = f"{t}.log" if L["check_logs"] or not has_out else None
    rules = [f"""(subdir
 {t}
 (rule{targets}
  (package {package})
  (deps {t}.v (package {package}))
  (action
   (with-outputs-to {t}.log
    (run rocq c -q -test-mode -Q ../../../theories/{lang} {L["theory"]} {t}.v))))"""]
    for expected, actual in diffs:
        rules.append(f"""
 (rule
  (alias runtest)
  (package {package})
  (action (diff {expected} {actual})))""")
    if checked:
        # A runtime test's main file is checked along with the file it imports.
        main = f"{t}.main.ts"
        if file and checked == file and os.path.exists(f"{t}/{main}"):
            checked = f"{checked} {main}"
        rules.append(f"""
 (rule
  (alias {alias})
  (package {package})
  (enabled_if %{{bin-available:{alias}}})
  (deps ../{checker} {checked})
  (action (run python3 ../{checker} {checked})))""")
    if file and os.path.exists(f"{t}/{t}.main.ts"):
        rules.append(f"""
 (rule
  (alias node)
  (package {package})
  (enabled_if %{{bin-available:node}})
  (deps {t}.main.ts {file})
  (action
   (with-stdout-to {t}.main.log
    (run node --experimental-strip-types --no-warnings {t}.main.ts))))

 (rule
  (alias node)
  (package {package})
  (enabled_if %{{bin-available:node}})
  (action (diff {t}.main.out {t}.main.log)))""")
    print("\n".join(rules) + ")\n")
