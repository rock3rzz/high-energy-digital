"""Resources hub, the MSP homepage article and the news feed. Called from gen.py."""
import json, os
from article2 import ART2, T2, DATE2, DAY2, D2, build2

ART='resources/why-msp-websites-sound-the-same/'
DATE='2026-12-25T02:31:04+10:00'
MOD='2026-12-25T08:50:46+10:00'
TITLE='Why MSP websites all sound the same'
DESC='MSP website examples from 44 of Australia’s top providers, compared word by word. 42 say “solutions”, 1 shows a price. Check your own homepage free.'
SEOT='MSP Website Examples: 44 Homepages Compared'
LIST='https://www.cloudtango.net/topMSPs/AU/'
STEPS=[ # number, data set in src/msp44.json, heading, text
 (42,0,'homepages say “solutions”','It’s there 278 times in all. Each dot is 1 homepage, and a bigger dot used the word more.'),
 (9,4,'say how fast they are','Now look for something a buyer can use. 9 homepages put a number on how quickly they answer or fix things.'),
 (1,5,'shows a price','Austin Technology in Perth says its plans start from $45 per person per month, excluding GST. <a href="https://austintechnology.com.au/" rel="noopener">It’s right there on the homepage</a>.'),
 (0,6,'main headlines name an industry','A law firm, a dental clinic and a builder would all read the same first line. Plenty of these companies do serve particular industries, and they mention it further down the page.')]
WORDS=[('solutions',42),('trusted',32),('innovative',24),('proactive',23),('optimise',20),('tailored',19),('seamless',18),('empower',13),('streamline',9),('peace of mind',7)]
SWAPS=[
 ('The headline','Your trusted IT partner for innovative solutions','IT support for medical clinics across Brisbane, answered by a person in under 2 minutes','It says who it’s for, where they work and what happens when they call. A clinic manager knows in 1 line that she’s in the right place.'),
 ('The proof','We are committed to delivering exceptional service','Last month we closed 412 tickets, and 9 out of 10 were fixed the same day','Your ticketing system already has these numbers. Update them every month and nobody else can copy the sentence.'),
 ('The price','Contact us today for a tailored quote','Most clinics with 20 staff pay between $2,200 and $2,900 a month','A range is enough. It saves you the calls that were never going to fit and it gives everybody else a reason to ring.'),
 ('The switch','Seamless onboarding and peace of mind','Week 1, we get your passwords and documents from your old provider. By week 4, your team has 1 number to call','Changing IT companies is the part people dread, so walk them through it before they ask.')]

FAQ=[
 ('What makes a good MSP website?','It tells a buyer who you look after, where you work, how fast you answer and roughly what it costs, all before they scroll. In our count of 44 Australian MSP homepages, 9 gave a response time and 1 gave a price.'),
 ('Should an MSP show prices on its website?','A range is enough for most companies. 43 of the 44 homepages we checked had no price, so even a rough figure makes yours easier to choose. If every job is quoted, say what a typical client your size pays.'),
 ('What should an MSP put in its homepage headline?','Name the customer, the place and what they get, such as IT support for medical clinics in Brisbane. None of the 44 main headlines we checked named an industry.'),
 ('Can I use these numbers?','Yes. Quote or republish them with a link to this page. The counts are in the CSV file above.')]

def row(n):
    return '<svg viewBox="0 0 440 10" aria-hidden="true">'+''.join('<circle cx="%d" cy="5" r="%s"%s/>' % (5+i*10, 3.7 if i<n else 2.4, ' class="l"' if i<n else '') for i in range(44))+'</svg>'

