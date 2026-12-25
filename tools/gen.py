import json, os, sys, html
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,HERE)
from content import SERVICES, SITE
from checklist import GROUPS
FOOT=open(os.path.join(HERE,'foot.html')).read()
ROOT=os.path.dirname(HERE)
E=html.escape
CK_SLUG='aeo-seo-checklist-2027'
ALLNAV=[(f"services/{s['slug']}/", s['nav']) for s in SERVICES]+[(f"resources/{CK_SLUG}/","The AEO and SEO checklist for 2027")]

OG={'services/cybersecurity-marketing/': ('og-cybersecurity', 'Marketing for cybersecurity companies'), 'services/msp-marketing/': ('og-msp', 'Marketing for Australian MSPs'), 'services/web-design-gold-coast/': ('og-web-design', 'Websites built to rank and sell'), 'services/seo-aeo-geo/': ('og-seo', 'Get found on Google and in AI answers'), 'resources/': ('og-resources', 'Research and free tools for MSPs'), 'resources/how-to-get-msp-clients/': ('og-msp-clients', 'How to get MSP clients when referrals slow down'), 'resources/why-msp-websites-sound-the-same/': ('og-msp-websites', 'Why MSP websites all sound the same. 42 of 44 say solutions and 1 shows a price'), 'resources/aeo-seo-checklist-2027/': ('og-checklist', 'AEO and SEO checklist for 2027')}

def head(title,desc,path,ld,ogtitle=None):
    url=f"{SITE}/{path}"
    ogimg,ogalt=OG[path]
    return f'''<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="High Energy Digital"><meta property="og:locale" content="en_AU">
<meta property="og:url" content="{url}"><meta property="og:title" content="{E(ogtitle or title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{SITE}/{ogimg}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="High Energy Digital. {ogalt}."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/{ogimg}.jpg">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/site.webmanifest"><link rel="alternate" type="application/rss+xml" title="High Energy Digital" href="/feed.xml">
<meta name="theme-color" content="#0a0308">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body class="page">
'''

def header(up):
    return f'''<header class="hud">
  <a class="brand" href="{up}index.html" aria-label="High Energy Digital home"><img class="mk mk-d" src="/brand/hed-mark.png" alt="" width="28" height="28"><span>High Energy Digital</span></a>
  <nav class="hud-r" aria-label="Primary">
    <a class="nl" href="{up}services/msp-marketing/index.html">MSPs</a>
    <a class="nl" href="{up}services/cybersecurity-marketing/index.html">Cybersecurity</a>
    <a class="nl" href="{up}services/web-design-gold-coast/index.html">Web design</a>
    <a class="nl" href="{up}services/seo-aeo-geo/index.html">SEO, AEO and GEO</a>
    <a class="nl" href="{up}resources/index.html">Resources</a>
    <a class="cta" href="{up}index.html#contact">Start a project</a>
  </nav>
</header>
'''

def footer(up):
    return FOOT.replace('UP', up)+f'''
<script type="module" src="{up}src/page.js"></script>
</body>
</html>
'''

def crumbs(items):
    lis=''.join((f'<li><a href="{h}">{E(n)}</a></li>' if h else f'<li aria-current="page">{E(n)}</li>') for n,h in items)
    return f'<nav class="crumbs" aria-label="Breadcrumb"><ol>{lis}</ol></nav>\n'

def cta(up):
    return f'''<section class="p-cta" aria-labelledby="cta-h">
  <canvas class="art" data-art="ring" data-pal="mag" aria-hidden="true"></canvas>
  <h2 id="cta-h">Start a conversation.</h2>
  <p>Tell us where the business is and where you want it to be. Every enquiry is answered personally, the same day.</p>
  <a class="cta" href="{up}index.html#contact">Start a project</a>
</section>
'''

def org():
    return {"@type":"ProfessionalService","@id":f"{SITE}/#studio","name":"High Energy Digital","url":f"{SITE}/"}

