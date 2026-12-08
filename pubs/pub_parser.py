import html
import re
from pathlib import Path
from xml.dom import minidom

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLICATION_ITEMS_PATH = ROOT_DIR / "publication_items.html"
PUBLICATION_PAGE_PATH = ROOT_DIR / "publication.html"
XML_PATH = Path(__file__).resolve().parent / "publication_list.xml"
BIB_PATH = Path(__file__).resolve().parent / "pubs.bib"
START_MARKER = "<!-- PUBLICATION_ITEMS:START -->"
END_MARKER = "<!-- PUBLICATION_ITEMS:END -->"


# ---------------------------------------------------------------------------
# BibTeX: pubs.bib is shared with the CV (Overleaf), where Ronan's name is
# bolded and awards are stored in note={\award{...}}. clean_bibtex() turns an
# entry into plain BibTeX suitable for copy/paste from the website.
# ---------------------------------------------------------------------------

BIB_FIELD_ORDER = ['title', 'author', 'booktitle', 'journal', 'volume', 'number',
                   'pages', 'publisher', 'institution', 'year', 'howpublished',
                   'eprint', 'archiveprefix', 'note']
BIB_DROP_FIELDS = {'keywords', 'language', 'numpages', 'location'}


def _match_brace(s, i):
    """s[i] is '{'; return the index just past its matching '}'."""
    depth = 0
    for j in range(i, len(s)):
        if s[j] == '{':
            depth += 1
        elif s[j] == '}':
            depth -= 1
            if depth == 0:
                return j + 1
    raise ValueError("unbalanced braces in pubs.bib")


def parse_bib(text):
    """Minimal BibTeX reader: {key: (entry_type, [(field, value), ...])}."""
    entries = {}
    for m in re.finditer(r'@(\w+)\s*\{\s*([^,\s]+)\s*,', text):
        end = _match_brace(text, text.index('{', m.start()))
        body = text[m.end():end - 1]
        fields, i = [], 0
        while True:
            fm = re.compile(r'[\s,]*(\w+)\s*=\s*').match(body, i)
            if not fm or fm.end() >= len(body):
                break
            j = fm.end()
            if body[j] == '{':
                k = _match_brace(body, j)
                value = body[j + 1:k - 1]
            elif body[j] == '"':
                k = body.index('"', j + 1) + 1
                value = body[j + 1:k - 1]
            else:
                k = re.compile(r'[,}\n]|$').search(body, j).start()
                value = body[j:k].strip()
            fields.append((fm.group(1).lower(), ' '.join(value.split())))
            i = k
        entries[m.group(2)] = (m.group(1).lower(), fields)
    return entries


def _unbold(value):
    value = re.sub(r'\{\\textbf\{([^{}]*)\}\}', r'\1', value)
    value = re.sub(r'\\textbf\{([^{}]*)\}', r'\1', value)
    return value


def clean_bibtex(key, entry_type, fields):
    out = {}
    for name, value in fields:
        if name in BIB_DROP_FIELDS or '\\award' in value:
            continue
        value = _unbold(value)
        if name in ('author', 'note'):
            value = re.sub(r'Le~Bras,\s*R(?![\w.])', 'Le Bras, Ronan', value)
            value = value.replace('~', ' ')
        out[name] = value
    names = [n for n in BIB_FIELD_ORDER if n in out] + [n for n in out if n not in BIB_FIELD_ORDER]
    width = max(len(n) for n in names)
    lines = [f'  {n.ljust(width)} = {{{out[n]}}}' for n in names]
    return f'@{entry_type}{{{key},\n' + ',\n'.join(lines) + '\n}'


def getNodeText(node):

    nodelist = node.childNodes
    result = []
    for node in nodelist:
        if node.nodeType == node.TEXT_NODE:
            result.append(node.data)
    return ''.join(result)

