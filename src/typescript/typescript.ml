(************************************************************************)
(*         *      The Rocq Prover / The Rocq Development Team           *)
(*  v      *         Copyright INRIA, CNRS and contributors             *)
(* <O___,, * (see version control and CREDITS file for authors & dates) *)
(*   \VV/  **************************************************************)
(*    //   *    This file is distributed under the terms of the         *)
(*         *     GNU Lesser General Public License Version 2.1          *)
(*         *     (see LICENSE file for the text of the license)         *)
(************************************************************************)

(*s Production of TypeScript syntax. *)

(* Each definition is first typed by [Mltyping], then printed from its
   typed form with every type TypeScript needs written out, as the
   Scala backend does. The choices (see docs/typescript.md):

   - an inductive type is a union of object types tagged by a [tag]
     field holding the constructor's name, a record an object type
     with one field per projection; each constructor is a function;
   - global functions and constructors take all their parameters at
     once ([f(a, b)]); every function value is curried
     ([(a: A) => (b: B) => c]). A global applied to fewer arguments
     than its arity, or used as a value, is wrapped into a curried
     function (see [pp_call]);
   - a [match] is a [switch] (or an [if] chain) in statement position,
     an immediately applied arrow function elsewhere;
   - modules are flattened, as Rocq already makes every name of the
     file unique;
   - unknown types are [unknown], and [Mltyping]'s coercions are casts
     through [unknown]. *)

open Pp
open CErrors
open Util
open Names
open Extraction_plugin
open Table
open Miniml
open Mlutil
open Common
open Mltyping

(*s Renaming issues. *)

let keywords =
  List.fold_right (fun s -> Id.Set.add (Id.of_string s))
    [ (* JavaScript reserved words, strict mode and module code included *)
      "await"; "break"; "case"; "catch"; "class"; "const"; "continue";
      "debugger"; "default"; "delete"; "do"; "else"; "enum"; "export";
      "extends"; "false"; "finally"; "for"; "function"; "if"; "implements";
      "import"; "in"; "instanceof"; "interface"; "let"; "new"; "null";
      "package"; "private"; "protected"; "public"; "return"; "static";
      "super"; "switch"; "this"; "throw"; "true"; "try"; "typeof"; "var";
      "void"; "while"; "with"; "yield";
      (* Names that cannot be bound in strict mode, or that should not be
         shadowed *)
      "arguments"; "eval"; "undefined"; "NaN"; "Infinity"; "globalThis";
      (* TypeScript keywords and built-in type names *)
      "abstract"; "any"; "as"; "asserts"; "async"; "bigint"; "boolean";
      "constructor"; "declare"; "from"; "get"; "global"; "infer"; "is";
      "keyof"; "module"; "namespace"; "never"; "number"; "object"; "of";
      "readonly"; "require"; "satisfies"; "set"; "string"; "symbol";
      "type"; "unique"; "unknown"; "accessor"; "out"; "override";
      (* Standard globals used by the extracted code or its preludes *)
      "Array"; "BigInt"; "Boolean"; "Error"; "JSON"; "Math"; "Number";
      "Object"; "Promise"; "String"; "Symbol";
      (* Our own helpers and the usual extraction dummy identifiers *)
      "RocqLazy"; "_"; "__" ]
    Id.Set.empty

(* A Rocq identifier as a TypeScript one: TypeScript identifiers cannot
   contain an apostrophe, which becomes a dollar sign ([n'] is [n$]).
   No Rocq identifier contains a dollar sign, so two different names
   stay different, and no further renaming is needed. *)
let ts_ident s = String.map (fun c -> if c == '\'' then '$' else c) s

let pr_id id = str (ts_ident (Id.to_string id))

(* Note: do not shorten [str "foo" ++ fnl ()] into [str "foo\n"],
   the '\n' character interacts badly with the Format boxing mechanism *)

let pp_comment s = str "// " ++ hov 0 s ++ fnl ()
let pp_bracket_comment s = str "/* " ++ hov 0 s ++ str " */"

let pp_header_comment = function
  | None -> mt ()
  | Some com -> pp_bracket_comment com ++ fnl2 ()

(* A JavaScript string literal of the bytes of [s]. OCaml's own escapes
   ([\ddd]) are not JavaScript, and are a syntax error in a module. *)
let js_string s =
  let b = Buffer.create (String.length s + 2) in
  Buffer.add_char b '"';
  String.iter (fun c -> match c with
      | '"' -> Buffer.add_string b "\\\""
      | '\\' -> Buffer.add_string b "\\\\"
      | '\n' -> Buffer.add_string b "\\n"
      | '\r' -> Buffer.add_string b "\\r"
      | '\t' -> Buffer.add_string b "\\t"
      | c when Char.code c < 32 || Char.code c >= 127 ->
        Buffer.add_string b (Printf.sprintf "\\x%02x" (Char.code c))
      | c -> Buffer.add_char b c) s;
  Buffer.add_char b '"';
  Buffer.contents b

(* An expression throwing [msg]: an arrow function applied at once, as
   [throw] is a statement. Its type is [never], usable anywhere. *)
let pp_throw_expr msg = str "(() => { throw new Error(" ++ str (js_string msg) ++ str "); })()"

let pp_throw_stmt msg = str "throw new Error(" ++ str (js_string msg) ++ str ");"

(*s The structure being printed. *)

(* How a global is called: a function of [n > 0] parameters, called
   [f(a1, ..., an)]; a polymorphic definition without parameters, a
   function of none ([f<T>()]), since a TypeScript constant cannot have
   type parameters; or a plain value. *)
type kind =
  | Fun of int
  | Thunk
  | Value

(* Computed once by [pp_struct] ([register_structure]) and read while
   the same structure is printed: [tenv], the types of its globals and
   constructors, for [Mltyping]; [needs_lazy], whether it has a
   coinductive type, which decides whether [RocqLazy] gets emitted (see
   [preamble]); [kinds], how each global of the structure is called,
   which a call site needs before the definition is printed; [defs],
   the typed definitions, typed once for [kinds] and reused by the
   printer.

   Held in a [ref] because [pp_decl] can be called on its own (see the
   Scala backend), after [pp_struct] has filled it. *)
type struct_info = {
  tenv : Mltyping.env;
  needs_lazy : bool;
  kinds : kind Refmap'.t;
  defs : texpr Refmap'.t;
}

let empty_info () =
  { tenv = Mltyping.env_of_structure []; needs_lazy = false;
    kinds = Refmap'.empty; defs = Refmap'.empty }

let struct_info = ref (empty_info ())

let rec has_coinductive (_,se) = match se with
  | SEdecl (Dind ind) -> ind.ind_kind == Coinductive
  | SEmodule { ml_mod_expr = MEstruct (_,sel) } -> List.exists has_coinductive sel
  | SEdecl _ | SEmodule _ | SEmodtype _ -> false

let rec iter_decls f (_,se) = match se with
  | SEdecl d -> f d
  | SEmodule { ml_mod_expr = MEstruct (_,sel) } -> List.iter (iter_decls f) sel
  | SEmodule _ | SEmodtype _ -> ()

(* Let-bound terms printed as a polymorphic local function. *)
let rec is_lambda = function
  | MLlam _ -> true
  | MLmagic a -> is_lambda a
  | _ -> false

let type_definition tenv typ body =
  Mltyping.type_definition ~generalize:is_lambda tenv typ body

let kind_of_typed typ def = match def.node with
  | TLam (params, _) -> Fun (List.length params)
  | _ -> if type_maxvar typ > 0 then Thunk else Value

(* Extraction eta-reduces [Definition f a b := g a b] to [f := g]: [f]
   would then be a curried constant, called [f(a)(b)], where the same
   definition written otherwise is a function called [f(a, b)]. A body
   of arrow type that is a global, or a global applied to variables
   and constants (cheap to evaluate again at each call), is expanded
   back to as many parameters as its type has arrows. *)
let rec eta_arity tenv typ = match Mltyping.arrow_parts tenv typ with
  | Some (_, t) -> 1 + eta_arity tenv t
  | None -> 0

let eta_expand tenv typ body =
  let rec atom = function
    | MLrel _ | MLglob _ | MLdummy _ -> true
    | MLcons (_, _, []) -> true
    | MLmagic a -> atom a
    | _ -> false
  in
  let cheap = match body with
    | MLglob _ -> true
    | MLapp (MLglob _, args) -> List.for_all atom args
    | _ -> false
  in
  let n = if cheap then eta_arity tenv typ else 0 in
  if Int.equal n 0 then body
  else
    let args = List.init n (fun i -> MLrel (n - i)) in
    let body = match ast_lift n body with
      | MLapp (f, l) -> MLapp (f, l @ args)
      | f -> MLapp (f, args)
    in
    named_lams (List.init n (fun _ -> Id (Id.of_string "x"))) body

let register_structure (s : ml_structure) =
  let tenv = Mltyping.env_of_structure s in
  let kinds = ref Refmap'.empty and defs = ref Refmap'.empty in
  let add r typ body =
    if is_inline_custom r then ()
    else if is_custom r then
      kinds := Refmap'.add r (if type_maxvar typ > 0 then Thunk else Value) !kinds
    else begin
      let def = type_definition tenv typ (eta_expand tenv typ body) in
      kinds := Refmap'.add r (kind_of_typed typ def) !kinds;
      defs := Refmap'.add r def !defs
    end
  in
  let add_decl = function
    | Dterm (r, a, t) -> add r t a
    | Dfix (rv, bodies, typs) -> Array.iteri (fun i r -> add r typs.(i) bodies.(i)) rv
    | Dind _ | Dtype _ -> ()
  in
  List.iter (fun (_,sel) -> List.iter (iter_decls add_decl) sel) s;
  { tenv;
    needs_lazy = List.exists (fun (_,sel) -> List.exists has_coinductive sel) s;
    kinds = !kinds; defs = !defs }

let kind_of r = match Refmap'.find_opt r (!struct_info).kinds with
  | Some k -> k
  | None -> Value

(* [Lazy.t]: a thunk, evaluated once on first [force()]. Exported, as
   the types of the coinductives refer to it. *)
let pp_lazy_class () =
  v 0 (v 2 (str "export class RocqLazy<T> {" ++ fnl () ++
            str "private thunk: (() => T) | undefined;" ++ fnl () ++
            str "private value: T | undefined;" ++ fnl () ++
            v 2 (str "constructor(thunk: () => T) {" ++ fnl () ++
                 str "this.thunk = thunk;") ++ fnl () ++
            str "}" ++ fnl () ++
            v 2 (str "force(): T {" ++ fnl () ++
                 v 2 (str "if (this.thunk !== undefined) {" ++ fnl () ++
                      str "this.value = this.thunk();" ++ fnl () ++
                      str "this.thunk = undefined;") ++ fnl () ++
                 str "}" ++ fnl () ++
                 str "return this.value as T;") ++ fnl () ++
            str "}") ++ fnl () ++
       str "}")

(* An extracted file is an ES module: no wrapper, every declaration is
   exported. The dummy value and [RocqLazy] come first, when used. *)
let preamble _table _mod_name comment _used_modules usf =
  pp_header_comment comment ++
  (if not usf.mldummy then mt ()
   else str "const __: undefined = undefined;" ++ fnl2 ()) ++
  (if not (!struct_info).needs_lazy then mt ()
   else pp_lazy_class () ++ fnl2 ())

(*s Global names. *)

let unquote_global s = ts_ident s

let pp_global table k r =
  if is_inline_custom r then str (find_custom r) else str (Common.pp_global table k r)

let pp_global_with_key table k key r =
  if is_inline_custom r then str (find_custom r)
  else str (Common.pp_global_with_key table k key r)

(* A constructor given the empty name by [Extract Inductive] ([prod] in
   [ExtrTsBasic]) builds a native tuple, as with OCaml: [[a, b] as const],
   read [x[0]], the only constructor of its type. *)
let is_tuple_cons r = is_inline_custom r && String.equal (find_custom r) ""

(* The name a constructor gets in the [tag] field of its values. *)
let tag_of table r = js_string (Pp.string_of_ppcmds (pp_global table Cons r))

(*s Record field names, as in the Scala backend: a named field after its
    projection, an anonymous one [Type__i]. *)

let get_ind r = let open GlobRef in match r.glob with
  | IndRef _ -> r
  | ConstructRef (ind,_) -> { glob = IndRef ind; inst = r.inst }
  | _ -> assert false

let kn_of_ind r = let open GlobRef in match r.glob with
  | IndRef (kn,_) -> MutInd.user kn
  | _ -> assert false

let pp_one_field table r i = function
  | Some r' -> pp_global_with_key table Term (kn_of_ind (get_ind r)) r'
  | None -> pp_global table Type (get_ind r) ++ str "__" ++ int i

let pp_fields table r fields = List.mapi (pp_one_field table r) fields

let pp_field table r fields i = pp_one_field table r i (List.nth fields i)

(* The type parameters of an inductive or a type definition. *)
let ts_tvars l = rename_tvars keywords l

(*s Types. [var i] prints [Tvar i] and [Tvar' i]. A function type is
    [(_: A) => B]: TypeScript needs a parameter name. It never needs
    parentheses where this printer puts a type. *)

let pp_type_params = function
  | [] -> mt ()
  | l -> str "<" ++ prlist_with_sep (fun () -> str ", ") pr_id l ++ str ">"

(* A type given by [Extract Inductive] (or [Extract Constant] on a type)
   with parameters is [Name<A, B>], unless its string refers to them by
   position, [%1], [%2], ...: it is then a type expression, with each
   [%i] replaced by the i-th type argument, in parentheses when it is a
   function, union, intersection or [readonly] type. [Extract Inductive prod => "readonly [%1, %2]" [ "" ]]
   extracts pairs to TypeScript tuples. *)
let has_placeholder s =
  let n = String.length s in
  let rec go i = i + 1 < n && ((s.[i] = '%' && s.[i+1] >= '1' && s.[i+1] <= '9') || go (i + 1)) in
  go 0

let substitute_placeholders s args =
  let b = Buffer.create (String.length s) and n = String.length s in
  let rec go i =
    if i >= n then ()
    else if s.[i] = '%' && i + 1 < n && s.[i+1] >= '1' && s.[i+1] <= '9' then begin
      let j = ref (i + 1) in
      while !j < n && s.[!j] >= '0' && s.[!j] <= '9' do incr j done;
      let k = int_of_string (String.sub s (i + 1) (!j - i - 1)) in
      if k > Array.length args then
        user_err Pp.(str "Type " ++ str s ++ str " given by Extract refers to %" ++ int k ++
                     str ", but has only " ++ int (Array.length args) ++ str " parameters.");
      Buffer.add_string b (wrap_type args.(k - 1));
      go !j
    end else (Buffer.add_char b s.[i]; go (i + 1))
  and wrap_type t =
    let contains sub =
      let n = String.length sub in
      let rec go i = i + n <= String.length t && (String.equal (String.sub t i n) sub || go (i + 1)) in
      go 0
    in
    if contains "=>" || contains " | " || contains " & " || contains "readonly " || contains "unknown /*"
    then "(" ^ t ^ ")" else t
  in
  go 0; Buffer.contents b

let pp_type_with table var t =
  let rec pp_rec = function
    | Tvar i | Tvar' i -> var i
    | Tmeta { contents = Some t } -> pp_rec t
    | Tmeta { contents = None } | Tunknown -> str "unknown"
    | Tglob (r,[]) -> pp_global table Type r
    | Tglob (gr,l)
        when not (keep_singleton ()) && Rocqlib.check_ref sig_type_name gr.glob ->
          pp_rec (List.hd l)
    | Tglob (r,l) when is_inline_custom r && has_placeholder (find_custom r) ->
        let args = Array.of_list (List.map (fun t -> Pp.string_of_ppcmds (pp_rec t)) l) in
        str (substitute_placeholders (find_custom r) args)
    | Tglob (r,l) ->
        pp_global table Type r ++ str "<" ++
        prlist_with_sep (fun () -> str ", ") pp_rec l ++ str ">"
    | Tarr (t1,t2) -> str "(_: " ++ pp_rec t1 ++ str ") => " ++ pp_rec t2
    | Tdummy _ -> str "undefined"
    | Taxiom -> str "unknown " ++ pp_bracket_comment (str "AXIOM TO BE REALIZED")
  in
  pp_rec t

(* With the type variables [vl] of a declaration. *)
let pp_type table vl t =
  pp_type_with table (fun i ->
      try pr_id (List.nth vl (pred i)) with Failure _ -> str "T" ++ int i) t

(* The fresh names of a declaration's [n] type parameters. *)
let type_params n =
  rename_tvars keywords (List.init n (fun i -> Id.of_string ("T" ^ string_of_int (i+1))))

(*s Expressions, from their [Mltyping] typed form.

    Every binder is printed with its type, every polymorphic definition
    or constructor applied to its type arguments, as in the Scala
    backend: a cast is only needed where [Mltyping] found a coercion
    ([TCoerce]). *)

(* The printing context: [table] (global naming state), [env] (de
   Bruijn naming), [tvars] (the names of the type variables in scope,
   [Mltyping]'s [Tvar' i]) and [arities], in the order of [env]: the
   number of parameters of a local fixpoint's function, 0 for any other
   variable. *)
type ctx = {
  table : State.t;
  env : Common.env;
  tvars : Id.t Int.Map.t;
  arities : int list;
}

(* Local names are uncapitalized, as in the Scala backend: a local
   function named like a constructor would hide it. *)
let ctx_push_vars ?arities ids ctx =
  let local id =
    if id == dummy_name then id
    else Id.of_string (String.uncapitalize_ascii (Id.to_string id)) in
  let ids', env = push_vars (List.map local ids) ctx.env in
  let arities = match arities with
    | Some l -> l
    | None -> List.map (fun _ -> 0) ids' in
  ids', { ctx with env; arities = arities @ ctx.arities }

(* A fresh name, not bound in the de Bruijn environment: a temporary of
   the printer itself. Later names avoid it. *)
let ctx_fresh ctx base =
  let db, avoid = ctx.env in
  let id = rename_id (Id.of_string base) avoid in
  id, { ctx with env = (db, Id.Set.add id avoid) }

let ctx_add_tvars l ctx =
  { ctx with tvars = List.fold_left (fun m (i, id) -> Int.Map.add i id m) ctx.tvars l }

let local_arity ctx n = try List.nth ctx.arities (n-1) with Failure _ | Invalid_argument _ -> 0

let pr_rel ctx n =
  let id = get_db_name n ctx.env in
  (* Try to survive to the occurrence of a Dummy rel.
     TODO: we should get rid of this hack (cf. BZ#592) *)
  if Id.equal id dummy_name then str "__" else pr_id id

let pp_ty ctx t =
  pp_type_with ctx.table (fun i ->
      match Int.Map.find_opt i ctx.tvars with
      | Some id -> pr_id id
      | None -> str "unknown") t

let pp_type_args ctx = function
  | [] -> mt ()
  | l -> str "<" ++ prlist_with_sep (fun () -> str ", ") (pp_ty ctx) l ++ str ">"

(* Whether a TypeScript value of type [t1] can be used at type [t2]
   without a cast: functions are contravariant in their parameter (with
   [strictFunctionTypes]), and every value is an [unknown]. *)
let rec subtype t1 t2 = match t1, t2 with
  | _, (Tunknown | Taxiom) -> true
  | Tarr (a1,b1), Tarr (a2,b2) -> subtype a2 a1 && subtype b1 b2
  | _ -> Mltyping.eq_type (!struct_info).tenv t1 t2

let is_unknown = function
  | Tunknown | Taxiom | Tmeta { contents = None } -> true
  | _ -> false

(* [inner], printed as a primary expression, of type [t1], used at type
   [t]: [(inner as unknown as T)]. The cast goes through [unknown] as
   TypeScript refuses [as] between unrelated types. *)
let pp_cast ctx t1 inner t =
  str "(" ++ inner ++ (if is_unknown t1 then mt () else str " as unknown") ++
  str " as " ++ pp_ty ctx t ++ str ")"

(* The parameter types of a function of type [t], [n] of them. *)
let domains t n =
  let rec go t n acc =
    if Int.equal n 0 then List.rev acc
    else match Mltyping.arrow_parts (!struct_info).tenv t with
      | Some (a, b) -> go b (n-1) (a :: acc)
      | None -> go Tunknown (n-1) (Tunknown :: acc)
  in
  go t n []

let push_params ctx params =
  let names, ctx = ctx_push_vars (List.rev_map (fun (id, _) -> id_of_mlid id) params) ctx in
  List.rev names, ctx

(* The number of parameters a head takes at once (see [kind]). *)
let head_arity ctx f = match f.node with
  | TGlob (r, _) -> (match kind_of r with Fun n -> n | Thunk | Value -> 0)
  | TRel (n, _) -> local_arity ctx n
  | _ -> 0

(* Whether [e] is printed in statement position, as statements ending in
   [return] or [throw], rather than as an expression. *)
let rec is_stmt e = match e.node with
  | TLetin _ | TFix _ | TApp ({ node = TFix _ }, _) | TExn _ | TAxiom _ -> true
  | TCase _ -> true
  | TCoerce a -> is_stmt a
  | _ -> false

(* An expression that needs no parentheses as the head of a call or
   the receiver of a member access. *)
let rec is_atomic ctx e = match e.node with
  | TRel _ | TGlob _ -> head_arity ctx e <= 1
  | TApp ({ node = TExn _ | TAxiom _ | TFix _ }, _) -> true
  | TApp (f, args) -> List.length args >= head_arity ctx f
  | TCons _ | TTuple _ | TDummy _ | TLetin _ | TCase _ | TFix _
  | TExn _ | TAxiom _ | TPrim _ -> true
  | TCoerce a -> not (subtype a.ty e.ty) || is_atomic ctx a
  | TLam _ -> false

let tparam_names = List.map (fun k -> (k, Id.of_string ("t" ^ string_of_int k)))

(* [par]: whether [e] is printed where only a primary expression can be
   (see [is_atomic]). *)
let rec pp_expr ctx par e =
  if par && not (is_atomic ctx e) then str "(" ++ pp_expr ctx false e ++ str ")"
  else match e.node with
  | TRel _ | TGlob _ -> pp_app ctx e []
  | TApp ({ node = TExn _ | TAxiom _ } as f, _) -> pp_expr ctx par f
  | TApp ({ node = TFix _ }, _) -> pp_iife ctx e
  | TApp (f, args) -> pp_app ctx f args
  | TLam (params, body) -> pp_lambda ctx params body
  | TLetin _ | TFix _ -> pp_iife ctx e
  | TCons (r, targs, args) -> pp_cons ctx e r targs args
  | TTuple l -> pp_tuple ctx l
  | TCase (_, _, a, br) ->
    (match pp_case_expr ctx a br e.ty with
     | Some pp -> pp
     | None -> pp_iife ctx e)
  | TCoerce a ->
    if subtype a.ty e.ty then pp_expr ctx par a
    else pp_cast ctx a.ty (pp_expr ctx true a) e.ty
  | TExn s -> pp_throw_expr s
  | TDummy k ->
    (match msg_of_implicit k with
     | "" -> str "__"
     | s -> str "__" ++ spc () ++ pp_bracket_comment (str s))
  | TAxiom s -> pp_throw_expr ("AXIOM TO BE REALIZED (" ^ s ^ ")")
  | TPrim (MLuint _) -> pp_throw_expr "EXTRACTION OF UINT NOT IMPLEMENTED"
  | TPrim (MLfloat _) -> pp_throw_expr "EXTRACTION OF FLOAT NOT IMPLEMENTED"
  | TPrim (MLstring _) -> pp_throw_expr "EXTRACTION OF STRING NOT IMPLEMENTED"
  | TPrim _ -> pp_throw_expr "EXTRACTION OF ARRAY NOT IMPLEMENTED"

(* [e], in expression position although printed as statements: an arrow
   function applied at once, with the return type of [e]. *)
and pp_iife ctx e =
  v 0 (v 2 (str "((): " ++ pp_ty ctx e.ty ++ str " => {" ++ fnl () ++
            pp_stmts ctx None e) ++ fnl () ++
       str "})()")

and pp_app ctx f args =
  let head = match f.node with
    | TRel (n, inst) -> pr_rel ctx n ++ pp_type_args ctx inst
    | TGlob (r, inst) ->
      pp_global ctx.table Term r ++
      (if is_inline_custom r then mt () else pp_type_args ctx inst) ++
      (match kind_of r with Thunk -> str "()" | Fun _ | Value -> mt ())
    | _ -> pp_expr ctx true f
  in
  pp_call ctx head (head_arity ctx f) f.ty args

(* A call of [head], taking [n] parameters at once and of type [fty],
   to [args]:
   - [n] or more arguments: [head(a1, ..., an)(a(n+1))...];
   - fewer (none included: [head] used as a value): a curried function
     taking the missing ones, [(xk: Tk) => ... => head(a1, ..., xn)];
     a function of one parameter is its own curried form, used as it is.
     An argument that is not a variable or a global is bound first,
     [((p1: T1) => (xk: Tk) => head(p1, xk))(a1)], so that it is
     evaluated once, not at each call of the function. *)
and pp_call ctx head n fty args =
  let curried l = prlist (fun a -> str "(" ++ pp_expr ctx false a ++ str ")") l in
  let tupled l = str "(" ++ prlist_with_sep (fun () -> str "," ++ spc ()) identity l ++ str ")" in
  let k = List.length args in
  if Int.equal n 0 || (Int.equal n 1 && Int.equal k 0) then head ++ curried args
  else if k >= n then
    let first, rest = List.chop n args in
    head ++ tupled (List.map (pp_expr ctx false) first) ++ curried rest
  else
    let doms = domains fty n in
    let trivial a = match a.node with TRel _ | TGlob _ | TDummy _ -> true | _ -> false in
    let ctx', given =
      List.fold_left_map (fun ctx' (a, t) ->
          if trivial a then ctx', `Inline a
          else let p, ctx' = ctx_fresh ctx' "p" in ctx', `Bound (p, a, t))
        ctx (List.combine args (List.firstn k doms)) in
    let _, missing =
      List.fold_left_map (fun ctx' t -> let x, ctx' = ctx_fresh ctx' "x" in ctx', (x, t))
        ctx' (List.skipn k doms) in
    let arg = function `Inline a -> pp_expr ctx false a | `Bound (p, _, _) -> pr_id p in
    let call = head ++ tupled (List.map arg given @ List.map (fun (x, _) -> pr_id x) missing) in
    let fn =
      prlist (fun (x, t) -> str "(" ++ pr_id x ++ str ": " ++ pp_ty ctx t ++ str ") => ") missing ++
      call in
    let bound = List.filter_map (function `Bound (p, a, t) -> Some (p, a, t) | `Inline _ -> None) given in
    if List.is_empty bound then fn
    else
      str "((" ++
      prlist_with_sep (fun () -> str ", ") (fun (p, _, t) -> pr_id p ++ str ": " ++ pp_ty ctx t) bound ++
      str ") => " ++ fn ++ str ")" ++
      tupled (List.map (fun (_, a, _) -> pp_expr ctx false a) bound)

and pp_lambda ctx params body =
  let names, ctx' = push_params ctx params in
  prlist (fun (id, (_, t)) -> str "(" ++ pr_id id ++ str ": " ++ pp_ty ctx' t ++ str ") => ")
    (List.combine names params) ++
  pp_body ctx' body

(* The body of an arrow function: an expression, or a block. *)
and pp_body ctx body =
  if is_stmt body then pp_block ctx body else pp_expr ctx false body

and pp_block ctx e =
  v 0 (v 2 (str "{" ++ fnl () ++ pp_stmts ctx None e) ++ fnl () ++ str "}")

(* [e] as statements, ending in [return] or [throw] on every path.
   [cast]: the type at which the returned values are used, when a
   coercion around [e] is pushed into its branches. *)
and pp_stmts ctx cast e = match e.node with
  | TLetin (id, gens, a, b) ->
    let id = id_of_mlid id in
    let i, ctx' = ctx_push_vars [id] ctx in
    if Id.equal id dummy_name then pp_stmts ctx' cast b
    else
      let gens = tparam_names gens in
      let ctx_a = ctx_add_tvars gens ctx in
      let decl = match gens, a.node with
        | _ :: _, TLam (params, body) ->
          hov 2 (str "const " ++ pr_id (List.hd i) ++ str " =" ++ spc () ++
                 pp_type_params (List.map snd gens) ++ pp_lambda ctx_a params body ++ str ";")
        | _ ->
          hov 2 (str "const " ++ pr_id (List.hd i) ++ str ": " ++ pp_ty ctx_a a.ty ++
                 str " =" ++ spc () ++ pp_expr ctx_a false a ++ str ";")
      in
      decl ++ fnl () ++ pp_stmts ctx' cast b
  | TFix (i, fns, defs) -> pp_fix ctx cast e i fns defs []
  | TApp ({ node = TFix (i, fns, defs) }, args) -> pp_fix ctx cast e i fns defs args
  | TCase (ind, _, a, br) ->
    (match pp_case_expr ctx a br e.ty with
     | Some pp -> pp_return ctx cast e.ty pp true
     | None -> pp_switch ctx cast ind a br)
  | TCoerce a when is_stmt a ->
    pp_stmts ctx (match cast with Some _ -> cast | None -> Some e.ty) a
  | TExn s -> pp_throw_stmt s
  | TAxiom s -> pp_throw_stmt ("AXIOM TO BE REALIZED (" ^ s ^ ")")
  | _ -> pp_return ctx cast e.ty (pp_expr ctx (Option.has_some cast) e) (Option.has_some cast)

(* [return pp;], [pp] of type [ty], cast to [cast] when needed. [atomic]
   says that [pp] was printed as a primary expression. *)
and pp_return ctx cast ty pp atomic =
  let pp = match cast with
    | Some t when not (subtype ty t) ->
      pp_cast ctx ty (if atomic then pp else str "(" ++ pp ++ str ")") t
    | _ -> pp in
  hov 2 (str "return " ++ pp ++ str ";")

(* A local [fix]: one function per member, then the one the [fix]
   stands for, applied to [args] (in [ctx]). A member with parameters is
   a function declaration (hoisted, so that the members can call each
   other) taking them all at once, as a global; one without is a
   constant. *)
and pp_fix ctx cast e i fns defs args =
  let arity def = match def.node with TLam (params, _) -> List.length params | _ -> 0 in
  let ids, ctx' =
    ctx_push_vars ~arities:(List.rev_map arity (Array.to_list defs))
      (List.rev_map fst (Array.to_list fns)) ctx in
  let ids = Array.of_list (List.rev ids) in
  let pp_fn j def = match def.node with
    | TLam (params, body) -> pp_function ctx' (str "function " ++ pr_id ids.(j)) params body
    | _ ->
      hov 2 (str "const " ++ pr_id ids.(j) ++ str ": " ++ pp_ty ctx' (snd fns.(j)) ++
             str " =" ++ spc () ++ pp_expr ctx' false def ++ str ";")
  in
  let call = pp_call ctx (pr_id ids.(i)) (arity defs.(i)) (snd fns.(i)) args in
  prvect_with_sep fnl identity (Array.mapi pp_fn defs) ++ fnl () ++
  pp_return ctx cast e.ty call (List.length args >= arity defs.(i))

(* [head(x: A, y: B): R {] then the body: a function taking all of
   [params] at once. An anonymous parameter ([_]) gets a fresh name, as
   two parameters cannot both be [_]; nothing refers to it (a dummy
   [MLrel] prints as [__], see [pr_rel]). *)
and pp_function ctx head params body =
  let names, ctx' = push_params ctx params in
  let pp_param i id (_, t) =
    let id = if Id.equal id dummy_name then Id.of_string ("__x" ^ string_of_int (i+1)) else id in
    pr_id id ++ str ": " ++ pp_ty ctx' t
  in
  v 0 (v 2 (hov 2 (head ++ str "(" ++
                   prlist_with_sep (fun () -> str "," ++ spc ()) identity
                     (List.mapi (fun i (id, p) -> pp_param i id p) (List.combine names params)) ++
                   str "): " ++ pp_ty ctx' body.ty ++ str " {") ++ fnl () ++
            pp_stmts ctx' None body) ++ fnl () ++
       str "}")

(* The matches printed as an expression: a user-given match function,
   or the projection of a record field. [None] for any other. *)
and pp_case_expr ctx a br ty =
  let pv = Array.map (fun b -> (List.map fst b.ids, b.pat, MLexn "")) br in
  if is_custom_match pv then Some (pp_custom_match ctx a br pv ty)
  else pp_record_proj ctx a br

(* A user-given match function, applied to one function per branch,
   then to the scrutinee, each in its own parentheses (the match
   function is curried), all on one line or one per line; its result is cast to the type of the match.
   As for any [Extract] replacement, the match function itself must be
   given parenthesized. Its parameters are best given type [any]: the
   branches are passed as they are, with their own types. *)
and pp_custom_match ctx a br pv ty =
  if not (is_regular_match pv) then
    user_err Pp.(str "Cannot mix yet user-given match and general patterns.");
  let pp_branch b =
    let fn = match b.ids with
      | [] -> str "(_: unknown) => " ++ pp_expr ctx false b.body
      | ids ->
        (* An unused parameter can take anything. *)
        let ids = List.map (fun (id, t) -> (id, if id == Dummy then Tunknown else t)) ids in
        pp_lambda ctx ids b.body
    in
    str "(" ++ fn ++ str ")"
  in
  let inner =
    str "(" ++
    hv 2 (str (find_custom_match pv) ++
          prvect (fun b -> cut () ++ pp_branch b) br ++
          cut () ++ str "(" ++ pp_expr ctx false a ++ str "))")
  in
  if subtype Tunknown ty then inner
  else pp_cast ctx Tunknown inner ty

(* As in the Scala backend: a [match] that does nothing but read out a
   bound field of a record (possibly applied to further arguments) is
   printed as [t.field]. *)
and pp_record_proj ctx a br =
  let fields = record_fields_of_type (State.get_table ctx.table) a.ty in
  match br with
  | [| { ids; pat; body } |] when not (List.is_empty fields) ->
    let n = List.length ids in
    let no_patvar a = not (List.exists (fun a -> ast_occurs_itvl 1 n (Mltyping.erase a)) a) in
    let rel_args = match body.node with
      | TRel (i, []) when i <= n -> Some (i, [])
      | TApp ({ node = TRel (i, []) }, args) when i <= n && no_patvar args -> Some (i, args)
      | _ -> None
    in
    let rec lookup_rel i idx = function
      | Prel j :: l -> if Int.equal i j then Some idx else lookup_rel i (idx+1) l
      | Pwild :: l -> lookup_rel i (idx+1) l
      | _ -> None
    in
    let field = match rel_args, pat with
      | Some (i, args), Pusual r -> Some (r, n - i, args)
      | Some (i, args), Pcons (r, l) -> Option.map (fun idx -> (r, idx, args)) (lookup_rel i 0 l)
      | _ -> None
    in
    (match field with
     | Some (r, idx, args) when not (is_inline_custom r) ->
       let _, ctx' = ctx_push_vars (List.rev_map (fun (id, _) -> id_of_mlid id) ids) ctx in
       Some (pp_expr ctx true a ++ str "." ++ pp_field ctx.table r fields idx ++
             prlist (fun a -> str "(" ++ pp_expr ctx' false a ++ str ")") args)
     | _ -> None)
  | _ -> None

(* A [match] in statement position. The scrutinee is bound to a constant
   unless it is a variable (forced, when coinductive), then each branch
   becomes the test of its pattern, the bindings of its variables and its
   body. A [switch] on the [tag] when every pattern is a constructor of
   variables (or [_]), or when every constructor is a user-given
   constant ([Extract Inductive bool => "boolean" ["true" "false"]]);
   an [if] chain otherwise. *)
and pp_switch ctx cast ind a br =
  let table = State.get_table ctx.table in
  let coind = match ind with Some r -> is_coinductive table r | None -> false in
  let x, ctx, pre = match a.node with
    | TRel (n, []) when not coind && Int.equal (local_arity ctx n) 0 ->
      pr_rel ctx n, ctx, mt ()
    | _ ->
      let s, ctx = ctx_fresh ctx "s" in
      pr_id s, ctx,
      hov 2 (str "const " ++ pr_id s ++ str " =" ++ spc () ++ pp_expr ctx coind a ++
             (if coind then str ".force()" else mt ()) ++ str ";") ++ fnl ()
  in
  let branch b =
    let ids, ctx' = ctx_push_vars (List.rev_map (fun (id, _) -> id_of_mlid id) b.ids) ctx in
    let ids = List.rev ids in
    let tests, binds = pp_pattern ctx' table ids x b.pat in
    let binds =
      List.filter_map (fun (id, access) ->
          if Id.equal id dummy_name then None
          else Some (hov 2 (str "const " ++ pr_id id ++ str " = " ++ access ++ str ";")))
        binds in
    tests, binds, pp_stmts ctx' cast b.body, is_stmt b.body
  in
  let branches = Array.to_list (Array.map (fun b -> b, branch b) br) in
  let block head binds body =
    v 0 (v 2 (head ++ str " {" ++ fnl () ++
              prlist (fun b -> b ++ fnl ()) binds ++ body) ++ fnl () ++ str "}")
  in
  let custom_constant r = is_inline_custom r in
  let head_cons b = match b.pat with
    | Pusual r -> Some (r, b.ids)
    | Pcons (r, l) when List.for_all (function Prel _ | Pwild -> true | _ -> false) l ->
      Some (r, List.map (fun _ -> (Dummy, Tunknown)) l)
    | _ -> None
  in
  let rec wild_last = function
    | [] -> true
    | [b] -> b.pat == Pwild || Option.has_some (head_cons b)
    | b :: l -> Option.has_some (head_cons b) && wild_last l
  in
  let brl = Array.to_list br in
  let conss = List.filter_map head_cons brl in
  let distinct =
    let rs = List.map fst conss in
    List.for_all (fun r -> Int.equal 1 (List.count (fun r' -> GlobRef.UserOrd.equal r.glob r'.glob) rs)) rs
  in
  let switchable =
    wild_last brl && distinct &&
    not (List.is_empty conss) &&
    List.is_empty (get_record_fields table (fst (List.hd conss))) &&
    (List.for_all (fun (r, _) -> not (custom_constant r)) conss ||
     List.for_all (fun (r, ids) -> custom_constant r && List.is_empty ids) conss)
  in
  let body =
    if switchable then
      let on_tag = not (custom_constant (fst (List.hd conss))) in
      let case (b, (_, binds, body, multi)) =
        let label = match head_cons b with
          | Some (r, _) ->
            str "case " ++ (if on_tag then str (tag_of ctx.table r) else pp_global ctx.table Cons r) ++ str ":"
          | None -> str "default:"
        in
        if List.is_empty binds && not multi then hov 2 (label ++ str " " ++ body)
        else block label binds body
      in
      v 0 (v 2 (str "switch (" ++ x ++ (if on_tag then str ".tag" else mt ()) ++ str ") {" ++ fnl () ++
                prlist_with_sep fnl case branches) ++ fnl () ++
           str "}")
    else
      let rec chain = function
        | [] -> pp_throw_stmt "absurd case"
        | (_, (tests, binds, body, _)) :: rest ->
          if List.is_empty tests then
            prlist (fun b -> b ++ fnl ()) binds ++ body
          else
            block (str "if (" ++ prlist_with_sep (fun () -> str " && ") identity tests ++ str ")")
              binds body ++ fnl () ++ chain rest
      in
      chain branches
  in
  pre ++ body

(* The tests that [x] matches [pat] and the variables it binds,
   [ids] naming those of a [Pusual]. *)
and pp_pattern ctx table ids x pat =
  let field r i x =
    if is_tuple_cons r then x ++ str "[" ++ int i ++ str "]" else
    match get_record_fields table r with
    | [] -> x ++ str "._" ++ int (i+1)
    | fields -> x ++ str "." ++ pp_field ctx.table r fields i
  in
  let cons_test r nargs x =
    if is_tuple_cons r then []
    else if is_inline_custom r then
      if nargs > 0 then
        user_err Pp.(str "TypeScript extraction: a match on the constructor " ++
                     str (find_custom r) ++ str " given by Extract Inductive needs a match function.")
      else [x ++ str " === " ++ pp_global ctx.table Cons r]
    else if List.is_empty (get_record_fields table r) then
      [x ++ str ".tag === " ++ str (tag_of ctx.table r)]
    else []
  in
  let rec go x = function
    | Pwild -> [], []
    | Prel n -> [], [get_db_name n ctx.env, x]
    | Pusual r ->
      cons_test r (List.length ids) x, List.mapi (fun i id -> id, field r i x) ids
    | Pcons (r, l) ->
      let sub = List.mapi (fun i p -> go (field r i x) p) l in
      cons_test r (List.length l) x @ List.concat_map fst sub, List.concat_map snd sub
    | Ptuple l ->
      let sub = List.mapi (fun i p -> go (x ++ str "[" ++ int i ++ str "]") p) l in
      List.concat_map fst sub, List.concat_map snd sub
  in
  go x pat

(* [as const] gives the literal its tuple type, [readonly [A, B]],
   where it would otherwise be an array; in parentheses, as [as] binds
   loosely. *)
and pp_tuple ctx l =
  str "([" ++ prlist_with_sep (fun () -> str "," ++ spc ()) (pp_expr ctx false) l ++
  str "] as const)"

(* A constructor applied to its fields. A user-given one (e.g. via
   [Extract Inductive]) is printed as given, without type arguments,
   and applied to its fields at once when it has some. A coinductive
   value is delayed in a [RocqLazy]; forced back where a [match] reads
   it (see [pp_switch]). *)
and pp_cons ctx e r targs args =
  let c = Mltyping.erase e in
  if is_native_char c then str (js_string (String.make 1 (get_native_char c)))
  else if is_native_string c then str (js_string (get_native_string c))
  else if is_tuple_cons r then pp_tuple ctx args
  else if List.is_empty args && is_inline_custom r then pp_global ctx.table Cons r
  else
    let targs = if is_inline_custom r then mt () else pp_type_args ctx targs in
    let cons =
      pp_global ctx.table Cons r ++ targs ++ str "(" ++
      prlist_with_sep (fun () -> str "," ++ spc ()) (pp_expr ctx false) args ++ str ")"
    in
    if is_coinductive (State.get_table ctx.table) r then str "new RocqLazy(() => " ++ cons ++ str ")"
    else cons

(*s Top-level definitions: [Dterm]s, and the members of a [Dfix]. *)

let definition_ctx table vl =
  ctx_add_tvars (List.mapi (fun i id -> (i+1, id)) vl)
    { table; env = empty_env table (); tvars = Int.Map.empty; arities = [] }

(* By [kind]: a function declaration with all the parameters at once;
   a function without parameters for a polymorphic constant; or a
   constant. *)
let pp_definition table r name typ body =
  let vl = type_params (type_maxvar typ) in
  let ctx = definition_ctx table vl in
  let def = match Refmap'.find_opt r (!struct_info).defs with
    | Some def -> def
    | None ->
      let tenv = (!struct_info).tenv in
      type_definition tenv typ (eta_expand tenv typ body)
  in
  let head = str "export function " ++ name ++ pp_type_params vl in
  match kind_of_typed typ def, def.node with
  | Fun _, TLam (params, body) -> pp_function ctx head params body
  | Thunk, _ | Fun _, _ ->
    v 0 (v 2 (head ++ str "(): " ++ pp_type table vl typ ++ str " {" ++ fnl () ++
              pp_stmts ctx None def) ++ fnl () ++
         str "}")
  | Value, _ ->
    hov 2 (str "export const " ++ name ++ str ": " ++ pp_type table vl typ ++
           str " =" ++ spc () ++ pp_expr ctx false def ++ str ";")

(*s Inductive types. *)

let pp_logical_ind packet =
  pp_bracket_comment
    (Id.print packet.ip_typename ++ str " : logical inductive" ++ fnl () ++
     str "with constructors : " ++ prvect_with_sep spc Id.print packet.ip_consnames)
  ++ fnl ()

let pp_singleton table packet =
  let name = pp_global table Type packet.ip_typename_ref in
  let l = ts_tvars packet.ip_vars in
  hov 2 (str "export type " ++ name ++ pp_type_params l ++ str " =" ++ spc () ++
         pp_type table l (List.hd packet.ip_types.(0)) ++ str ";") ++ fnl () ++
  pp_comment (str "singleton inductive, whose constructor was " ++
              Id.print packet.ip_consnames.(0))

(* [function C<a>(_1: A, _2: B): T { return { tag: "C", _1, _2 }; }],
   [fields] the names of the fields (with [tag] when there is one). *)
let pp_constructor_fun table targs cname ret params fields =
  hov 2 (str "export function " ++ cname ++ targs ++ str "(" ++
         prlist_with_sep (fun () -> str ", ") identity params ++ str "): " ++ ret ++
         str " { return { " ++ prlist_with_sep (fun () -> str ", ") identity fields ++
         str " }; }")

(* [co]: whether the inductive is coinductive. Its union is then named
   [__Name], and [Name] is [RocqLazy<__Name>]: a coinductive value is
   always delayed (see [pp_cons]). The constructor functions build the
   undelayed values. *)
let pp_one_ind table co p pl cv =
  let pl = ts_tvars pl in
  let targs = pp_type_params pl in
  let typename = pp_global table Type p.ip_typename_ref in
  let rawname = if co then str "__" ++ typename else typename in
  let field j = str "_" ++ int (j+1) in
  let pp_variant i typs =
    let tag = str "readonly tag: " ++ str (tag_of table p.ip_consnames_ref.(i)) in
    let fields = List.mapi (fun j t -> str "readonly " ++ field j ++ str ": " ++ pp_type table pl t) typs in
    str "| { " ++ prlist_with_sep (fun () -> str "; ") identity (tag :: fields) ++ str " }"
  in
  let pp_constructor i typs =
    let cname = pp_global table Cons p.ip_consnames_ref.(i) in
    let params = List.mapi (fun j t -> field j ++ str ": " ++ pp_type table pl t) typs in
    let fields = (str "tag: " ++ str (tag_of table p.ip_consnames_ref.(i))) :: List.mapi (fun j _ -> field j) typs in
    pp_constructor_fun table targs cname (rawname ++ targs) params fields
  in
  if Array.is_empty cv then
    hov 2 (str "export type " ++ typename ++ targs ++ str " = never;") ++
    spc () ++ pp_comment (str "empty inductive")
  else
    v 0 (v 2 (str "export type " ++ rawname ++ targs ++ str " =" ++ fnl () ++
              prvect_with_sep fnl identity (Array.mapi pp_variant cv) ++ str ";")) ++ fnl () ++
    (if not co then mt ()
     else hov 2 (str "export type " ++ typename ++ targs ++ str " = RocqLazy<" ++
                 rawname ++ targs ++ str ">;") ++ fnl ()) ++
    prvecti (fun i typs -> pp_constructor i typs ++ fnl ()) cv

(* A record: an object type with one field per projection, and its
   constructor. *)
let pp_record table fields packet =
  let ind = packet.ip_typename_ref in
  let typename = pp_global table Type ind in
  let cname = pp_global table Cons packet.ip_consnames_ref.(0) in
  let pl = ts_tvars packet.ip_vars in
  let targs = pp_type_params pl in
  let fieldnames = pp_fields table ind fields in
  let l = List.combine fieldnames packet.ip_types.(0) in
  hov 2 (str "export type " ++ typename ++ targs ++ str " = { " ++
         prlist_with_sep (fun () -> str "; ")
           (fun (fname, t) -> str "readonly " ++ fname ++ str ": " ++ pp_type table pl t) l ++
         str " };") ++ fnl () ++
  pp_constructor_fun table targs cname (typename ++ targs)
    (List.map (fun (fname, t) -> fname ++ str ": " ++ pp_type table pl t) l)
    fieldnames

(* The packets of a (possibly mutual) inductive, a blank line after
   each. *)
let pp_ind table co ind =
  let pp_packet p =
    if is_custom p.ip_typename_ref then None
    else if p.ip_logical then Some (pp_logical_ind p)
    else Some (pp_one_ind table co p p.ip_vars p.ip_types)
  in
  prlist (fun pp -> pp ++ fnl ()) (List.filter_map pp_packet (Array.to_list ind.ind_packets))

(*s Declarations. *)

let pp_mind table i = match i.ind_kind with
  | Singleton -> pp_singleton table i.ind_packets.(0) ++ fnl ()
  | Record fields -> pp_record table fields i.ind_packets.(0) ++ fnl2 ()
  | Coinductive -> v 0 (pp_ind table true i)
  | Standard -> v 0 (pp_ind table false i)

(* An [Extract Constant]-replaced constant: declared with its type,
   which gives the replacement its context (the parameters of a lambda
   need no type annotation), on one line. A polymorphic one is a
   function without parameters, as any polymorphic constant (see
   [kind]). *)
let pp_custom_binding table name typ replacement =
  match typ with
  | Taxiom | Tunknown -> str "export const " ++ name ++ str ": unknown = " ++ str replacement ++ str ";"
  | _ ->
    let vl = type_params (type_maxvar typ) in
    if List.is_empty vl then
      str "export const " ++ name ++ str ": " ++ pp_type table vl typ ++ str " = " ++
      str replacement ++ str ";"
    else
      str "export function " ++ name ++ pp_type_params vl ++ str "(): " ++
      pp_type table vl typ ++ str " { return " ++ str replacement ++ str "; }"

let pp_decl table = function
  | Dind i -> pp_mind table i
  | Dtype (r, l, t) ->
      if is_inline_custom r then mt ()
      else
        let l = ts_tvars l in
        let st =
          try
            let ids,s = find_type_custom r in
            (match ids with
             | [] -> mt ()
             | _ -> str "<" ++ prlist_with_sep (fun () -> str ", ") str ids ++ str ">") ++
            str " =" ++ spc () ++ str s
          with Not_found ->
            pp_type_params l ++
            (if t == Taxiom then
               str " =" ++ spc () ++ str "unknown" ++ spc () ++
               pp_bracket_comment (str "AXIOM TO BE REALIZED")
             else str " =" ++ spc () ++ pp_type table l t)
        in
        hov 2 (str "export type " ++ pp_global table Type r ++ st ++ str ";") ++ fnl2 ()
  | Dfix (rv, defs, typs) ->
      prvecti
        (fun i r ->
          let void = is_inline_custom r ||
            (not (is_custom r) &&
             match defs.(i) with MLexn "UNUSED" -> true | _ -> false)
          in
          if void then mt ()
          else
            let name = pp_global table Term r in
            (if is_custom r then pp_custom_binding table name typs.(i) (find_custom r)
             else pp_definition table r name typs.(i) defs.(i))
            ++ fnl2 ())
        rv
  | Dterm (r, a, t) ->
      if is_inline_custom r then mt ()
      else
        let name = pp_global table Term r in
        if is_custom r then pp_custom_binding table name t (find_custom r) ++ fnl2 ()
        else pp_definition table r name t a ++ fnl2 ()

let rec pp_structure_elem table = function
  | (_,SEdecl d) -> pp_decl table d
  | (_,SEmodule m) -> pp_module_expr table m.ml_mod_expr
  | (_,SEmodtype _) -> mt ()
      (* module types have no counterpart *)

and pp_module_expr table = function
  | MEstruct (_,sel) -> prlist_strict (fun e -> pp_structure_elem table e) sel
  | MEfunctor _ -> mt ()
      (* unapplied functors are discarded *)
  | MEident _ | MEapply _ -> assert false
      (* should be expanded in extract_env *)

let pp_struct table s =
  struct_info := register_structure s;
  let pp_sel (mp,sel) = State.with_visibility table mp [] begin fun table ->
    prlist_strict (fun e -> pp_structure_elem table e) sel
  end in
  prlist_strict pp_sel s

let file_naming state mp = file_of_modfile (State.get_table state) mp

(* A module file needs no particular name. *)
let id_of_filename f = Id.of_string_soft f

let ts_descr = {
  keywords = keywords;
  file_suffix = ".ts";
  file_naming = file_naming;
  preamble = preamble;
  pp_struct = pp_struct;
  sig_suffix = None;
  sig_preamble = (fun _ _ _ _ _ -> mt ());
  pp_sig = (fun _ _ -> mt ());
  pp_decl = pp_decl;
  unquote = unquote_global;
  upper_types = true;
  char_type = Some "string";
  string_type = Some "string";
  modular = false;
  id_of_filename = id_of_filename;
}