STUDY='<p class="study">We compared 44 of Australia’s top MSP homepages. 42 say “solutions” and 1 shows a price. <a href="{up}resources/why-msp-websites-sound-the-same/index.html">See why MSP websites all sound the same</a></p>'
REFS='<p class="study">Relying on word of mouth? <a href="{up}resources/how-to-get-msp-clients/index.html">See where your referrals will leave you in 3 years</a></p>'

def service_page(s):
    up='../../'; path=f"services/{s['slug']}/"
    ld={"@context":"https://schema.org","@graph":[org(),
        {"@type":"Service","name":s['h1'],"serviceType":s['nav'],"description":s['desc'],"provider":{"@id":f"{SITE}/#studio"},"areaServed":{"@type":"Country","name":"Australia"},"url":f"{SITE}/{path}"},
        {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":f"{SITE}/"},{"@type":"ListItem","position":2,"name":"Services","item":f"{SITE}/#services"},{"@type":"ListItem","position":3,"name":s['nav'],"item":f"{SITE}/{path}"}]},
        {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in s['faq']]}]}
    h=head(s['title'],s['desc'],path,ld)+header(up)+'<main>\n'+crumbs([("Home",f"{up}index.html"),("Services",f"{up}index.html#services"),(s['nav'],None)])
    h+=f'''<section class="p-hero">
  <div><h1>{E(s['h1'])}</h1><p class="lede">{E(s['lede'])}</p>
  <div class="acts"><a class="cta" href="{up}index.html#contact">Start a project</a><a class="sec" href="{up}index.html#clients">See selected clients</a></div></div>
  <canvas class="art" data-art="{s['art']}" data-pal="mag" data-grid="52" aria-hidden="true"></canvas>
</section>
<section class="b-sec" aria-labelledby="pains-h"><h2 id="pains-h">{E(s['pains_h'])}</h2><ul class="pains">{''.join(f'<li>{E(p)}</li>' for p in s['pains'])}</ul>{STUDY.format(up=up) if s['slug'] in ('msp-marketing','web-design-gold-coast') else ''}{REFS.format(up=up) if s['slug'] in ('msp-marketing','cybersecurity-marketing','seo-aeo-geo') else ''}</section>
<section class="b-sec" aria-labelledby="do-h"><h2 id="do-h">{E(s['do_h'])}</h2><div class="deliver">{''.join(f'<div data-hover><canvas class="art" data-art="{a}" data-pal="mag" data-grid="40" aria-hidden="true"></canvas><h3>{E(t)}</h3><p>{E(d)}</p></div>' for a,t,d in s['do'])}</div></section>
'''
    if s['work']:
        h+=f'''<section class="b-sec" aria-labelledby="work-h"><h2 id="work-h">From the studio</h2><div class="workrow">{''.join(f'<figure><img src="/work/{w}.webp" alt="{E(c)}" width="520" height="650" loading="lazy" decoding="async"><figcaption>{E(c)}</figcaption></figure>' for w,c in s['work'])}</div></section>
'''
    if s.get('proof'):
        extra = f'<p><a class="sec" style="color:#ffd6f3" href="{up}resources/{CK_SLUG}/index.html">Read the AEO and SEO checklist for 2027</a></p>' if s['slug']=='seo-aeo-geo' else ''
        h+=f'''<section class="b-sec" aria-labelledby="proof-h"><h2 id="proof-h">{'Proof, in plain sight' if s['slug']=='web-design-gold-coast' else 'Our playbook is public'}</h2><div class="prose"><p>{E(s['proof'])}</p>{extra}</div></section>
'''
    h+=f'''<section class="b-sec" aria-labelledby="faq-h"><h2 id="faq-h">Questions</h2><div class="faq">{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q,a in s['faq'])}</div></section>
<section class="b-sec" aria-labelledby="rel-h"><h2 id="rel-h">Related</h2><div class="related">{''.join(f'<a href="{up}{p}index.html"><b>{E(n)}</b><span>{E(next((x["desc"] for x in SERVICES if p.endswith(x["slug"]+"/")), "51 practical steps to rank on Google and get named in AI answers."))}</span></a>' for p,n in ALLNAV if not p.endswith(s['slug']+'/'))}</div></section>
'''
    h+='</main>\n'+footer(up)
    os.makedirs(f"{ROOT}/{path}",exist_ok=True); open(f"{ROOT}/{path}index.html","w").write(h)
    return path

