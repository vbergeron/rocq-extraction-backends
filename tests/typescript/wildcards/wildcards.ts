export type Bool =
  | { readonly tag: "True" }
  | { readonly tag: "False" };
export function True(): Bool { return { tag: "True" }; }
export function False(): Bool { return { tag: "False" }; }

export type Color =
  | { readonly tag: "Red" }
  | { readonly tag: "Green" }
  | { readonly tag: "Blue" }
  | { readonly tag: "Black" };
export function Red(): Color { return { tag: "Red" }; }
export function Green(): Color { return { tag: "Green" }; }
export function Blue(): Color { return { tag: "Blue" }; }
export function Black(): Color { return { tag: "Black" }; }

export function isRed(c: Color): Bool {
  switch (c.tag) {
    case "Red": return True();
    default: return False();
  }
}

export function next(c: Color): Color {
  switch (c.tag) {
    case "Red": return Green();
    case "Green": return Blue();
    default: return Red();
  }
}


