#!/usr/bin/env python3
"""从《【高中】全科学情物料库.xlsx》抽取结构化物料数据，生成 site/data/materials.js。

用法：python3 scripts/build_data.py [xlsx路径]
      python3 scripts/build_data.py --extras   # 没有 Excel 时，仅把 extra_materials.json 合并进现有数据
图片压缩由 scripts/build_media.py 负责（输出 site/media/full 与 site/media/thumb）。
"""
import json, re, sys, os, zipfile, html
from xml.etree import ElementTree as ET
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XLSX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '【高中】全科学情物料库.xlsx')
OUT = os.path.join(ROOT, 'site', 'data', 'materials.js')
EXTRAS = os.path.join(ROOT, 'scripts', 'extra_materials.json')
DIMS = os.path.join(ROOT, 'scripts', 'media_dims.json')

SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治']
SUBJ_RE = re.compile('|'.join(SUBJECTS))
GRADE_RE = re.compile(r'初升高|高一|高二|高三')

def clean(v):
    if v is None:
        return ''
    s = str(v).replace('\r\n', '\n').replace('\r', '\n').replace('\u3000', ' ')
    s = re.sub(r'[ \t]+\n', '\n', s)
    s = re.sub(r'\n{3,}', '\n\n', s)
    return s.strip()

def one_line(s):
    return re.sub(r'\s+', '', s)

# ---------------------------------------------------------------- sheet model
class Sheet:
    def __init__(self, ws):
        self.ws = ws
        self.val = {}      # (r,c) -> text  (top-left cells with value)
        self.span = {}     # (r,c) -> (r1,c1,r2,c2)
        self.cov = {}      # (r,c) -> top-left (r,c) for merged areas
        self.bold = set()
        self.link = {}
        for m in ws.merged_cells.ranges:
            self.span[(m.min_row, m.min_col)] = (m.min_row, m.min_col, m.max_row, m.max_col)
            for r in range(m.min_row, m.max_row + 1):
                for c in range(m.min_col, m.max_col + 1):
                    self.cov[(r, c)] = (m.min_row, m.min_col)
        for row in ws.iter_rows():
            for c in row:
                t = clean(c.value)
                if t:
                    self.val[(c.row, c.column)] = t
                    if c.font is not None and c.font.b:
                        self.bold.add((c.row, c.column))
                    if c.hyperlink is not None:
                        self.link[(c.row, c.column)] = c.hyperlink.target or ''

    def sp(self, rc):
        return self.span.get(rc, (rc[0], rc[1], rc[0], rc[1]))

    def at(self, r, c):
        tl = self.cov.get((r, c), (r, c))
        return tl, self.val.get(tl, '')

    def blocks(self):
        occ = {}
        for tl in self.val:
            r1, c1, r2, c2 = self.sp(tl)
            for r in range(r1, r2 + 1):
                for c in range(c1, c2 + 1):
                    occ[(r, c)] = tl
        seen, comps = set(), []
        for p in sorted(occ):
            if p in seen:
                continue
            st, comp = [p], set()
            seen.add(p)
            while st:
                q = st.pop()
                comp.add(occ[q])
                for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = (q[0] + d[0], q[1] + d[1])
                    if n in occ and n not in seen:
                        seen.add(n)
                        st.append(n)
            cells = sorted(comp)
            rs = [self.sp(t)[0] for t in cells] + [self.sp(t)[2] for t in cells]
            cs = [self.sp(t)[1] for t in cells] + [self.sp(t)[3] for t in cells]
            comps.append({'r1': min(rs), 'r2': max(rs), 'c1': min(cs), 'c2': max(cs), 'cells': cells,
                          'first': self.val[min(cells)]})
        comps.sort(key=lambda b: (b['r1'], b['c1']))
        return comps

    def table_html(self, r1, c1, r2, c2, skip=()):
        starts = [tl for tl in self.val if r1 <= tl[0] <= r2 and c1 <= tl[1] <= c2 and tl not in skip]
        rows = sorted({t[0] for t in starts})
        cols = sorted({t[1] for t in starts})
        if not rows:
            return ''
        rowset, colset = set(rows), set(cols)
        covered = set()
        out = ['<table>']
        HDR = re.compile(r'^(题型|题号|分值|考点|难度|难度系数|一级考点|二级考点|三级考点|考查知识点所属学期|所用教学方法|图片版|篇章|序号|知识点|对应题号|模块|试卷题型|题量|分数|考查内容|考查知识点|题目|文本类型|选材)$')
        for r in rows:
            cells_r = [self.val[(r, c)] for c in cols if (r, c) in self.val and (r, c) not in skip]
            is_h = len(cells_r) >= 2 and sum(1 for x in cells_r if HDR.match(one_line(x))) >= max(2, len(cells_r) - 1)
            out.append('<tr class="h">' if is_h else '<tr>')
            for c in cols:
                if (r, c) in covered:
                    continue
                tl = (r, c)
                if tl in self.val and tl not in skip:
                    a, b, cc, d = self.sp(tl)
                    rs = len([x for x in rows if a <= x <= min(cc, r2)])
                    cs = len([x for x in cols if b <= x <= min(d, c2)])
                    for rr in rows:
                        if a <= rr <= cc:
                            for c3 in cols:
                                if b <= c3 <= d:
                                    covered.add((rr, c3))
                    attrs = ''
                    if rs > 1: attrs += f' rowspan="{rs}"'
                    if cs > 1: attrs += f' colspan="{cs}"'
                    txt = html.escape(self.val[tl]).replace('\n', '<br>')
                    tag = 'th' if is_h else 'td'
                    out.append(f'<{tag}{attrs}>{txt}</{tag}>')
                else:
                    # inside a merged-but-empty area or truly empty
                    cov = self.cov.get(tl)
                    if cov and cov in self.val and cov not in skip:
                        continue
                    out.append('<td class="e"></td>')
            out.append('</tr>')
        out.append('</table>')
        return ''.join(out)

    def block_text(self, b, skip_first=True):
        parts = []
        for i, tl in enumerate(b['cells']):
            if skip_first and i == 0:
                continue
            parts.append(self.val[tl])
        return '\n\n'.join(parts)