def checklist_page():
    up='../../'; path=f"resources/{CK_SLUG}/"
    title="The AEO and SEO Checklist for 2027 | High Energy Digital"
    desc="51 practical steps to rank on Google and get named in ChatGPT, Gemini, Perplexity and Google AI Mode. Track your progress as you go."
    n=0; items=[]
    for g,(gt,gp,its) in enumerate(GROUPS):
        lis=''
        for t,sm in its:
            n+=1
            lis+=f'<li><label><input type="checkbox" id="ck{n}"><span>{E(t)}{f"<small>{E(sm)}</small>" if sm else ""}</span></label></li>'
        items.append(f'<section class="ck-group" aria-labelledby="g{g}"><h2 id="g{g}">{E(gt)}</h2><p>{E(gp)}</p><ol class="ck">{lis}</ol></section>')
    steps=[{"@type":"HowToStep","position":i+1,"name":t} for i,t in enumerate([t for _,_,its in GROUPS for t,_ in its])]
    ld={"@context":"https://schema.org","@graph":[org(),
        {"@type":"Article","headline":"The AEO and SEO checklist for 2027","description":desc,"author":{"@id":f"{SITE}/#studio"},"publisher":{"@id":f"{SITE}/#studio"},"datePublished":"2026-12-10","dateModified":"2026-12-10","inLanguage":"en-AU","mainEntityOfPage":f"{SITE}/{path}"},
        {"@type":"HowTo","name":"The AEO and SEO checklist for 2027","step":steps},
        {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":f"{SITE}/"},{"@type":"ListItem","position":2,"name":"Resources","item":f"{SITE}/resources/"},{"@type":"ListItem","position":3,"name":"The AEO and SEO checklist for 2027","item":f"{SITE}/{path}"}]}]}
    h=head(title,desc,path,ld)+header(up)+'<main>\n'+crumbs([("Home",f"{up}index.html"),("Resources",f"{up}resources/index.html"),("The AEO and SEO checklist for 2027",None)])
    h+=f'''<section class="p-hero">
  <div><h1>The AEO and SEO checklist for 2027.</h1><p class="lede">SEO is a consistent game of reacting to data. Set it up right on day one, put the brand in front of people where they already are, and let Search Console tell you what to build next. These are the 51 steps we run, in order. Tick them off as you go, and your progress stays saved in this browser.</p>
  <div class="acts"><a class="cta" href="{up}index.html#contact">Have us run it for you</a><a class="sec" href="{up}services/seo-aeo-geo/index.html">How we work on search</a></div></div>
  <canvas class="art" data-art="search" data-pal="blue" data-grid="52" aria-hidden="true"></canvas>
</section>
<div class="b-sec" style="padding-top:40px"><div class="ck-bar" role="status" aria-live="polite"><div class="track"><div class="fill"></div></div><b>0 of {n}</b><button type="button">Reset</button></div>
{''.join(items)}
<p class="pains-close" style="margin-top:56px">Updated 10 December 2026, after Google opened AI Overviews and AI Mode performance data in the Search Console API.</p></div>
'''
    h+='</main>\n'+footer(up)
    os.makedirs(f"{ROOT}/{path}",exist_ok=True); open(f"{ROOT}/{path}index.html","w").write(h)
    return path, n

paths=[service_page(s) for s in SERVICES]
cp,n=checklist_page()
print(paths,cp,n)

from resources import build
print(build(globals()))
