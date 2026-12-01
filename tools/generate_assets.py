"""Generate award and certificate manifest. Standard-library only; optional Poppler for PDF previews."""
import hashlib
import json
import shutil
import subprocess
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
EXT = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg'}
PREVIEWS = ROOT / 'assets' / 'certificate-previews'
PREVIEWS.mkdir(parents=True, exist_ok=True)
KNOWN = {
 'engineering hackathon': ('Third Prize — Engineering Hackathon', 'Denoising algorithm · e-con Systems'),
 'extra mile award srm': ('Extra Mile Award — SRM Technologies', 'Recognition for outstanding performance and consistency'),
 'chess winning': ('Chess competition', 'Recognition photo'),
 'coursera ibm ml with python': ('Machine Learning with Python: Build Real-World ML Models', 'IBM · Coursera · May 2023'),
 'coursera advanced learning algorithms': ('Advanced Learning Algorithms', 'DeepLearning.AI & Stanford Online · Coursera · April 2024'),
 'coursera supervised ml': ('Supervised Machine Learning: Regression and Classification', 'DeepLearning.AI & Stanford Online · Coursera · March 2024'),
 'coursera python crash course': ('Crash Course on Python', 'Google · Coursera · March 2022'),
 'extra mile award econ': ('Extra Mile Award — e-con Systems', 'Recognition for excellence at work'),
 'imaging club member of the year 2025': ('Imaging Club Member of the Year 2025', 'e-con Systems'),
 'iitm aiml course': ('IITM AIML Course', '2025'),
}
def url(path): return quote(path.relative_to(ROOT).as_posix(), safe='/')
def norm(s): return ' '.join(s.replace('_',' ').replace('-',' ').casefold().split())
def item(path):
    key=norm(path.stem)
    title,subtitle=KNOWN.get(key,(path.stem.replace('_',' ').strip(),''))
    record={'title':title,'subtitle':subtitle,'path':url(path),'type':'pdf' if path.suffix.lower()=='.pdf' else 'image'}
    if record['type']=='pdf':
        slug=hashlib.sha256(path.read_bytes()).hexdigest()[:16]
        preview=PREVIEWS/(slug+'.png')
        if not preview.exists() and shutil.which('pdftoppm'):
            try: subprocess.run(['pdftoppm','-f','1','-l','1','-scale-to','1200','-singlefile','-png',str(path),str(preview.with_suffix(''))],check=True,timeout=45,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            except (subprocess.SubprocessError,OSError): pass
        if preview.exists(): record['preview']=url(preview)
    return record

def collect(folders, allow_pdf=False, exclude_profile=False):
    seen=set();result=[]
    for folder in folders:
        directory=ROOT/folder
        if not directory.is_dir(): continue
        for p in sorted(directory.rglob('*'),key=lambda p:p.name.casefold()):
            if not p.is_file() or p.suffix.lower() not in (EXT | ({'.pdf'} if allow_pdf else set())):continue
            if exclude_profile and p.stem.casefold()=='profile':continue
            key=norm(p.stem)
            if key in seen:continue
            seen.add(key);result.append(item(p))
    return result
awards=collect(['awards','photos'],exclude_profile=True)
# All known awards without photos remain visible as text-only credentials.
certifications=collect(['certifications','Certifications'],allow_pdf=True)
for items,missing in [(awards,[('Extra Mile Award — e-con Systems','Recognition for excellence at work'),('Imaging Club Member of the Year 2025','e-con Systems')]),(certifications,[('IITM AIML Course','2025')])]:
    for title,subtitle in missing:
        if not any(norm(x['title'])==norm(title) or norm(title) in norm(x['title']) for x in items):items.append({'title':title,'subtitle':subtitle,'type':'text'})
manifest={'awards':awards,'certifications':certifications}
(ROOT/'assets.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False),encoding='utf-8')
print('Asset manifest updated:',len(awards),'awards/milestones and',len(certifications),'certifications')
