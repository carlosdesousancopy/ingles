"""Lesson PDFs (aula + linhas para copiar) and test PDFs, with reportlab."""
import os, re, html, json
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
                                KeepTogether, PageBreak, Flowable)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from common import load, copy_lines, APP

L = '/usr/share/fonts/truetype/liberation/Liberation'
for fam, base in (('Sans', 'Sans'), ('Serif', 'Serif')):
    pdfmetrics.registerFont(TTFont(fam, f'{L}{base}-Regular.ttf'))
    pdfmetrics.registerFont(TTFont(fam + '-B', f'{L}{base}-Bold.ttf'))
    pdfmetrics.registerFont(TTFont(fam + '-I', f'{L}{base}-Italic.ttf'))
    pdfmetrics.registerFont(TTFont(fam + '-BI', f'{L}{base}-BoldItalic.ttf'))
pdfmetrics.registerFont(TTFont('DV', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily('Sans', normal='Sans', bold='Sans-B', italic='Sans-I', boldItalic='Sans-BI')
registerFontFamily('Serif', normal='Serif', bold='Serif-B', italic='Serif-I', boldItalic='Serif-BI')

NAVY = colors.HexColor('#101935'); GOLD = colors.HexColor('#c8932a'); INK = colors.HexColor('#1b2033')
SOFT = colors.HexColor('#5b6275'); TINT = colors.HexColor('#f3efe4'); LINE = colors.HexColor('#c9c3b3')
GREEN = colors.HexColor('#1f7a4d'); RED = colors.HexColor('#b3362c')

S = {
    'h1': ParagraphStyle('h1', fontName='Sans-B', fontSize=20, leading=24, textColor=colors.white),
    'sub': ParagraphStyle('sub', fontName='Sans', fontSize=9.5, leading=13, textColor=colors.HexColor('#e9dcb8')),
    'h2': ParagraphStyle('h2', fontName='Sans-B', fontSize=12.5, leading=16, textColor=NAVY, spaceBefore=10, spaceAfter=4),
    'body': ParagraphStyle('body', fontName='Sans', fontSize=10, leading=14, textColor=INK),
    'small': ParagraphStyle('small', fontName='Sans', fontSize=8.5, leading=11.5, textColor=SOFT),
    'text': ParagraphStyle('text', fontName='Serif', fontSize=11.5, leading=17.5, textColor=INK),
    'copy': ParagraphStyle('copy', fontName='Serif', fontSize=13, leading=17, textColor=INK),
    'num': ParagraphStyle('num', fontName='Sans-B', fontSize=9, leading=17, textColor=GOLD, alignment=2),
    'q': ParagraphStyle('q', fontName='Sans', fontSize=10, leading=14, textColor=INK, spaceBefore=3),
}


def rl(s):
    """Lesson HTML -> reportlab markup."""
    s = re.sub(r'<span[^>]*>|</span>', '', s)
    s = s.replace('<br>', '<br/>')
    return sym(s)


def sym(s):
    for ch in '✔✘☐→✓✗':
        s = s.replace(ch, f'<font name="DV">{ch}</font>')
    return s


def card_md(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    return s.replace('\n', '<br/>')


class Band(Flowable):
    def __init__(self, title, sub, w):
        super().__init__(); self.title, self.sub, self.w = title, sub, w
        self.p1 = Paragraph(title, S['h1']); self.p2 = Paragraph(sub, S['sub'])

    def wrap(self, aw, ah):
        _, h1 = self.p1.wrap(aw - 28, ah); _, h2 = self.p2.wrap(aw - 28, ah)
        self.h = h1 + h2 + 26
        return aw, self.h

    def draw(self):
        c = self.canv
        c.setFillColor(NAVY); c.roundRect(0, 0, self.w, self.h, 8, fill=1, stroke=0)
        c.setFillColor(GOLD); c.rect(0, 0, 6, self.h, fill=1, stroke=0)
        _, h2 = self.p2.wrap(self.w - 28, 999)
        self.p2.drawOn(c, 16, 10)
        _, h1 = self.p1.wrap(self.w - 28, 999)
        self.p1.drawOn(c, 16, 14 + h2)


class Ruled(Flowable):
    def __init__(self, n, w, gap=22, numbered=True):
        super().__init__(); self.n, self.w, self.gap, self.numbered = n, w, gap, numbered

    def wrap(self, aw, ah):
        return aw, self.n * self.gap + 4

    def draw(self):
        c = self.canv
        for i in range(self.n):
            y = (self.n - i - 1) * self.gap + 2
            c.setStrokeColor(LINE); c.setLineWidth(0.7); c.line(22, y, self.w, y)
            if self.numbered:
                c.setFillColor(GOLD); c.setFont('Sans-B', 8); c.drawRightString(16, y + 3, str(i + 1))


def footer(c, d):
    c.saveState(); c.setFont('Sans', 7.5); c.setFillColor(SOFT)
    c.drawString(18 * mm, 10 * mm, 'English · Lieutenant Albu')
    c.drawRightString(letter[0] - 18 * mm, 10 * mm, 'page %d' % d.page)
    c.restoreState()


def doc(path):
    d = BaseDocTemplate(path, pagesize=letter, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=15 * mm,
                        bottomMargin=16 * mm, title=os.path.basename(path), author='English')
    fr = Frame(d.leftMargin, d.bottomMargin, d.width, d.height, id='f', leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    d.addPageTemplates([PageTemplate(id='p', frames=[fr], onPage=footer)])
    return d


def boxed(flows, bg=TINT, border=None, pad=9):
    t = Table([[flows]], colWidths=['100%'])
    st = [('BACKGROUND', (0, 0), (-1, -1), bg), ('LEFTPADDING', (0, 0), (-1, -1), pad), ('RIGHTPADDING', (0, 0), (-1, -1), pad),
          ('TOPPADDING', (0, 0), (-1, -1), pad), ('BOTTOMPADDING', (0, 0), (-1, -1), pad), ('ROUNDEDCORNERS', [6, 6, 6, 6])]
    if border:
        st.append(('LINEBEFORE', (0, 0), (0, -1), 3, border))
    t.setStyle(TableStyle(st))
    return t


def exercise_line(c):
    q = card_md(c['front']).replace('___', '__________').replace('____', '__________')
    return q


def en_label(s):
    return re.sub(r'\bDia\b', 'Day', re.sub(r'\bBloco\b', 'Block', s))


def lesson_pdf(l, cards, out):
    d = doc(out); W = d.width; st = []
    st.append(Band(f"{en_label(l['label'])} · {html.escape(l['title'])}",
                   f"{l['theme']} · Murphy {l['murphy']} · Lieutenant Albu · English", W))
    st.append(Spacer(1, 8))
    if l.get('steps'):
        st.append(boxed([Paragraph(sym(f"<b>{i}.</b> {s}" if not s.startswith('<i>') else s), S['body']) for i, s in enumerate(l['steps'], 1)]))
        st.append(Spacer(1, 6))
    st.append(Paragraph('Text', S['h2']))
    st.append(boxed([Paragraph(html.escape(l['text']), S['text'])], bg=colors.white, border=GOLD, pad=11))
    st.append(Paragraph('Words', S['h2']))
    rows = [[Paragraph(f"<b>{html.escape(w)}</b>", S['body']), Paragraph(html.escape(m), S['body'])] for w, m in l['vocab']]
    t = Table(rows, colWidths=[42 * mm, W - 42 * mm])
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.4, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)]))
    st.append(t)
    st.append(Spacer(1, 6))
    st.append(Paragraph(f"<b>Say it:</b> {html.escape(l['say'])}", S['body']))
    st.append(KeepTogether([Paragraph('Grammar', S['h2']), boxed([Paragraph(rl(l['gram']), S['body'])], border=NAVY)]))
    st.append(KeepTogether([Paragraph('Challenge', S['h2']), Paragraph(rl(l['ch']), S['body']), Spacer(1, 4), Ruled(3, W, numbered=False)]))
    ex = [c for c in cards if c['tag'] in l['tags']]
    if ex:
        st.append(PageBreak())
        st.append(Paragraph(f"Exercises · write by hand ({len(ex)})", S['h2']))
        for i, c in enumerate(ex, 1):
            st.append(KeepTogether([Paragraph(f"<b>{i}.</b> {exercise_line(c)}", S['q']), Ruled(1, W, gap=18, numbered=False)]))
        st.append(Spacer(1, 10))
        key = ' · '.join(f"<b>{i}</b> {card_md(c['back']).split('<br/>')[0]}" for i, c in enumerate(ex, 1))
        st.append(boxed([Paragraph('<b>Answers</b> (check only at the end): ' + key, S['small'])], bg=colors.HexColor('#f6f6f6')))
    d.build(st)


