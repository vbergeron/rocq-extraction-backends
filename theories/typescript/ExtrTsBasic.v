(** Extraction of the basic Corelib datatypes to TypeScript's own, the
    TypeScript analogue of [ExtrOcamlBasic]: [Require] it next to
    [TypeScriptExtraction] to opt in. Each mapping is exact - a
    TypeScript value of the target type is always a valid value of the
    Rocq type and conversely:
    - [bool] and [sumbool] to [boolean], a [match] on them a [switch] on
      [true] and [false];
    - [prod] to the tuple [readonly [A, B]], a pair [[a, b]];
    - [unit] to [undefined].

    [option], [list] and [sum] keep their extracted tagged unions:
    TypeScript has no standard type that holds exactly their values
    ([A | undefined] would conflate [None] with [Some None], an array
    is not a cons list). *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extract Inductive bool => "boolean" [ "true" "false" ].

(** Same as [ExtrOcamlBasic]: [sumbool] as [bool], forgetting its
    logical content. *)
Extract Inductive sumbool => "boolean" [ "true" "false" ].

(** An empty constructor name makes the pairs native tuples, built
    [[a, b]] and read [p[0]], [p[1]]; [%1] and [%2] stand for the type
    arguments. *)
Extract Inductive prod => "readonly [%1, %2]" [ "" ].

Extract Inductive unit => "undefined" [ "undefined" ].

(** [Extract Constant], not [Extract Inlined Constant]: each one is
    then declared with its type
    ([const andb: (_: boolean) => (_: boolean) => boolean = ...]),
    which types the parameters of the lambdas below. *)
Extract Constant andb => "a => b => a && b".
Extract Constant orb => "a => b => a || b".
Extract Constant implb => "a => b => !a || b".
Extract Constant xorb => "a => b => a !== b".
Extract Constant negb => "b => !b".
Extract Constant fst => "p => p[0]".
Extract Constant snd => "p => p[1]".