conf_fullname_map = {
    'AAAI': 'Conference on Artificial Intelligence',
    'ACL': 'Association for Computational Linguistics',
    'Findings of ACL': 'Association for Computational Linguistics',
    'AKBC': 'Automated Knowledge Base Construction',
    'CompSust': 'International Conference on Computational Sustainability',
    'CP': 'International Conference on Principles and Practice of Constraint Programming',
    'CPAIOR': 'International Conference on Integration of Artificial Intelligence and Operations Research Techniques in Constraint Programming',
    'CVPR': 'Conference on Computer Vision and Pattern Recognition',
    'IAAI': 'Conference on Innovative Applications of Artificial Intelligence',
    'IJCAI': 'International Joint Conference on Artificial Intelligence',
    'EMNLP': 'Empirical Methods in Natural Language Processing',
    'Findings of EMNLP': 'Empirical Methods in Natural Language Processing',
    'HCOMP': 'AAAI Conference on Human Computation and Crowdsourcing',
    'ICLR': 'International Conference on Learning Representations',
    'ICML': 'International Conference on Machine Learning',
    'NAACL': 'North American Chapter of the Association for Computational Linguistics',
    'NeurIPS': 'Conference on Neural Information Processing Systems',
    'NeurIPS Datasets and Benchmarks Track': 'Conference on Neural Information Processing Systems',
    'SAT': 'International Conference on Theory and Applications of Satisfiability Testing',
    'SemEval-NAACL': 'North American Chapter of the Association for Computational Linguistics',
    'The VLDB Journal': 'The International Journal on Very Large Data Bases',
    'VLDB': 'International Conference on Very Large Data Bases',
    'NIPS Workshop (HCSCS)': 'Human Computation for Science and Computational Sustainability NIPS Workshop',
    'CPAIOR Workshop (CROCS)': 'International Workshop on Constraint Reasoning and Optimization for Computational Sustainability',
}

conf_shortname_map = {
    'Nature Machine Intelligence': 'Nature MI',
    'Communications of the ACM': 'CACM',
    'The Journal of Economic Behavior and Organization': 'JEBO',
    'ACS Combinatorial Science': 'ACS Comb. Sci.',
    'The VLDB Journal': 'VLDB J.',
    'COLM Workshop on Efficient Reasoning': 'COLM Workshop',
    'NIPS Workshop (HCSCS)': 'NIPS Workshop',
    'CPAIOR Workshop (CROCS)': 'CPAIOR Workshop',
    'Transactions on Machine Learning Research': 'TMLR',
    'NeurIPS Datasets and Benchmarks Track': 'NeurIPS',
    'SemEval-NAACL': 'NAACL',
    'Findings of EMNLP': 'EMNLP',
    'Findings of ACL': 'ACL'
}

journals = ['The VLDB Journal', 'The Journal of Economic Behavior and Organization', 'Nature Machine Intelligence', 'Transactions on Machine Learning Research', 'Communications of the ACM', 'AI Magazine', 'ACS Combinatorial Science']

# Short venue names used by the filter chips on the publications page.
# Venues not listed here use getConfShortName(conf).
venue_filter_map = {
    'Transactions on Machine Learning Research': 'TMLR',
    'Nature Machine Intelligence': 'Nature MI',
    'Communications of the ACM': 'CACM',
    'The Journal of Economic Behavior and Organization': 'JEBO',
    'The VLDB Journal': 'VLDB',
    'ACS Combinatorial Science': 'ACS Comb. Sci.',
    'COLM Workshop on Efficient Reasoning': 'COLM',
    'NIPS Workshop (HCSCS)': 'NeurIPS',
    'CPAIOR Workshop (CROCS)': 'CPAIOR',
}


def pub_type(conf):
    """journal | conference | workshop | preprint, for the type filter."""
    if conf in journals:
        return 'journal'
    if conf == 'arXiv':
        return 'preprint'
    if 'workshop' in conf.lower():
        return 'workshop'
    return 'conference'


def getConfName(conf, year):
    ret = conf + " " + year
    if conf in conf_fullname_map:
        ret = conf_fullname_map[conf] + ", " + ret
    return ret


def getConfShortName(conf):
    ret = conf
    if conf in conf_shortname_map:
        ret = conf_shortname_map[conf]
    return ret


