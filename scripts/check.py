#!/usr/bin/env python3
"""Zero-dependency static checks. Run locally: python3 scripts/check.py"""
from pathlib import Path
from html.parser import HTMLParser
import re
ROOT=Path(__file__).resolve().parents[1]
PAGES=['index.html','about.html','contact.html','interest.html','privacy.html']
class Inspector(HTMLParser):
    def __init__(self):
        super().__init__();self.links=[];self.ids=set();self.bad=[];self.forms=0;self.in_form=False;self.inputs=[];self.images=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids:self.bad.append('duplicate id '+a['id'])
            self.ids.add(a['id'])
        if tag=='a':self.links.append(a.get('href',''))
        if tag=='form':self.forms+=1;self.in_form=True
        if self.in_form and tag in ('input','select','textarea','button'):self.inputs.append((tag,a))
        if tag=='img':self.images.append(a)
    def handle_endtag(self,tag):
        if tag=='form':self.in_form=False
errors=[]
for name in PAGES:
    p=ROOT/name
    if not p.exists():errors.append(f'{name}: missing');continue
    html=p.read_text(encoding='utf8');d=Inspector();d.feed(html)
    errors.extend(f'{name}: {x}' for x in d.bad)
    if '<meta name="viewport"' not in html:errors.append(f'{name}: viewport missing')
    if 'lang="en"' not in html:errors.append(f'{name}: language missing')
    if not re.search(r'<h1[ >]',html):errors.append(f'{name}: heading missing')
    for link in d.links:
        if link.startswith('/') and not link.startswith('//'):
            dest=ROOT/link.lstrip('/')
            if link=='/':dest=ROOT/'index.html'
            if not dest.exists():errors.append(f'{name}: broken internal link {link}')
    for img in d.images:
        if not img.get('alt'):errors.append(f'{name}: image missing alt')
        src=img.get('src','')
        if not src.startswith('/assets/') or not (ROOT/src.lstrip('/')).is_file():errors.append(f'{name}: missing local image {src}')
        if not img.get('width') or not img.get('height'):errors.append(f'{name}: image missing dimensions')
    if 'photo-placeholder' in html:errors.append(f'{name}: temporary photo treatment remains')
    if not (('data-menu-toggle' in html) and ('data-mobile-menu' in html)):errors.append(f'{name}: missing responsive navigation')
    if len(d.images)!=({'index.html':2,'about.html':1}.get(name,0)):errors.append(f'{name}: unexpected photograph count')
    if name in ('interest.html','contact.html'):
        if d.forms!=1:errors.append(f'{name}: expected one form')
        for tag,a in d.inputs:
            if tag in ('input','select','textarea','button') and 'disabled' not in a:
                errors.append(f'{name}: prelaunch form control must remain disabled ({tag})')
        if 'type="submit" disabled' not in html or 'method="post"' not in html or 'data-homeo-form' not in html:errors.append(f'{name}: missing fail-closed submission markup')
for path in ['assets/site.css','assets/site.js','assets/favicon.svg']:
    if not (ROOT/path).exists():errors.append(f'{path}: missing')
if (ROOT/'.github/workflows').exists():errors.append('GitHub Actions workflow directory must remain absent unless explicitly approved')
if errors:
    print('FAIL:');print('\n'.join(' - '+x for x in errors));raise SystemExit(1)
print('PASS: five HTML pages, internal links, prelaunch form safety, accessibility basics and zero workflow files.')

