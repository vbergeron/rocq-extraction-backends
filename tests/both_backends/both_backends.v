(* Both backends loaded in one session: each [Extraction Language]
   selects its own. Run by CI against the installed packages (it needs
   both, so it is not a dune test of either one):
   rocq c -q both_backends.v, compared with both_backends.out. *)

From ScalaExtraction Require Import ScalaExtraction.
From TypeScriptExtraction Require Import TypeScriptExtraction.

Definition two := S (S O).

Extraction Language Scala.
Extraction two.

Extraction Language TypeScript.
Extraction two.

Extraction Language Scala.
Extraction two.
