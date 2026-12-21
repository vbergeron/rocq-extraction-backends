(subdir
 adt
 (rule
  (package rocq-extraction-typescript)
  (deps adt.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to adt.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction adt.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff adt.ts adt.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py adt.log)
  (action (run python3 ../check_ts.py adt.log))))

(subdir
 basic
 (rule
  (package rocq-extraction-typescript)
  (deps basic.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to basic.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction basic.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff basic.ts basic.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py basic.log)
  (action (run python3 ../check_ts.py basic.log))))

(subdir
 basic_types
 (rule
  (targets basic_types.log BasicTypes.ts)
  (package rocq-extraction-typescript)
  (deps basic_types.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to basic_types.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction basic_types.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff basic_types.out basic_types.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff basic_types.ts BasicTypes.ts)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py BasicTypes.ts basic_types.main.ts)
  (action (run python3 ../check_ts.py BasicTypes.ts basic_types.main.ts)))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (deps basic_types.main.ts BasicTypes.ts)
  (action
   (with-stdout-to basic_types.main.log
    (run node --experimental-strip-types --no-warnings basic_types.main.ts))))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (action (diff basic_types.main.out basic_types.main.log))))

(subdir
 coinductive
 (rule
  (package rocq-extraction-typescript)
  (deps coinductive.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to coinductive.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction coinductive.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff coinductive.ts coinductive.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py coinductive.log)
  (action (run python3 ../check_ts.py coinductive.log))))

(subdir
 custom
 (rule
  (targets custom.log Custom.ts)
  (package rocq-extraction-typescript)
  (deps custom.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to custom.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction custom.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff custom.out custom.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff custom.ts Custom.ts)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py Custom.ts custom.main.ts)
  (action (run python3 ../check_ts.py Custom.ts custom.main.ts)))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (deps custom.main.ts Custom.ts)
  (action
   (with-stdout-to custom.main.log
    (run node --experimental-strip-types --no-warnings custom.main.ts))))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (action (diff custom.main.out custom.main.log))))

(subdir
 dummy_params
 (rule
  (package rocq-extraction-typescript)
  (deps dummy_params.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to dummy_params.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction dummy_params.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff dummy_params.ts dummy_params.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py dummy_params.log)
  (action (run python3 ../check_ts.py dummy_params.log))))

(subdir
 generic_calls
 (rule
  (package rocq-extraction-typescript)
  (deps generic_calls.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to generic_calls.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction generic_calls.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff generic_calls.ts generic_calls.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py generic_calls.log)
  (action (run python3 ../check_ts.py generic_calls.log))))

(subdir
 identifiers
 (rule
  (package rocq-extraction-typescript)
  (deps identifiers.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to identifiers.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction identifiers.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff identifiers.ts identifiers.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py identifiers.log)
  (action (run python3 ../check_ts.py identifiers.log))))

(subdir
 keywords
 (rule
  (package rocq-extraction-typescript)
  (deps keywords.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to keywords.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction keywords.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff keywords.ts keywords.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py keywords.log)
  (action (run python3 ../check_ts.py keywords.log))))

(subdir
 local_fix
 (rule
  (package rocq-extraction-typescript)
  (deps local_fix.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to local_fix.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction local_fix.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff local_fix.ts local_fix.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py local_fix.log)
  (action (run python3 ../check_ts.py local_fix.log))))

(subdir
 local_mutual_fix
 (rule
  (package rocq-extraction-typescript)
  (deps local_mutual_fix.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to local_mutual_fix.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction local_mutual_fix.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff local_mutual_fix.ts local_mutual_fix.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py local_mutual_fix.log)
  (action (run python3 ../check_ts.py local_mutual_fix.log))))

(subdir
 logical_empty
 (rule
  (package rocq-extraction-typescript)
  (deps logical_empty.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to logical_empty.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction logical_empty.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff logical_empty.ts logical_empty.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py logical_empty.log)
  (action (run python3 ../check_ts.py logical_empty.log))))

(subdir
 modules
 (rule
  (package rocq-extraction-typescript)
  (deps modules.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to modules.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction modules.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff modules.ts modules.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py modules.log)
  (action (run python3 ../check_ts.py modules.log))))

