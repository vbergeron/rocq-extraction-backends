(** Extraction of [bool] and [sumbool] to TypeScript's [boolean], the
    TypeScript analogue of [ExtrOcamlBasic]: [Require] it next to
    [TypeScriptExtraction] to opt in. A [match] on them becomes a
    [switch] on [true] and [false].

    [option], [list], [prod] and [sum] keep their extracted tagged
    unions: TypeScript has no standard type that holds exactly their
    values ([undefined] would conflate [None] with [Some None], an
    array is not a cons list). *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extract Inductive bool => "boolean" [ "true" "false" ].

(** Same as [ExtrOcamlBasic]: [sumbool] as [bool], forgetting its
    logical content. *)
Extract Inductive sumbool => "boolean" [ "true" "false" ].

(** [Extract Constant], not [Extract Inlined Constant]: each one is
    then declared with its type
    ([const andb: (_: boolean) => (_: boolean) => boolean = ...]),
    which types the parameters of the lambdas below. *)
Extract Constant andb => "a => b => a && b".
Extract Constant orb => "a => b => a || b".
Extract Constant implb => "a => b => !a || b".
Extract Constant xorb => "a => b => a !== b".
Extract Constant negb => "b => !b".
