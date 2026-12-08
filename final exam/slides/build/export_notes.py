# Extrai a fala de cada slide de transcricao.Rmd para slides/notes.js (exibida no celular)
# Executar a partir de "final exam":  python slides/build/export_notes.py
import re, json

t = open('transcricao.Rmd', encoding='utf8').read()
parts = re.split(r'\n## Slide (\d+) — ', t)
REPL = [
    (r'\hat{\lambda}', 'λ̂'), (r'\lambda', 'λ'), (r'\kappa', 'κ'), (r'\alpha', 'α'),
    (r'\sigma', 'σ'), (r'\chi', 'χ'), (r'\sqrt{Y}', '√Y'), (r'\log', 'log'),
    (r'\mathbf{X}^{*\top}\mathbf{X}^*', 'X*ᵀX*'), (r'\mathbf{X}^\top\mathbf{X}', 'XᵀX'),
    (r'\mathbf{X}', 'X'), (r'\widehat{\text{Likes}}', 'Likes^'), (r'\text{', '{'),
    (r'\,', ' '), (r'\;', ' '), (r'\pm', '±'), (r'\times', '×'), (r'\approx', '≈'),
    (r'\infty', '∞'), (r'\ge', '≥'), (r'\hat{Y}', 'Ŷ'), (r'\ell', 'ℓ'), (r'\le', '≤'),
]
notes = []
for i in range(1, len(parts), 2):
    body = parts[i + 1].split('\n# Controle')[0]
    meta = re.search(r'\*\*Meta:\*\* ([^|]+)\| \*\*Tempo acumulado:\*\* (\S+)', body)
    lines = body.split('\n')[1:]
    txt = '\n'.join(l for l in lines if not l.startswith('>') and l.strip() != '---').strip()
    txt = txt.replace('$', '')
    for a, b in REPL:
        txt = txt.replace(a, b)
    txt = re.sub(r'[{}`*\\_^]', '', txt)
    txt = re.sub(r'[ \t]+', ' ', txt)
    notes.append({'meta': meta.group(1).strip() if meta else '',
                  'acc': meta.group(2) if meta else '', 'text': txt})

with open('slides/notes.js', 'w', encoding='utf8') as f:
    f.write('window.DECK_NOTES = ' + json.dumps(notes, ensure_ascii=False) + ';')
print(len(notes))
print(notes[9]['text'][:500])
