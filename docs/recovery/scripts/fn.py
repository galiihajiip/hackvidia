#!/usr/bin/env python3
"""Print a decompiled function by its original name, trimmed of jump noise.

usage: fn.py FILE NAME [MAXLINES] [NTH]
"""
import re, sys

path, name = sys.argv[1], sys.argv[2]
maxlines = int(sys.argv[3]) if len(sys.argv) > 3 else 400
nth = int(sys.argv[4]) if len(sys.argv) > 4 else 1

hdr = re.compile(r"Original name: %s, " % re.escape(name))
noise = re.compile(r"^\s*(case \d+:|_fun\d+: for\(var|default:)")
seen, out, depth, active = 0, [], 0, False
with open(path, encoding="utf-8", errors="replace") as f:
    for n, line in enumerate(f, 1):
        if not active:
            if hdr.search(line):
                seen += 1
                if seen == nth:
                    active, depth = True, 0
                    out.append(f"// line {n}")
            if not active:
                continue
        depth += line.count("{") - line.count("}")
        if not noise.match(line):
            out.append(line.rstrip()[:300])
        if depth <= 0 and len(out) > 2 or len(out) >= maxlines:
            break
print("\n".join(out))