def build(g):
    head,header,footer,crumbs,cta,org,E,SITE,ROOT=(g[k] for k in ('head','header','footer','crumbs','cta','org','E','SITE','ROOT'))
    def write(path,h):
        os.makedirs(f'{ROOT}/{path}',exist_ok=True); open(f'{ROOT}/{path}index.html','w').write(h)
    def foot(up): return footer(up).replace(f'<script type="module" src="{up}src/page.js"></script>',f'<script type="module" src="{up}src/page.js"></script>\n<script type="module" src="{up}src/article.js"></script>')
    def bc(items): return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":f'{SITE}/{p}'} for i,(n,p) in enumerate(items)]}

    up='../../'
    pub={**org(),"@type":"Organization","logo":{"@type":"ImageObject","url":f"{SITE}/icon-512.png","width":512,"height":512}}
    ld={"@context":"https://schema.org","@graph":[pub,
        {"@type":"Dataset","name":"Words and claims on 44 Australian MSP homepages, December 2026","description":"How many of 44 homepages from Cloudtango's MSP Select Australia 2026 list use 10 common marketing words, show a price, give a response time, claim to be the leader or name an industry in the main headline. Counted on 24 December 2026.","url":f"{SITE}/{ART}","creator":{"@id":f"{SITE}/#studio"},"temporalCoverage":"2026-12-24","spatialCoverage":"Australia","isAccessibleForFree":True,"license":"https://creativecommons.org/licenses/by/4.0/","distribution":{"@type":"DataDownload","encodingFormat":"text/csv","contentUrl":f"{SITE}/data/msp-homepages-2026.csv"}},
        {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]},
        {"@type":"NewsArticle","headline":TITLE,"alternativeHeadline":SEOT,"description":DESC,"image":[f"{SITE}/og-msp-websites.jpg"],"datePublished":DATE,"dateModified":MOD,"author":{"@type":"Person","name":"Rohitkumar","jobTitle":"Director","worksFor":{"@id":f"{SITE}/#studio"}},"publisher":{"@id":f"{SITE}/#studio"},"inLanguage":"en-AU","isAccessibleForFree":True,"mainEntityOfPage":f"{SITE}/{ART}"},
        bc([('Home',''),('Resources','resources/'),(TITLE,ART)])]}
    h=head(f'{SEOT} | HED',DESC,ART,ld,TITLE).replace('content="website"',f'content="article"><meta property="article:published_time" content="{DATE}"',1)+header(up)
    h+=f'''<main>
{crumbs([("Home",f"{up}index.html"),("Resources",f"{up}resources/index.html"),(TITLE,None)])}<article>
<div class="st">
<div class="st-steps">
<header class="ms first"><h1>{TITLE}</h1>
<p class="dek">We counted the words on 44 of Australia’s top MSP homepages. The same one turned up on 42 of them. A price turned up on 1.</p>
<p class="art-meta"><b>Rohitkumar</b>, Director at High Energy Digital<br><time datetime="{DATE}">25 December 2026</time>, 3 minute read</p></header>
{''.join(f'<section class="ms" data-s="{k}"><div class="mn">{n}</div><h2>{t}</h2><p class="tx">{x}</p></section>' for n,k,t,x in STEPS)}
</div>
<div class="st-art"><canvas role="img" aria-label="44 dots, 1 for each homepage. They light up for the homepages that match each finding in the text."></canvas></div>
</div>
<section class="read"><h2>The 10 words everybody uses</h2>
<div class="col"><p>We picked 10 words and phrases that come up again and again in IT marketing, then counted how many of the 44 homepages used each. The middle homepage in the group uses 5 of them.</p><p>It’s a similar story overseas. A bigger UK study by Asgard Marketing, also out this month, <a href="https://itbrief.co.uk/story/uk-msp-websites-sound-the-same-asgard-report-finds" rel="noopener">read 1,045 MSP homepages</a> and found most of them making the same few promises.</p></div>
<figure><div class="rows">{''.join(f'<div class="rw"><b>{w}</b>{row(n)}<i>{n}</i></div>' for w,n in WORDS)}</div>
<figcaption class="fig-n">Homepages out of 44 that use each word at least once, in any form. Company names that contain “Solutions” were left out of the count. <a href="/data/msp-homepages-2026.csv" download>Download the numbers (CSV)</a></figcaption></figure></section>
<section class="read" id="check"><h2>Check your own homepage</h2>
<div class="col"><p>Paste the text from your homepage to see how many of the 10 words you use. It runs in your browser, so nothing you paste is sent to us.</p></div>
<div class="ckr"><div><form><label for="hp">Your homepage text</label><textarea id="hp" placeholder="Open your homepage, select everything, copy it and paste it here"></textarea><div class="run"><button class="cta" type="submit">Count my words</button><p class="free">Free, with no sign up</p></div></form></div>
<div class="ck-out" role="status" aria-live="polite"><div class="ck-score">5<small>of 10</small></div><p class="ck-say">That’s the middle homepage in our group. Paste yours to see where you land.</p></div></div></section>
<section class="read"><h2>Cover the logo and read it again</h2>
<div class="duo"><div class="col"><p>Open your homepage and put your thumb over the logo. Now picture your closest competitor’s logo there. If the page still makes sense, a buyer with both tabs open has nothing left to choose on.</p>
<p>It’s easy to see how this happens. You look at 3 competitors before you write your own page, the designer needs a headline by Thursday and the safe words win. They’re usually true as well. You probably are proactive, and so are the 23 companies that already said it. And 12 of the 44 call themselves leading, number 1 or the most awarded.</p>
<p>The fix is to write down things only you can say.</p></div>
<div class="mock" aria-hidden="true"><div class="mk-top"><span class="mk-logo"><b class="on">Company A</b><b>Company B</b><b>Company C</b><b>Your company</b></span><span class="mk-nav"><i></i><i></i><i></i></span></div><div class="mk-body"><p>Your trusted partner for innovative IT solutions</p><small>Proactive support, tailored to your business, for complete peace of mind.</small><em>Get in touch</em></div></div></div></section>
<section class="read"><h2>What to write instead</h2>
<div class="col"><p>These are made up examples for a small MSP that looks after medical clinics. Swap in your own customers and your own numbers.</p></div>
<div class="swap">{''.join(f'<div class="sw"><div><h3>{a}, as usually written</h3><p class="sq">{b}</p></div><div><h3>What you could say</h3><p class="sq">{c}</p><p class="sy">{d}</p></div></div>' for a,b,c,d in SWAPS)}</div></section>
<section class="read"><h2>How we counted</h2>
<div class="meth"><p>We started with <a href="{LIST}" rel="noopener">Cloudtango’s MSP Select Australia 2026</a>, a list of 50 managed service providers published in March 2026. A script opened each homepage on 24 December 2026 and saved the text a visitor sees, including menus and footers.</p>
<p>6 of the 50 are missing. 4 of those sites blocked automated visits and 2 wouldn’t load for us. Every count here is out of the 44 that opened.</p>
<p>Word counts cover the whole page, so a word inside a customer quote counts too. For price, speed, leadership claims and headlines, we checked each match in its context. Text inside images and on other pages wasn’t counted.</p>
<p>High Energy Digital builds websites for MSPs, so we have an interest in this. We don’t list prices on our own site either. Spotted a mistake? Email <a href="mailto:clientservices@highenergydigital.com">clientservices@highenergydigital.com</a> and we’ll correct it here.</p></div></section>
<section class="read"><h2>Questions MSPs ask</h2><div class="faq">{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q,a in FAQ)}</div></section>
</article>
<section class="b-sec" aria-labelledby="rel-h"><h2 id="rel-h">Keep going</h2><div class="related"><a href="{up}resources/how-to-get-msp-clients/index.html"><b>How to get MSP clients when referrals slow down</b><span>A free calculator for your next 3 years and 6 ways to fill the gap.</span></a><a href="{up}services/msp-marketing/index.html"><b>MSP marketing</b><span>Websites, LinkedIn content and local search for managed service providers.</span></a><a href="{up}services/cybersecurity-marketing/index.html"><b>Cybersecurity marketing</b><span>Content, video, websites and search for security companies.</span></a><a href="{up}resources/aeo-seo-checklist-2027/index.html"><b>The AEO and SEO checklist for 2027</b><span>51 practical steps to rank on Google and get named in AI answers.</span></a></div></section>
</main>
'''+foot(up)
    write(ART,h)

    build2(g,foot,write,bc,pub)

    up='../'; path='resources/'
    d='Research, checklists and free tools for MSPs and cybersecurity firms, from High Energy Digital in Brisbane.'
    ld={"@context":"https://schema.org","@graph":[pub,{"@type":"CollectionPage","name":"Resources","description":d,"url":f"{SITE}/{path}","hasPart":[{"@type":"NewsArticle","headline":T2,"url":f"{SITE}/{ART2}"},{"@type":"NewsArticle","headline":TITLE,"url":f"{SITE}/{ART}"},{"@type":"Article","headline":"The AEO and SEO checklist for 2027","url":f"{SITE}/resources/aeo-seo-checklist-2027/"}]},bc([('Home',''),('Resources',path)])]}
    h=head('Resources for MSPs and Security Firms | High Energy Digital',d,path,ld)+header(up)
    h+=f'''<main>
{crumbs([("Home",f"{up}index.html"),("Resources",None)])}<div class="hub"><h1>Research and free tools for MSPs</h1>
<a class="lead" href="how-to-get-msp-clients/index.html"><div class="lead-art"><canvas aria-hidden="true"></canvas></div><div class="lead-tx"><h2>{T2}</h2><p>See where referrals are taking you over the next 3 years, then start on the 6 things that fill the gap.</p><span>{DAY2}, 4 minute read</span></div></a>
<div class="tools"><a href="why-msp-websites-sound-the-same/index.html"><div><h2>{TITLE}</h2><p>We counted the words on 44 of Australia’s top MSP homepages.</p></div><canvas class="f44" aria-hidden="true"></canvas></a>
<a href="why-msp-websites-sound-the-same/index.html#check"><div><h2>Check your homepage for the 10 words</h2><p>Paste your text and see how it compares with the 44.</p></div><canvas class="art" data-art="web" data-pal="mag" data-grid="40" aria-hidden="true"></canvas></a>
<a href="how-to-get-msp-clients/index.html#email"><div><h2>The referral email to copy</h2><p>Ask a happy client for an introduction without it feeling awkward.</p></div><canvas class="art" data-art="email" data-pal="mag" data-grid="40" aria-hidden="true"></canvas></a>
<a href="aeo-seo-checklist-2027/index.html"><div><h2>The AEO and SEO checklist for 2027</h2><p>51 steps to rank on Google and get named in AI answers.</p></div><canvas class="art" data-art="search" data-pal="mag" data-grid="40" aria-hidden="true"></canvas></a></div></div>
{cta(up)}</main>
'''+foot(up)
    write(path,h)

    os.makedirs(f'{ROOT}/public/data',exist_ok=True)
    open(f'{ROOT}/public/data/msp-homepages-2026.csv','w').write('measure,homepages,out_of\n'+''.join(f'uses the word {w},{n},44\n' for w,n in WORDS)+'calls itself leading or number 1 or most awarded,12,44\ngives a number for response or fix time,9,44\nshows a price,1,44\nnames an industry in the main headline,0,44\n')
    open(f'{ROOT}/public/feed.xml','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>High Energy Digital</title><link>{SITE}/resources/</link><atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/><description>{d}</description><language>en-AU</language>
<item><title>{T2}</title><link>{SITE}/{ART2}</link><guid>{SITE}/{ART2}</guid><pubDate>Fri, 25 Dec 2026 14:21:14 +1000</pubDate><description>{D2}</description></item>
<item><title>{TITLE}</title><link>{SITE}/{ART}</link><guid>{SITE}/{ART}</guid><pubDate>Fri, 25 Dec 2026 02:31:04 +1000</pubDate><description>{DESC}</description></item>
</channel></rss>
''')
    open(f'{ROOT}/public/news-sitemap.xml','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  <url><loc>{SITE}/{ART}</loc><news:news><news:publication><news:name>High Energy Digital</news:name><news:language>en</news:language></news:publication><news:publication_date>{DATE}</news:publication_date><news:title>{TITLE}</news:title></news:news></url>
  <url><loc>{SITE}/{ART2}</loc><news:news><news:publication><news:name>High Energy Digital</news:name><news:language>en</news:language></news:publication><news:publication_date>{DATE2}</news:publication_date><news:title>{T2}</news:title></news:news></url>
</urlset>
''')
    return ART
