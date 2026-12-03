#!/usr/bin/env python3
"""Rebuild nested object/array literals from hermes-dec pseudo-JS.

hermes-dec emits literals as `rN = {'k': null, ...}` followed by
`rM[i] = rN` (fill i-th placeholder) or `rM['k'] = rN`. This replays only
those literal assignments over a line range and prints the named root as JSON.

usage: recon_objects.py FILE START END ROOT_REGISTER_LINE
  ROOT_REGISTER_LINE: line number of the root `rN = {...}` assignment.
"""
import ast, json, re, sys

LIT = re.compile(r"^\s*(r\d+) = (\{.*\}|\[.*\]|'.*'|\".*\"|-?\d+(?:\.\d+)?|true|false|null);\s*$")
IDX = re.compile(r"^\s*(r\d+)\[(\d+|'[^']*')\] = (r\d+);\s*$")


def py(src):
    src = re.sub(r"\bnull\b", "None", src)
    src = re.sub(r"\btrue\b", "True", src)
    src = re.sub(r"\bfalse\b", "False", src)
    src = re.sub(r"\bundefined\b", "None", src)
    return ast.literal_eval(src)


class Obj:
    def __init__(self, v):
        self.v = v

    def set(self, key, val):
        if isinstance(self.v, dict):
            if isinstance(key, int):
                key = list(self.v.keys())[key]
            self.v[key] = val
        else:
            while len(self.v) <= key:
                self.v.append(None)
            self.v[key] = val


def unwrap(x):
    if isinstance(x, Obj):
        return unwrap(x.v)
    if isinstance(x, dict):
        return {k: unwrap(v) for k, v in x.items()}
    if isinstance(x, list):
        return [unwrap(v) for v in x]
    return x


def main():
    path, start, end, root_line = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    regs, root = {}, None
    with open(path, encoding="utf-8", errors="replace") as f:
        for n, line in enumerate(f, 1):
            if n < start:
                continue
            if n > end:
                break
            m = LIT.match(line)
            if m:
                try:
                    v = py(m.group(2))
                except Exception:
                    continue
                o = Obj(v) if isinstance(v, (dict, list)) else v
                regs[m.group(1)] = o
                if n == root_line:
                    root = o
                continue
            m = IDX.match(line)
            if m and isinstance(regs.get(m.group(1)), Obj) and m.group(3) in regs:
                key = m.group(2)
                key = int(key) if key.isdigit() else key.strip("'")
                try:
                    regs[m.group(1)].set(key, regs[m.group(3)])
                except Exception:
                    pass
    print(json.dumps(unwrap(root), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
