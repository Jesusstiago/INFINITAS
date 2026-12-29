#!/usr/bin/env python3
"""Pone en sw.js la huella de cada archivo. Hay que ejecutarlo antes de cada publicación: python3 version.py"""
import hashlib, json, re
s = open('sw.js', encoding='utf8').read()
nombres = json.loads(re.search(r'F=(\{.*?\}|\[.*?\]);', s, re.S).group(1))
F = {f: hashlib.sha256(open('index.html' if f == './' else f, 'rb').read()).hexdigest() for f in nombres}
resto = s[s.index('\n') + 1:]
C = hashlib.sha256((json.dumps(F) + resto).encode()).hexdigest()[:10]
open('sw.js', 'w', encoding='utf8').write(f"const C='infinitas-{C}',F={json.dumps(F)};\n{resto}")
print('infinitas-' + C)