LINK_HOSTS = [
    ('semanticscholar.org', 'View on Semantic Scholar'),
    ('arxiv.org', 'View on arXiv'),
    ('aclanthology.org', 'View on ACL Anthology'),
    ('openreview.net', 'View on OpenReview'),
    ('doi.org', 'View publisher page'),
    ('sciencedirect.com', 'View on ScienceDirect'),
]


def describe_link(link):
    """Tooltip text and Font Awesome icon for a card's external link."""
    if link.lower().split('?')[0].endswith('.pdf'):
        return 'Download PDF', 'fa-file-pdf-o'
    for host, label in LINK_HOSTS:
        if host in link:
            return label, 'fa-globe'
    return 'View paper online', 'fa-globe'


def describe_pdf(url):
    if 'semanticscholar.org/reader/' in url:
        return 'Read PDF in Semantic Scholar reader', 'fa-file-pdf-o'
    return 'Open PDF', 'fa-file-pdf-o'


def link_button(url, pdf=False):
    label, icon = describe_pdf(url) if pdf else describe_link(url)
    return f'''
                                                            <a href="{html.escape(url)}" title="{label}" aria-label="{label}" target="_blank" rel="noopener noreferrer">
                                                                <i class="fa {icon}"></i>
                                                            </a>'''


def writeHTML(paper, link, authors, year, conf, abstract, award, bibtex='', extra_links=(), pdf=''):
    s='''<div class="item" data-year="YEARPH" data-type="PTYPEPH" data-venue="VENUEPH" data-award="AWARDFLAGPH">
                                                    <div class="pubmain">
                                                        <div class="pubassets">

                                                            <a href="#" class="pubcollapse" title="Show abstract and BibTeX" aria-label="Show abstract and BibTeX" aria-expanded="false">
                                                                <i class="fa fa-expand"></i>
                                                            </a>LINKSPH
                                                        </div>

                                                        <h4 class="pubtitle">PAPERPH</h4>
                                                        <div class="pubauthor">AUTHORSPH</div>
                                                        <div class="pubauthor">
                                                        </div>
                                                        <div class="pubcite"><span class="label label-success">CONFPH</span> CONFFULLPH </div>
                                                        AWARDPH
                                                    </div>
                                                    <div class="pubdetails">
ABSTRACTPHBIBTEXPH
                                                    </div>
        </div>'''
    short_conf = getConfShortName(conf)
    s = s.replace('PTYPEPH', pub_type(conf))
    # Preprints have no venue chip (the "Preprint" type chip covers them)
    venue = '' if pub_type(conf) == 'preprint' else venue_filter_map.get(conf, short_conf)
    s = s.replace('VENUEPH', html.escape(venue))
    s = s.replace('AWARDFLAGPH', 'true' if award else 'false')
    s = s.replace('PAPERPH', paper)
    # Buttons float right, so later links appear further left:
    # [web links] [main link] [PDF] [expand]
    buttons = (link_button(pdf, pdf=True) if pdf else '') + ''.join(link_button(u) for u in [link, *extra_links] if u)
    s = s.replace('LINKSPH', buttons)
    s = s.replace('AUTHORSPH', authors)
    s = s.replace('YEARPH', year)
    s = s.replace('CONFPH', short_conf)
    s = s.replace('CONFFULLPH', getConfName(conf, year))
    # Some old workshop papers have no abstract; leave the section out instead of showing an empty one
    abstract_html = ('''
                                                        <h4>Abstract</h4>
                                                        <p>''' + abstract + '</p>') if abstract.strip() else ''
    s = s.replace('ABSTRACTPH', abstract_html)
    if not abstract.strip():
        s = s.replace('Show abstract and BibTeX', 'Show BibTeX')
    award_html = '''
    <div class="pubcite"><span class="label"><img src = "./img/trophy-solid.svg" alt="trophy" width="20px" height="20px"/></span> ''' + award + ' </div>'
    if award == '':
        award_html = ''
    s = s.replace('AWARDPH', award_html)

    bibtex_html = ''
    if bibtex:
        bibtex_html = '''
                                                        <div class="pubbib">
                                                            <div class="pubbib-head">
                                                                <h4>BibTeX</h4>
                                                                <button type="button" class="pubbib-copy" aria-label="Copy BibTeX to clipboard"><i class="fa fa-clipboard"></i> <span>Copy</span></button>
                                                            </div>
                                                            <pre>''' + html.escape(bibtex, quote=False).replace('\n', '&#10;') + '''</pre>
                                                        </div>'''
    s = s.replace('BIBTEXPH', bibtex_html)

    return s