# ---------------------------------------------------------------- images
def image_anchors(path):
    z = zipfile.ZipFile(path)
    ns = {'xdr': 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing',
          'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
          'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
    def rels(p):
        d = p.rsplit('/', 1)
        try:
            x = ET.fromstring(z.read(d[0] + '/_rels/' + d[1] + '.rels'))
        except KeyError:
            return {}
        return {r.get('Id'): r.get('Target') for r in x}
    wbrels = rels('xl/workbook.xml')
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    out = {}
    for s in wb.iter('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}sheet'):
        target = 'xl/' + wbrels[s.get('{%s}id' % ns['r'])]
        res = []
        for t in rels(target).values():
            if 'drawing' not in t:
                continue
            dp = 'xl/drawings/' + t.split('/')[-1]
            drl = rels(dp)
            x = ET.fromstring(z.read(dp))
            for anc in x:
                fr = anc.find('xdr:from', ns)
                blip = anc.find('.//a:blip', ns)
                if blip is None or fr is None:
                    continue
                img = drl.get(blip.get('{%s}embed' % ns['r']), '').split('/')[-1]
                res.append({'img': os.path.splitext(img)[0],
                            'r': int(fr.find('xdr:row', ns).text) + 1,
                            'c': int(fr.find('xdr:col', ns).text) + 1})
        out[s.get('name')] = res
    return out

DIM = json.load(open(DIMS)) if os.path.exists(DIMS) else {}

def img_obj(name):
    d = DIM.get(name, {})
    w, h = d.get('full', [0, 0])
    return {'f': name, 'w': w, 'h': h}

# ---------------------------------------------------------------- items
ITEMS = []
def add(**kw):
    kw.setdefault('grade', grade_of(kw.get('title', '') + ' ' + kw.get('sub', '')))
    kw['id'] = f"m{len(ITEMS)+1:03d}"
    ITEMS.append(kw)

def grade_of(t):
    g = GRADE_RE.findall(t)
    order = ['初升高', '高一', '高二', '高三']
    return sorted(set(g), key=order.index) if g else []

def subj_of(*texts):
    for t in texts:
        m = SUBJ_RE.search(t or '')
        if m:
            return m.group(0)
    return ''

# ---------------- 1. 学科物料
# 不规则区域（各阶段连贯性 & 重要性）的人工校准标题
PLAN_TITLE_FIX = {
    'image53': '高一上 vs 高一下：知识连贯性', 'image23': '高一 vs 高二：知识衔接与分值',
    'image71': '高一学习功底决定高二三效率', 'image201': '高一 vs 高二：知识衔接与分值',
    'image38': '高一学习功底决定高二三效率', 'image111': '高一 vs 高二：知识衔接与分值',
    'image34': '英语"水土不服"题型：提分超80分',
    'image184': '高中数学主要知识点关系网', 'image132': '高中三年知识分布',
    'image169': '函数：高中数学的"基石"', 'image35': '函数：高中数学的"基石"',
    'image140': '函数：高中数学的"基石"', 'image6': '高中数学核心知识图谱',
    'image168': '为什么要重视高一数学', 'image143': '为什么要重视高一数学', 'image196': '为什么要重视高一数学',
    'image158': '高中物理学业规划', 'image164': '物理三年知识进阶路线',
    'image148': '为什么高一就要把物理学好（新高一用）', 'image54': '高一下在高中物理中的连续性（新高二用）',
    'image14': '高一下学期物理学习规划', 'image202': '高二下学期物理学习规划',
    'image24': '高一数学全年高效学习规划', 'image39': '高二数学全年高效学习规划', 'image40': '高三数学全年高效复习规划',
}
for _k in ['image197', 'image67', 'image188', 'image57', 'image138', 'image101']:
    PLAN_TITLE_FIX[_k] = '高考数学试卷结构与分值'
for _k in ['image118', 'image72', 'image76', 'image157', 'image12']:
    PLAN_TITLE_FIX[_k] = '高考数学冲刺90分学习规划'
for _k in ['image159', 'image113', 'image55', 'image177', 'image25']:
    PLAN_TITLE_FIX[_k] = '高考数学冲刺120分学习规划'
for _k in ['image47', 'image114', 'image141', 'image191', 'image26']:
    PLAN_TITLE_FIX[_k] = '高考数学冲刺140+分学习规划'

def sheet_subject_materials(S, anchors):
    sections = []
    for (r, c), t in S.val.items():
        if c == 1 and (r, c) in S.span:
            a, _, b, _ = S.sp((r, c))
            sections.append((a, b, one_line(t)))
    sections.sort()
    def section_of(r):
        for a, b, t in sections:
            if a <= r <= b + 1:
                return a, b, t
        return None

    # PDF 链接
    for (r, c), url in S.link.items():
        t = S.val[(r, c)]
        if url.startswith('http'):
            add(module='plan', cat='知识点梳理与分值占比', subject=subj_of(t), kind='pdf',
                title=t.replace('.pdf', ''), url=url, sub='PDF 文档', grade=['高一', '高二'])

    def headers_above(r, c, top):
        res = []
        for rr in range(r - 1, top - 1, -1):
            for cc in range(c, 1, -1):
                tl, t = S.at(rr, cc)
                if not t or tl[1] < 2:
                    continue
                a, b, a2, b2 = S.sp(tl)
                if b <= c <= b2 and a2 < r and len(one_line(t)) <= 20 and t not in [x[1] for x in res]:
                    res.append((tl, one_line(t)))
                break
        return res

    def row_label(r, c, sec_title):
        best = None
        for (rr, cc), t in S.val.items():
            a, b, a2, b2 = S.sp((rr, cc))
            if cc < 2 or b2 >= c or not (a <= r <= a2) or len(one_line(t)) > 12:
                continue
            if sec_title.startswith('各阶段连贯性'):
                if not (b2 == c - 1 or (cc == 2 and c <= 7)):
                    continue
            if best is None or cc > best[0][1]:
                best = ((rr, cc), one_line(t))
        return best

    def subject_from(hdrs, r, c):
        for tl, t in hdrs:
            s = subj_of(t)
            if s:
                return s
        if hdrs:
            tl = hdrs[0][0]
            for cc in range(tl[1], 1, -1):
                _, t = S.at(tl[0], cc)
                if t in SUBJECTS:
                    return t
        return ''

    for a in anchors:
        r, c = a['r'], a['c']
        sec = section_of(r)
        if not sec:
            continue
        top, bot, st = sec
        hdrs = headers_above(r, c, top)
        rl = row_label(r, c, st)
        subj = subject_from(hdrs, r, c) or subj_of(rl[1] if rl else '')
        h = hdrs[0][1] if hdrs else ''
        cat = st.replace('&', ' & ')
        title = h
        if st.startswith('高中全科知识点梳理'):
            cat = '知识点梳理与分值占比'
            title = '高一高二知识难度 / 知识点数量对比（彩色版）' if h in SUBJECTS else h
            title = {'初升高对比': '初高知识量对比', '高一': '高一知识在高考中的重要性',
                     '高二': '高二知识在高考中的重要性', '高一高二对比': '高一高二知识难度对比',
                     '初升高+高一': '初升高 + 高一重要性（合集）',
                     '高一高二+对比': '高一高二重要性 + 难度对比（合集）'}.get(title, title)
        elif st.startswith('高中全科各阶段分值占比'):
            cat = '各阶段分值占比'
            title = f'高中{subj}学业规划' if h in SUBJECTS else f'{h}知识点与分值难度解读'
        elif st.startswith('各学科三年规划'):
            cat = '各学科三年规划'
            title = f'高中三年{subj}学习规划' if r < 104 else f'{subj}三年六阶段学习进阶路线图'
        elif st.startswith('分年级'):
            cat = '分年级学科学情'
            g = rl[1] if rl else ''
            title = {'高一': f'高一年级的重要性 · {subj}', '高二': f'高二{subj}的重要性',
                     '高三': f'高三{subj}复习规划'}.get(g, g)
        elif st.startswith('试卷结构'):
            cat = '高考试卷结构与分值'
            title = f'高考{subj}试卷结构与分值'
        elif st.startswith('提分攻略'):
            cat = '提分攻略'
            title = f'高中{subj}提分攻略 · {rl[1] if rl else ""}'
        else:  # 各阶段连贯性&重要性
            cat = '各阶段连贯性 & 重要性'
            parts = []
            names = [t for _, t in hdrs]
            if names and GRADE_RE.fullmatch(names[0].replace('下', '').replace('上', '')):
                nxt = next((t for t in names[1:] if not SUBJ_RE.fullmatch(t)), '')
                parts = [nxt, names[0]]
            elif names:
                parts = [names[0]]
            if rl:
                if GRADE_RE.fullmatch(rl[1]):
                    parts.append(rl[1])
                else:
                    parts = [rl[1]]
            title = ' · '.join(p for p in parts if p)
            title = re.sub(r'^【(.+?)】', r'\1', title)
            if title == subj:
                title = f'{subj}题型提分重点'
        title = PLAN_TITLE_FIX.get(a['img'], title)
        add(module='plan', cat=cat, subject=subj, kind='image', title=title,
            images=[img_obj(a['img'])], pos=(r, c))

# ---------------- 2. 高考考情
def sheet_exam_situation(S, anchors, year):
    blocks = S.blocks()
    bands = sorted([(b['r1'], b['first']) for b in blocks if b['first'] in SUBJECTS and b['c1'] == 1])
    def band_of(r):
        cur = None
        for br, s in bands:
            if r >= br:
                cur = (br, s)
        return cur
    mains = [b for b in blocks if re.match(r'^20\d\d年高考考情$', b['first'])]
    used = set()
    for m in mains:
        band = band_of(m['r1'])
        nxt = [br for br, _ in bands if br > m['r1']]
        bottom = nxt[0] if nxt else 10 ** 6
        group = [m] + [b for b in blocks if b is not m and b['r1'] > m['r1'] and b['r1'] < bottom
                       and b['c1'] >= m['c1'] - 1 and b['c2'] <= m['c2'] + 2 and b['first'] not in SUBJECTS]
        title_cell = next((S.val[t] for t in m['cells'] if '考情：' in S.val[t]), '')
        paper = re.sub(r'.*\d{4}年(高考)?', '', title_cell).strip()
        prov = next((S.val[t] for t in m['cells'] if re.match(r'^共\d+个省', S.val[t])), '')
        subj = band[1]
        secs = []
        for b in group:
            skip = set()
            if b is m:
                skip = {t for t in m['cells'] if S.val[t] in (m['first'], title_cell, prov)}
            secs.append({'html': S.table_html(b['r1'], b['c1'], b['r2'], b['c2'], skip)})
            used.add(id(b))
        imgs = [img_obj(a['img']) for a in anchors
                if m['c1'] - 1 <= a['c'] <= m['c2'] + 2 and m['r1'] - 1 <= a['r'] < bottom]
        prov_txt = re.sub(r'\s+', ' ', prov)
        add(module='exam', cat=f'{year} 高考考情', subject=subj, year=year, paper=paper, kind='table',
            title=f'{year}{subj}考情 · {paper}', sub=prov_txt, images=imgs, sections=secs, grade=['高三'])
    for b in blocks:
        if '无试卷' in b['first']:
            pass

# ---------------- 3. 试卷拆解
def sheet_paper_breakdown(S, anchors, year):
    blocks = S.blocks()
    titles = [b for b in blocks if re.match(r'^20\d\d高考数学', b['first'])]
    labels = {one_line(b['first']): b for b in blocks if b['r1'] <= 3 and len(b['cells']) == 1
              and not re.match(r'^20\d\d', b['first'])}
    for t in titles:
        paper = re.sub(r'^20\d\d高考数学', '', t['first'])
        below = [b for b in blocks if b is not t and b['r1'] > t['r2'] and abs(b['c1'] - t['c1']) <= 1
                 and b['first'] in ('题目点评', '试卷总评')]
        # 截至下一个同列标题
        nxt = [x['r1'] for x in titles if x is not t and abs(x['c1'] - t['c1']) <= 1 and x['r1'] > t['r1']]
        lim = min(nxt) if nxt else 10 ** 6
        below = [b for b in below if b['r1'] < lim]
        secs = []
        if len(t['cells']) > 1:
            secs.append({'heading': '逐题考点拆解', 'html': S.table_html(t['r1'] + 1, t['c1'], t['r2'], t['c2'])})
        for b in below:
            secs.append({'heading': b['first'], 'text': S.block_text(b)})
        imgs = []
        for a in anchors:
            inside = t['c1'] <= a['c'] <= t['c2'] + 1 and t['r1'] <= a['r'] <= max(t['r2'], t['r1'] + 2)
            lab = S.val.get(S.at(a['r'] - 1, a['c'])[0], '')
            if inside or (one_line(lab) == paper):
                if a['img'] not in ('image252', 'image253'):
                    imgs.append(img_obj(a['img']))
        add(module='paper', cat=f'{year} 数学试卷拆解', subject='数学', year=year, paper=paper,
            kind='table', title=f'{year}高考数学 · {paper}', sub='逐题考点 · 知识点所属学期 · 题目点评',
            images=imgs, sections=secs, grade=['高三'])

# ---------------- 4. 2025 分值分析
def sheet_score_analysis(S, anchors):
    for (r, c), url in S.link.items():
        t = S.val[(r, c)]
        add(module='score', cat='2025 真题分值分布', subject=subj_of(t), kind='pdf', year='2025',
            title=t.replace('.pdf', ''), url=url, sub='PDF 文档', grade=['高三'])
    subj_cols = [(c, t) for (r, c), t in S.val.items() if r == 3 and t in SUBJECTS]
    subj_cols.sort()
    for i, (sc, subj) in enumerate(subj_cols):
        ec = subj_cols[i + 1][0] - 1 if i + 1 < len(subj_cols) else 10 ** 6
        labels = sorted((r, c) for (r, c), t in S.val.items()
                        if c == sc and r >= 4 and one_line(t) in ('整体', '新高考一卷', '新高考二卷', '北京卷', '天津卷', '上海卷'))
        for (r, c) in labels:
            a, _, a2, _ = S.sp((r, c))
            if a2 == a:
                a2 = a  # single row label
            lab = one_line(S.val[(r, c)])
            imgs = [img_obj(x['img']) for x in anchors if sc <= x['c'] <= ec and a <= x['r'] <= a2]
            texts = [t for (rr, cc), t in S.val.items()
                     if sc + 2 < cc <= ec and a <= rr <= a2 and len(t) > 20]
            if not imgs and not texts:
                continue
            secs = [{'heading': '学情分析', 'text': t} for t in texts]
            add(module='score', cat='2025 试卷模块 & 分值分析', subject=subj, year='2025', paper=lab,
                kind='table' if secs else 'image',
                title=f'2025{subj} · {lab}' + ('分值分布' if lab == '整体' else '模块与分值分析'),
                sub='各省卷型与高一/高二/高三分值占比' if lab == '整体' else '真题标注 · 各年级知识分值占比',
                images=imgs, sections=secs, grade=['高一', '高二', '高三'])

# ---------------- 5. 学情分析和学科建议
def sheet_advice(S):
    heads = sorted((c, t) for (r, c), t in S.val.items() if r == 6 and t in SUBJECTS)
    for c, subj in heads:
        mods = sorted((r, cc) for (r, cc), t in S.val.items() if cc == c and r >= 8)
        for (r, _) in mods:
            mod = one_line(S.val[(r, c)])
            f = lambda k: S.at(r, c + k)[1]
            q, ana, sol = f(1), f(2), f(4)
            add(module='advice', cat='学情分析与解决方案', subject=subj, kind='advice',
                title=f'{subj} · {mod}', sub=one_line(q).replace('\n', ' '),
                fields=[{'k': '常考题型与分值', 'v': q}, {'k': '学情分析', 'v': ana}, {'k': '解决方案', 'v': sol}])

# ---------------- 6. 不同分数段话术
def sheet_scripts(S):
    subj_heads = sorted((S.sp(tl), t) for tl, t in S.val.items() if tl[0] == 3 and t in SUBJECTS)
    sec_heads = [(S.sp(tl), one_line(t)) for tl, t in S.val.items() if tl[0] == 4]
    LONG = 60
    def covering(heads, c):
        for (a, b, a2, b2), t in heads:
            if b <= c <= b2:
                return t
        return ''
    def region(subj):
        for (a, b, a2, b2), t in subj_heads:
            if t == subj:
                return b - 2, b2
        return 0, 0
    labels = [(S.sp(tl), one_line(t)) for tl, t in S.val.items() if tl[0] >= 5 and len(one_line(t)) <= 24]
    def is_col_header(sp):
        a, b, a2, b2 = sp
        return any((a2 + 1, cc) in S.val and len(S.val[(a2 + 1, cc)]) >= LONG for cc in range(b, b2 + 1))
    for (r, c), t in sorted(S.val.items()):
        if r <= 4 or len(t) < LONG:
            continue
        a, b, a2, b2 = S.sp((r, c))
        subj = covering(subj_heads, c)
        lo, hi = region(subj)
        section = covering(sec_heads, c)
        col_lab, row_lab = None, None
        for sp, lt in labels:
            la, lb, la2, lb2 = sp
            if not (lo <= lb <= hi):
                continue
            if la2 < a and lb <= c <= lb2 and is_col_header(sp):
                if col_lab is None or la2 > col_lab[0][2]:
                    col_lab = (sp, lt)
            if lb2 < c and la <= a <= la2 and not is_col_header(sp):
                if row_lab is None or lb2 > row_lab[0][3]:
                    row_lab = (sp, lt)
        labs = [x[1] for x in (row_lab, col_lab) if x]
        grade = next((x for x in labs if re.fullmatch(r'(高一|高二|高三|高一高二)', x)), '')
        rest = [x for x in labs if x != grade]
        band = rest[0] if rest else ''
        if section == '按不同板块':
            band = '按板块话术'
        if not band:
            band = section
        band = band.replace('【总话术】', '总话术').replace('/', ' / ').replace('&', ' & ')
        band = re.sub(r'塑危话术$', ' · 塑危话术', band).replace('—', '-')
        band = band.replace('语文各版块常见问题', '各板块常见问题')
        title = f'{subj} · {band}' + (f' · {grade}' if grade else '')
        add(module='script', cat='分数段沟通话术', subject=subj, kind='script', title=title,
            band=band, sub=section, text=t, pos=(SUBJECTS.index(subj) if subj in SUBJECTS else 99, r, c),
            grade=[g for g in ['高一', '高二', '高三'] if g in grade])

MOD_ORDER = ['plan', 'exam', 'paper', 'score', 'advice', 'script']
def finalize():
    # 排序：模块 → 原表位置；同名物料自动编号"样式 n"
    for i, it in enumerate(ITEMS):
        it['_i'] = i
    ITEMS.sort(key=lambda it: (MOD_ORDER.index(it['module']), it['module'] != 'plan' or it['kind'] != 'image',
                               it.get('pos', (0, 0)) if it['module'] in ('plan', 'script') else (0, it['_i']), it['_i']))
    from collections import defaultdict
    groups = defaultdict(list)
    for it in ITEMS:
        if it['kind'] == 'image':
            groups[(it['module'], it['cat'], it['subject'], it['title'])].append(it)
    for g in groups.values():
        if len(g) > 1:
            for n, it in enumerate(g, 1):
                it['variant'] = f'样式 {n}'
    for n, it in enumerate(ITEMS, 1):
        it['id'] = f'm{n:03d}'
        it.pop('pos', None)
        it.pop('_i', None)

def merge_extras(items):
    """并入不在 Excel 中的物料：排在同分类同标题的物料之后。id 固定（x001…），不影响原有 m 编号与分享链接。"""
    with open(EXTRAS, encoding='utf-8') as f:
        extras = json.load(f)
    ids = {e['id'] for e in extras}
    items = [it for it in items if it['id'] not in ids]
    for e in extras:
        same_cat = [i for i, it in enumerate(items) if (it['module'], it['cat']) == (e['module'], e['cat'])]
        same_title = [i for i in same_cat if items[i]['title'] == e['title']]
        at = (same_title or same_cat or [len(items) - 1])[-1] + 1
        items.insert(at, e)
    return items

def write_out(items):
    items = merge_extras(items)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* 由 scripts/build_data.py 自动生成，请勿手工修改 */\nwindow.MATERIALS = ')
        json.dump(items, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    from collections import Counter
    print(len(items), Counter(i['module'] for i in items), os.path.getsize(OUT) // 1024, 'KB')

def main():
    if '--extras' in sys.argv:
        with open(OUT, encoding='utf-8') as f:
            src = f.read()
        write_out(json.loads(src[src.index('window.MATERIALS = ') + 19:].rstrip().rstrip(';')))
        return
    wb = openpyxl.load_workbook(XLSX)
    anchors = image_anchors(XLSX)
    sheet_subject_materials(Sheet(wb['学科物料']), anchors['学科物料'])
    sheet_exam_situation(Sheet(wb['2026年高考考情']), anchors['2026年高考考情'], '2026')
    sheet_exam_situation(Sheet(wb['2025年高考考情']), anchors['2025年高考考情'], '2025')
    sheet_paper_breakdown(Sheet(wb['2026试卷拆解']), anchors['2026试卷拆解'], '2026')
    sheet_paper_breakdown(Sheet(wb['2025试卷拆解']), anchors['2025试卷拆解'], '2025')
    sheet_score_analysis(Sheet(wb['2025高考试卷模块&分值分析']), anchors['2025高考试卷模块&分值分析'])
    sheet_advice(Sheet(wb['学情分析和学科建议']))
    sheet_scripts(Sheet(wb['不同分数段分析建议话术']))
    finalize()
    write_out(ITEMS)

if __name__ == '__main__':
    main()
