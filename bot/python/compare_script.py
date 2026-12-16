"""Compares a script with what was said in the recording.

  .venv/bin/python bot/python/compare_script.py <input.json>       {"lines": ["…", …], "said": "…"}

Prints one line of JSON: how much of the script was said, and every line that was said differently. Numbers are compared by
value, so "42,184" and "forty-two thousand one hundred eighty-four" are the same, and so are "51%" and "51 percent"."""
import json, re, sys
from difflib import SequenceMatcher
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'videos/sports/_house'))
from stats import numbers      # noqa: E402
WORD = re.compile(r"[^\W_]+(?:['’][^\W_]+)*")
SAME = {'vs': 'versus', 'ok': 'okay', '%': 'percent', '&': 'and', '$': 'dollar', 'dollars': 'dollar', 'gonna': 'goingto'}

def tokens(text):
    """[(what to compare, is it a number, start, end)], in order."""
    out, spans, at = [], [], 0
    for n in numbers(text):
        a = text.index(n.said, at); at = a + len(n.said)
        # A season like 2019-20 is more than its first year, and "first" is not "one".
        season = re.fullmatch(r'\d{4}[-–/]\d\d', n.said); digits = n.said[0].isdigit() or n.said[0] == '.'
        suffix = re.match(r'(?:st|nd|rd|th)\b', text[at:]) if digits else None
        ordinal = bool(suffix) or (not digits and n.said.split('-')[-1].split()[-1].lower() in ORDINALS)
        if suffix: at += suffix.end()
        spans.append((a, at)); out.append((f'#{n.said.replace("–", "-").replace("/", "-")}' if season else f'#{n.value:.10g}{"th" if ordinal else ""}', True, a, at))
    inside = lambda i: any(a <= i < b for a, b in spans)
    for m in re.finditer(WORD.pattern + r'|[%&$]', text):
        if inside(m.start()): continue
        w = re.sub(r"['’]", '', m.group().lower()); out.append((SAME.get(w, w), False, m.start(), m.end()))
    out.sort(key=lambda t: t[2])
    for i in range(len(out) - 1):                # $5 is said as "5 dollars"
        if text[out[i][2]] == '$' and out[i + 1][1]: out[i], out[i + 1] = out[i + 1], out[i]
    return out
ORDINALS = set('first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth twentieth thirtieth fiftieth hundredth'.split())

def compare(lines, said):
    script = [(t, i) for i, line in enumerate(lines) for t in tokens(line)]; spoken = tokens(said)
    a, b = [t[0] for t, _ in script], [t[0] for t in spoken]; match = SequenceMatcher(None, a, b, autojunk=False)
    heard = {i: [] for i in range(len(lines))}; wrong = set()
    for kind, i1, i2, j1, j2 in match.get_opcodes():
        if kind == 'equal':
            for i, j in zip(range(i1, i2), range(j1, j2)): heard[script[i][1]].append(j)
            continue
        wrong |= {script[i][1] for i in range(i1, i2)}
        for j in range(j1, j2):                  # words that replace some belong to the same lines. Added ones go with the line before
            i = i1 + (j - j1) * (i2 - i1) // (j2 - j1) if i2 > i1 else max(0, i1 - 1)
            if script: heard[script[i][1]].append(j); wrong.add(script[i][1])
    out = []
    for i in sorted(wrong):
        js = heard[i]; mine = [t[0] for t, l in script if l == i and t[1]]; theirs = [spoken[j][0] for j in js if spoken[j][1]]
        text = said[min(spoken[j][2] for j in js):max(spoken[j][3] for j in js)] if js else ''
        out.append(dict(line=i + 1, script=lines[i], said=text, numbers=mine != theirs))
    return dict(same=sum(m.size for m in match.get_matching_blocks()) / max(1, len(a)), differences=out)

if __name__ == '__main__': d = json.loads(Path(sys.argv[1]).read_text()); print(json.dumps(compare(d['lines'], d['said']), ensure_ascii=False))