def clean(s):
    ret = s.strip().replace('\n', ' ').replace('\r', '').replace('\t', ' ')
    return ' '.join(ret.split())


def indent_lines(block, indent):
    if not block:
        return ""
    return "\n".join(f"{indent}{line}" if line else indent for line in block.splitlines())


def update_publication_page(items_html):
    content = PUBLICATION_PAGE_PATH.read_text(encoding="utf-8")
    try:
        start = content.index(START_MARKER)
        end = content.index(END_MARKER, start)
    except ValueError as exc:
        raise RuntimeError(
            "Markers for publication items not found in publication.html"
        ) from exc

    line_start = content.rfind("\n", 0, start) + 1
    indent = content[line_start:start]
    before = content[:line_start]
    after = content[end + len(END_MARKER):]

    indented_html = indent_lines(items_html, indent) if items_html.strip() else ""
    block_lines = [f"{indent}{START_MARKER}"]
    if indented_html:
        block_lines.append(indented_html)
    block_lines.append(f"{indent}{END_MARKER}")
    replacement = "\n".join(block_lines)

    PUBLICATION_PAGE_PATH.write_text(before + replacement + after, encoding="utf-8")


def parse():
    xmldoc = minidom.parse(str(XML_PATH))
    itemlist = xmldoc.getElementsByTagName('Result.Item')
    bib = parse_bib(BIB_PATH.read_text(encoding="utf-8")) if BIB_PATH.exists() else {}

    generated_blocks = []
    for s in itemlist:
        title=s.getElementsByTagName('Result.Title')[0].getElementsByTagName('a')[0]
        authors=clean(getNodeText(s.getElementsByTagName('BodySmall')[0].getElementsByTagName('strong')[0]))
        conf_year=clean(getNodeText(s.getElementsByTagName('BodySmall')[1]))
        conf=clean(conf_year.split("|")[0])
        year=clean(conf_year.split("|")[1])
        abstract=getNodeText(s.getElementsByTagName('p')[0])
        link=title.getAttribute("href").strip()
        paper=clean(getNodeText(title))
        award= ''
        if len(s.getElementsByTagName('award')) > 0:
            award = clean(getNodeText(s.getElementsByTagName('award')[0]))
        bibtex = ''
        bibkey_nodes = s.getElementsByTagName('bibkey')
        if bibkey_nodes:
            key = clean(getNodeText(bibkey_nodes[0]))
            if key not in bib:
                raise KeyError(f"bibkey '{key}' (for '{paper}') not found in {BIB_PATH.name}")
            bibtex = clean_bibtex(key, *bib[key])
        # Optional extra links, e.g. <weblink>https://publisher/page</weblink>
        extra_links = [clean(getNodeText(n)) for n in s.getElementsByTagName('weblink')]
        # Optional PDF: <pdf>https://www.semanticscholar.org/reader/ID</pdf> or a direct .pdf URL
        pdf_nodes = s.getElementsByTagName('pdf')
        pdf = clean(getNodeText(pdf_nodes[0])) if pdf_nodes else ''
        html_block = writeHTML(paper, link, authors, year, conf, abstract, award, bibtex, extra_links, pdf)
        print(html_block)
        generated_blocks.append(html_block)

    items_html = "\n".join(generated_blocks)
    PUBLICATION_ITEMS_PATH.write_text(
        (items_html + "\n") if items_html else "",
        encoding="utf-8",
    )
    update_publication_page(items_html)

def main():
    parse()

if __name__ == "__main__":
    main()
