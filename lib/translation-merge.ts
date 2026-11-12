type Path = (string | number)[];
type Tree = { [key: string]: unknown };

function at(value: unknown, path: Path): unknown {
  return path.reduce<unknown>((node, key) =>
    node && typeof node === "object" ? (node as Tree)[key] : undefined, value);
}

function sourcePath(path: Path): Path | null {
  const result: Path = [];
  let translated = false;
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    if (key === "translations" && (path[i + 1] === "ar" || path[i + 1] === "en")) {
      translated = true;
      i++;
    } else if (typeof key === "string" && /(?:Ar|En)$/.test(key)) {
      result.push(key.slice(0, -2));
      translated = true;
    } else {
      result.push(key);
    }
  }
  return translated ? result : null;
}

function resolvePath(before: unknown, current: unknown, path: Path): Path | null {
  const resolved: Path = [];
  for (const key of path) {
    let next = key;
    if (typeof key === "number") {
      if (!Array.isArray(before) || !Array.isArray(current)) return null;
      const item = before[key];
      if (item && typeof item === "object" && "id" in item) {
        next = current.findIndex((candidate) => candidate?.id === item.id);
        if (next < 0) return null;
      } else if (key >= current.length) {
        return null;
      }
    }
    resolved.push(next);
    before = at(before, [key]);
    current = at(current, [next]);
  }
  return resolved;
}

function put(root: unknown, path: Path, value: string) {
  let node = root as Tree;
  path.slice(0, -1).forEach((key, index) => {
    if (!node[key] || typeof node[key] !== "object") {
      node[key] = typeof path[index + 1] === "number" ? [] : {};
    }
    node = node[key] as Tree;
  });
  node[path[path.length - 1]] = value;
}

export function mergeTranslations<T extends object>(before: T, translated: T, current: T): void {
  const visit = (value: unknown, path: Path) => {
    if (typeof value === "string") {
      if (!value || value === at(before, path)) return;
      const source = sourcePath(path);
      if (!source) return;
      const resolved = resolvePath(before, current, source);
      if (!resolved || at(before, source) !== at(current, resolved)) return;
      const indexes = resolved.filter((key): key is number => typeof key === "number");
      let index = 0;
      const target = path.map((key) => typeof key === "number" ? indexes[index++] : key);
      // A late translation must not overwrite a newer edit or manual translation.
      if (at(current, target) !== at(before, path)) return;
      put(current, target, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, [...path, index]));
    } else if (value && typeof value === "object") {
      Object.entries(value).forEach(([key, item]) => visit(item, [...path, key]));
    }
  };
  visit(translated, []);
}
