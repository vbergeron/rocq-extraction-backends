(lang dune 3.21)
(using rocq 0.11)

(name rocq-extraction-scala)

(generate_opam_files true)

(license LGPL-2.1-only)

(maintainers "Valentin Bergeron <bergeron.valentin@gmail.com>")

(authors "Valentin Bergeron")

(source
 (github vbergeron/rocq-extraction-backends))

(package
 (name rocq-extraction-mltyping)
 (synopsis "Type reconstruction for Rocq's extracted MiniML code")
 (description
  "A library for the extraction backends of statically typed languages: it rebuilds the types of the MiniML terms that Rocq's extraction produces, independently of the target language.")
 (depends
  (rocq-runtime (>= 9.4~))))

(package
 (name rocq-extraction-scala)
 (synopsis "Scala 3 extraction backend for the Rocq Prover")
 (description
  "A Rocq plugin adding Scala as a target language of extraction: once loaded, `Extraction Language Scala` makes the extraction commands produce Scala 3 source.")
 (depends
  (rocq-runtime (>= 9.4~))
  (rocq-core (>= 9.4~))
  (rocq-extraction-mltyping (= :version))))

(package
 (name rocq-extraction-typescript)
 (synopsis "TypeScript extraction backend for the Rocq Prover")
 (description
  "A Rocq plugin adding TypeScript as a target language of extraction: once loaded, `Extraction Language TypeScript` makes the extraction commands produce TypeScript source.")
 (depends
  (rocq-runtime (>= 9.4~))
  (rocq-core (>= 9.4~))
  (rocq-extraction-mltyping (= :version))))
