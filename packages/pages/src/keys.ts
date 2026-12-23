/** React keys for things told apart by name. Two of one name each keep their own, where React would mix them up. */
export function keysOf(names: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const n = seen.get(name) ?? 0;
    seen.set(name, n + 1);
    return n ? `${name} ${n + 1}` : name;
  });
}