def lines_pdf(l, out):
    d = doc(out); W = d.width; st = []
    lines = copy_lines(l['text'])
    st.append(Band(f"Lines to copy · {en_label(l['label'])}", f"{html.escape(l['title'])} · {len(lines)} lines · copy by hand, slowly, letter by letter", W))
    st.append(Spacer(1, 12))
    rows = [[Paragraph(str(i), S['num']), Paragraph(html.escape(x), S['copy'])] for i, x in enumerate(lines, 1)]
    t = Table(rows, colWidths=[9 * mm, W - 9 * mm])
    t.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 2), ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
                           ('LINEBELOW', (1, 0), (1, -1), 0.3, colors.HexColor('#e6e1d3'))]))
    st.append(t)
    st.append(Spacer(1, 10))
    st.append(Paragraph(sym('☐ Copied   ☐ Read aloud   ☐ Listened to the audio   Start: ______   End: ______'), S['body']))
    st.append(Paragraph('<i>Hard day? Minimum: 5 lines. Never zero.</i>', S['small']))
    st.append(PageBreak())
    st.append(Paragraph('Write here', S['h2']))
    st.append(Ruled(len(lines), W, gap=27))
    d.build(st)


def test_pdf(key, t, out):
    d = doc(out); W = d.width; st = []
    st.append(Band(t['name'], f"{len(t['qs'])} questions · choose A, B, C or D · answer key at the end", W))
    sec = None
    for i, q in enumerate(t['qs'], 1):
        blk = []
        if q['sec'] != sec:
            sec = q['sec']; blk.append(Paragraph(f"{sec} — {html.escape(q['instr'])}", S['h2']))
        stem = q['q'] if q['q'] else ''
        blk.append(Paragraph(f"<b>{i}.</b> {stem}", S['q']))
        blk.append(Paragraph('   '.join(f"<b>{'ABCD'[j]})</b> {html.escape(o)}" for j, o in enumerate(q['opts'])), S['body']))
        st.append(KeepTogether(blk))
    st.append(PageBreak())
    st.append(Paragraph('Answer key', S['h2']))
    for i, q in enumerate(t['qs'], 1):
        st.append(Paragraph(f"<b>{i}. {'ABCD'[q['a']]}</b> — {html.escape(q['why'])}", S['small']))
    d.build(st)


if __name__ == '__main__':
    C = json.load(open(os.path.join(APP, 'data', 'content.json')))
    os.makedirs(os.path.join(APP, 'pdf'), exist_ok=True)
    for l in C['lessons']:
        lesson_pdf(l, C['cards'], os.path.join(APP, 'pdf', f"{l['id']}-aula.pdf"))
        lines_pdf(l, os.path.join(APP, 'pdf', f"{l['id']}-linhas.pdf"))
    for k, t in C['tests'].items():
        test_pdf(k, t, os.path.join(APP, 'pdf', f"teste-{k}.pdf"))
    print('pdfs ok')
