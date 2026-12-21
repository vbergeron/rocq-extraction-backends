(subdir
 adt
 (rule
  (package rocq-extraction-scala)
  (deps adt.v (package rocq-extraction-scala))
  (action
   (with-outputs-to adt.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction adt.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff adt.scala adt.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py adt.log)
  (action (run python3 ../check_scala.py adt.log))))

(subdir
 basic
 (rule
  (package rocq-extraction-scala)
  (deps basic.v (package rocq-extraction-scala))
  (action
   (with-outputs-to basic.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction basic.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff basic.scala basic.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py basic.log)
  (action (run python3 ../check_scala.py basic.log))))

(subdir
 basic_ops
 (rule
  (package rocq-extraction-scala)
  (deps basic_ops.v (package rocq-extraction-scala))
  (action
   (with-outputs-to basic_ops.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction basic_ops.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff basic_ops.scala basic_ops.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py basic_ops.log)
  (action (run python3 ../check_scala.py basic_ops.log))))

(subdir
 basic_types
 (rule
  (package rocq-extraction-scala)
  (deps basic_types.v (package rocq-extraction-scala))
  (action
   (with-outputs-to basic_types.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction basic_types.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff basic_types.scala basic_types.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py basic_types.log)
  (action (run python3 ../check_scala.py basic_types.log))))

(subdir
 coinductive
 (rule
  (package rocq-extraction-scala)
  (deps coinductive.v (package rocq-extraction-scala))
  (action
   (with-outputs-to coinductive.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction coinductive.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff coinductive.scala coinductive.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py coinductive.log)
  (action (run python3 ../check_scala.py coinductive.log))))

(subdir
 corelib
 (rule
  (package rocq-extraction-scala)
  (deps corelib.v (package rocq-extraction-scala))
  (action
   (with-outputs-to corelib.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction corelib.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff corelib.scala corelib.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py corelib.log)
  (action (run python3 ../check_scala.py corelib.log))))

(subdir
 custom_nat
 (rule
  (package rocq-extraction-scala)
  (deps custom_nat.v (package rocq-extraction-scala))
  (action
   (with-outputs-to custom_nat.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction custom_nat.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff custom_nat.scala custom_nat.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py custom_nat.log)
  (action (run python3 ../check_scala.py custom_nat.log))))

(subdir
 dummy_params
 (rule
  (package rocq-extraction-scala)
  (deps dummy_params.v (package rocq-extraction-scala))
  (action
   (with-outputs-to dummy_params.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction dummy_params.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff dummy_params.scala dummy_params.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py dummy_params.log)
  (action (run python3 ../check_scala.py dummy_params.log))))

(subdir
 filename
 (rule
  (targets filename.log answer_file.scala)
  (package rocq-extraction-scala)
  (deps filename.v (package rocq-extraction-scala))
  (action
   (with-outputs-to filename.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction filename.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff filename.out filename.log)))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff filename.scala answer_file.scala)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py answer_file.scala)
  (action (run python3 ../check_scala.py answer_file.scala))))

(subdir
 generic_calls
 (rule
  (package rocq-extraction-scala)
  (deps generic_calls.v (package rocq-extraction-scala))
  (action
   (with-outputs-to generic_calls.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction generic_calls.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff generic_calls.scala generic_calls.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py generic_calls.log)
  (action (run python3 ../check_scala.py generic_calls.log))))

(subdir
 header_comment
 (rule
  (package rocq-extraction-scala)
  (deps header_comment.v (package rocq-extraction-scala))
  (action
   (with-outputs-to header_comment.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction header_comment.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff header_comment.scala header_comment.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py header_comment.log)
  (action (run python3 ../check_scala.py header_comment.log))))

(subdir
 identifiers
 (rule
  (package rocq-extraction-scala)
  (deps identifiers.v (package rocq-extraction-scala))
  (action
   (with-outputs-to identifiers.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction identifiers.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff identifiers.scala identifiers.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py identifiers.log)
  (action (run python3 ../check_scala.py identifiers.log))))

(subdir
 inlined
 (rule
  (package rocq-extraction-scala)
  (deps inlined.v (package rocq-extraction-scala))
  (action
   (with-outputs-to inlined.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction inlined.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff inlined.scala inlined.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py inlined.log)
  (action (run python3 ../check_scala.py inlined.log))))

(subdir
 keywords
 (rule
  (package rocq-extraction-scala)
  (deps keywords.v (package rocq-extraction-scala))
  (action
   (with-outputs-to keywords.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction keywords.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff keywords.scala keywords.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py keywords.log)
  (action (run python3 ../check_scala.py keywords.log))))

(subdir
 local_fix
 (rule
  (package rocq-extraction-scala)
  (deps local_fix.v (package rocq-extraction-scala))
  (action
   (with-outputs-to local_fix.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction local_fix.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff local_fix.scala local_fix.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py local_fix.log)
  (action (run python3 ../check_scala.py local_fix.log))))

(subdir
 local_mutual_fix
 (rule
  (package rocq-extraction-scala)
  (deps local_mutual_fix.v (package rocq-extraction-scala))
  (action
   (with-outputs-to local_mutual_fix.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction local_mutual_fix.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff local_mutual_fix.scala local_mutual_fix.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py local_mutual_fix.log)
  (action (run python3 ../check_scala.py local_mutual_fix.log))))

(subdir
 logical_empty
 (rule
  (package rocq-extraction-scala)
  (deps logical_empty.v (package rocq-extraction-scala))
  (action
   (with-outputs-to logical_empty.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction logical_empty.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff logical_empty.scala logical_empty.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py logical_empty.log)
  (action (run python3 ../check_scala.py logical_empty.log))))

(subdir
 modules
 (rule
  (package rocq-extraction-scala)
  (deps modules.v (package rocq-extraction-scala))
  (action
   (with-outputs-to modules.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction modules.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff modules.scala modules.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py modules.log)
  (action (run python3 ../check_scala.py modules.log))))

(subdir
 mutual
 (rule
  (package rocq-extraction-scala)
  (deps mutual.v (package rocq-extraction-scala))
  (action
   (with-outputs-to mutual.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction mutual.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff mutual.scala mutual.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py mutual.log)
  (action (run python3 ../check_scala.py mutual.log))))

(subdir
 mutual_ind
 (rule
  (package rocq-extraction-scala)
  (deps mutual_ind.v (package rocq-extraction-scala))
  (action
   (with-outputs-to mutual_ind.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction mutual_ind.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff mutual_ind.scala mutual_ind.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py mutual_ind.log)
  (action (run python3 ../check_scala.py mutual_ind.log))))

(subdir
 nat_bigint
 (rule
  (package rocq-extraction-scala)
  (deps nat_bigint.v (package rocq-extraction-scala))
  (action
   (with-outputs-to nat_bigint.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction nat_bigint.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff nat_bigint.scala nat_bigint.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py nat_bigint.log)
  (action (run python3 ../check_scala.py nat_bigint.log))))

(subdir
 package
 (rule
  (package rocq-extraction-scala)
  (deps package.v (package rocq-extraction-scala))
  (action
   (with-outputs-to package.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction package.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff package.out package.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py package.log)
  (action (run python3 ../check_scala.py package.log))))

(subdir
 patterns
 (rule
  (package rocq-extraction-scala)
  (deps patterns.v (package rocq-extraction-scala))
  (action
   (with-outputs-to patterns.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction patterns.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff patterns.scala patterns.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py patterns.log)
  (action (run python3 ../check_scala.py patterns.log))))

(subdir
 poly
 (rule
  (package rocq-extraction-scala)
  (deps poly.v (package rocq-extraction-scala))
  (action
   (with-outputs-to poly.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction poly.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff poly.scala poly.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py poly.log)
  (action (run python3 ../check_scala.py poly.log))))

(subdir
 pure_custom_match
 (rule
  (package rocq-extraction-scala)
  (deps pure_custom_match.v (package rocq-extraction-scala))
  (action
   (with-outputs-to pure_custom_match.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction pure_custom_match.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff pure_custom_match.scala pure_custom_match.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py pure_custom_match.log)
  (action (run python3 ../check_scala.py pure_custom_match.log))))

(subdir
 pure_functions
 (rule
  (package rocq-extraction-scala)
  (deps pure_functions.v (package rocq-extraction-scala))
  (action
   (with-outputs-to pure_functions.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction pure_functions.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff pure_functions.out pure_functions.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py pure_functions.log)
  (action (run python3 ../check_scala.py pure_functions.log))))

(subdir
 records
 (rule
  (package rocq-extraction-scala)
  (deps records.v (package rocq-extraction-scala))
  (action
   (with-outputs-to records.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction records.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff records.scala records.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py records.log)
  (action (run python3 ../check_scala.py records.log))))

(subdir
 singleton_keep
 (rule
  (package rocq-extraction-scala)
  (deps singleton_keep.v (package rocq-extraction-scala))
  (action
   (with-outputs-to singleton_keep.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction singleton_keep.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff singleton_keep.scala singleton_keep.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py singleton_keep.log)
  (action (run python3 ../check_scala.py singleton_keep.log))))

(subdir
 strings
 (rule
  (package rocq-extraction-scala)
  (deps strings.v (package rocq-extraction-scala))
  (action
   (with-outputs-to strings.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction strings.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff strings.scala strings.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py strings.log)
  (action (run python3 ../check_scala.py strings.log))))

(subdir
 type_defs
 (rule
  (package rocq-extraction-scala)
  (deps type_defs.v (package rocq-extraction-scala))
  (action
   (with-outputs-to type_defs.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction type_defs.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff type_defs.scala type_defs.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py type_defs.log)
  (action (run python3 ../check_scala.py type_defs.log))))

(subdir
 typing
 (rule
  (package rocq-extraction-scala)
  (deps typing.v (package rocq-extraction-scala))
  (action
   (with-outputs-to typing.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction typing.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff typing.scala typing.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py typing.log)
  (action (run python3 ../check_scala.py typing.log))))

(subdir
 z_bigint
 (rule
  (package rocq-extraction-scala)
  (deps z_bigint.v (package rocq-extraction-scala))
  (action
   (with-outputs-to z_bigint.log
    (run rocq c -q -test-mode -Q ../../../theories/scala ScalaExtraction z_bigint.v))))

 (rule
  (alias runtest)
  (package rocq-extraction-scala)
  (action (diff z_bigint.scala z_bigint.log)))

 (rule
  (alias scalac)
  (package rocq-extraction-scala)
  (enabled_if %{bin-available:scalac})
  (deps ../check_scala.py z_bigint.log)
  (action (run python3 ../check_scala.py z_bigint.log))))

