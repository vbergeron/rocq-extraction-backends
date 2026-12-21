(** Loads the extraction plugin together with its TypeScript backend.
    Then [Extraction Language TypeScript.] selects TypeScript as the
    target language of the extraction commands. *)

From Corelib Require Export Extraction.

Declare ML Module "rocq-extraction-typescript.plugin".