(subdir
 mutual_ind
 (rule
  (package rocq-extraction-typescript)
  (deps mutual_ind.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to mutual_ind.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction mutual_ind.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff mutual_ind.ts mutual_ind.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py mutual_ind.log)
  (action (run python3 ../check_ts.py mutual_ind.log))))

(subdir
 nat_bigint
 (rule
  (targets nat_bigint.log NatBigInt.ts)
  (package rocq-extraction-typescript)
  (deps nat_bigint.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to nat_bigint.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction nat_bigint.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff nat_bigint.out nat_bigint.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff nat_bigint.ts NatBigInt.ts)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py NatBigInt.ts nat_bigint.main.ts)
  (action (run python3 ../check_ts.py NatBigInt.ts nat_bigint.main.ts)))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (deps nat_bigint.main.ts NatBigInt.ts)
  (action
   (with-stdout-to nat_bigint.main.log
    (run node --experimental-strip-types --no-warnings nat_bigint.main.ts))))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (action (diff nat_bigint.main.out nat_bigint.main.log))))

(subdir
 partial_app
 (rule
  (targets partial_app.log PartialApp.ts)
  (package rocq-extraction-typescript)
  (deps partial_app.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to partial_app.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction partial_app.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff partial_app.out partial_app.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff partial_app.ts PartialApp.ts)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py PartialApp.ts partial_app.main.ts)
  (action (run python3 ../check_ts.py PartialApp.ts partial_app.main.ts)))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (deps partial_app.main.ts PartialApp.ts)
  (action
   (with-stdout-to partial_app.main.log
    (run node --experimental-strip-types --no-warnings partial_app.main.ts))))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (action (diff partial_app.main.out partial_app.main.log))))

(subdir
 patterns
 (rule
  (package rocq-extraction-typescript)
  (deps patterns.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to patterns.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction patterns.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff patterns.ts patterns.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py patterns.log)
  (action (run python3 ../check_ts.py patterns.log))))

(subdir
 poly
 (rule
  (package rocq-extraction-typescript)
  (deps poly.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to poly.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction poly.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff poly.ts poly.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py poly.log)
  (action (run python3 ../check_ts.py poly.log))))

(subdir
 records
 (rule
  (package rocq-extraction-typescript)
  (deps records.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to records.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction records.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff records.ts records.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py records.log)
  (action (run python3 ../check_ts.py records.log))))

(subdir
 singleton_keep
 (rule
  (package rocq-extraction-typescript)
  (deps singleton_keep.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to singleton_keep.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction singleton_keep.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff singleton_keep.ts singleton_keep.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py singleton_keep.log)
  (action (run python3 ../check_ts.py singleton_keep.log))))

(subdir
 typing
 (rule
  (package rocq-extraction-typescript)
  (deps typing.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to typing.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction typing.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff typing.ts typing.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py typing.log)
  (action (run python3 ../check_ts.py typing.log))))

(subdir
 wildcards
 (rule
  (package rocq-extraction-typescript)
  (deps wildcards.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to wildcards.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction wildcards.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff wildcards.ts wildcards.log)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py wildcards.log)
  (action (run python3 ../check_ts.py wildcards.log))))

(subdir
 z_bigint
 (rule
  (targets z_bigint.log ZBigInt.ts)
  (package rocq-extraction-typescript)
  (deps z_bigint.v (package rocq-extraction-typescript))
  (action
   (with-outputs-to z_bigint.log
    (run rocq c -q -test-mode -Q ../../../theories/typescript TypeScriptExtraction z_bigint.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff z_bigint.out z_bigint.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-typescript)
  (action (diff z_bigint.ts ZBigInt.ts)))

 (rule
  (alias tsc)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:tsc})
  (deps ../check_ts.py ZBigInt.ts z_bigint.main.ts)
  (action (run python3 ../check_ts.py ZBigInt.ts z_bigint.main.ts)))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (deps z_bigint.main.ts ZBigInt.ts)
  (action
   (with-stdout-to z_bigint.main.log
    (run node --experimental-strip-types --no-warnings z_bigint.main.ts))))

 (rule
  (alias node)
  (package rocq-extraction-typescript)
  (enabled_if %{bin-available:node})
  (action (diff z_bigint.main.out z_bigint.main.log))))

