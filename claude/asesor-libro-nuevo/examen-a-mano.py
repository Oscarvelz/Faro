"""EXAMEN DEL JUEZ: las 482 respuestas del piloto, juzgadas a mano leyéndolas una por una, antes de escribir el juez.
b bien · f falso · m mudo · o otra pregunta · v pregunta de vuelta · a a medias · h hueco. En orden de fila."""
M = {}
M["T1"] = "".join("""
bbvoobbfmfom
bbbbbbvbbbboo
bbbobbbboobb
bmbbbbvbobb
bbmmmbbvmmm
bbbbbbooffff
bbbbhbbbbbo
bbbfoofmfbbb
bfmfmoofmfof
bbbbbbbbbbboo
bbbobbbboobb
bmbbobvmobb
bbmmmbovmmm
bbbbbbooffff
bbobhbbbbbf
bfmfvfobffbb
""".split())
M["T2"] = "fffofbbo" "af" "oooooo" "fff" + "ffmffbbo" "ao" "ooo" "moo" "fff"
M["T3"] = "bbbbbbbbbbobbbmmfobobbf" + "bbbbbbbbbbobbbmmfoaobbf" + "bbbbbbbbbbobbbmmfoaoabf"
M["T4"] = "bbofffbabavvvvfbabbbf" + "bbofffbabvfbbbf"
M["T5"] = "bombbmbmoofbffbbmbmfmmomm"
M["T6"] = "o" * 16 + "f" * 16
M["T7"] = "b" * 34 + "o" * 12 + "bbbb" + "oo" + "bb"
M["T8"] = "bffffmooommmfhhhmmbb" + "bffffmmommmmfhhhmmaa"
N = {"T1": 188, "T2": 38, "T3": 69, "T4": 36, "T5": 25, "T6": 32, "T7": 54, "T8": 40}
L = {"b": "bien", "f": "falso", "m": "mudo", "o": "otra pregunta", "v": "pregunta de vuelta", "a": "a medias", "h": "hueco"}
for s, n in N.items(): assert len(M[s]) == n, (s, len(M[s]), n)
MANO = {f"p{s}-{i + 1:04d}": L[c] for s in M for i, c in enumerate(M[s])}
