"""Static Pages build. Only reviewed public repository names are eligible."""
import concurrent.futures
import json
import os
import re
import shutil
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / '_site'
PROJECTS = [
    'local-account-manager', 'scanworkshop', 'telepulse-oss', 'zhixu-ai-museum',
    'chronobridge', 'colab-gpu-guardian', 'clipnest', 'ai-privacy-switches',
    'soma-anatomy-health', 'dual-quotient-manual'
]

def get(path):
    headers = {'User-Agent':'CrazySop-portfolio-build'}
    if os.environ.get('GITHUB_TOKEN'):
        headers['Authorization'] = 'Bearer '+os.environ['GITHUB_TOKEN']
    req = urllib.request.Request('https://api.github.com/repos/CrazySop/'+path, headers=headers)
    for delay in (2,5,0):
        try:
            with urllib.request.urlopen(req,timeout=30) as response:
                return json.load(response)
        except OSError:
            if not delay:
                raise
            time.sleep(delay)

def metadata(slug):
    repo = get(slug)
    if repo['visibility'] != 'public' or repo['full_name'] != 'CrazySop/'+slug:
        raise ValueError('Expected a public CrazySop project')
    commit = get(slug+'/commits?per_page=1')[0]
    item = {'slug':slug, 'date':commit['commit']['committer']['date'], 'sha':commit['sha']}
    releases = [r for r in get(slug+'/releases?per_page=100') if not r['draft'] and r['published_at']]
    if releases:
        latest = max(releases,key=lambda r:r['published_at'])
        prefix = 'https://github.com/CrazySop/'+slug+'/releases/'
        if not re.fullmatch(r'[\w.+-]+',latest['tag_name']) or not latest['html_url'].startswith(prefix+'tag/'):
            raise ValueError('Review release tag')
        assets = [{'name':a['name'], 'url':a['browser_download_url']} for a in latest['assets']
                  if a['state']=='uploaded' and a['browser_download_url'].startswith(prefix+'download/')]
        item['release'] = {'tag':latest['tag_name'],'url':latest['html_url'],'assets':assets,'preview':latest['prerelease']}
    print(slug,item['sha'][:9],item.get('release',{}).get('tag',''),flush=True)
    return item

def write_page(i,folder):
    folder.mkdir(exist_ok=True,parents=True)
    base = './' if i<0 else '../../'
    slug = '' if i<0 else PROJECTS[i]
    (folder/'index.html').write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'">
<title>CrazySo · {slug or "Projects"}</title>
<link rel="icon" href="{base}art/mark.svg">
<link rel="stylesheet" href="{base}style.css">
<script defer src="{base}catalog.js"></script>
<script defer src="{base}copy.js"></script>
<script defer src="{base}app.js"></script>
</head><body data-root="{base}" data-project="{i}">
<noscript><a href="https://github.com/CrazySop/{slug}">CrazySo · GitHub</a></noscript></body></html>''',encoding='utf8')

if __name__ == '__main__':
    if '--offline' not in sys.argv:
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            catalog=list(pool.map(metadata,PROJECTS))
        OUTPUT.mkdir(exist_ok=True)
        (OUTPUT/'catalog.js').write_text('const catalog = '+json.dumps(catalog,indent=2)+';\n',encoding='utf8')
    elif not (OUTPUT/'catalog.js').is_file():
        raise ValueError('First build requires fresh public metadata')
    for name in ['app.js','copy.js','style.css']:
        shutil.copyfile(ROOT/name,OUTPUT/name)
    shutil.copytree(ROOT/'art',OUTPUT/'art',dirs_exist_ok=True)
    write_page(-1,OUTPUT)
    for i,slug in enumerate(PROJECTS):
        write_page(i,OUTPUT/'projects'/slug)
