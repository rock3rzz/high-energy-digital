"""How to get MSP clients when referrals slow down. Called from resources.py."""
ART2='resources/how-to-get-msp-clients/'
DATE2='2026-12-25T14:21:14+10:00'
DAY2='25 December 2026'
T2='How to get MSP clients when referrals slow down'
SEO2='How to Get MSP Clients: Free Referral Calculator'
D2='How to get MSP clients when referrals dry up. See your next 3 years in a free calculator, then use 6 MSP lead generation steps and an email to copy.'
SURVEY='https://mspsuccess.com/2025/12/inside-the-client-acquisition-playbook-msps-share-their-secrets'
CH=[('Referrals',43),('Cold outreach',18),('Search and website',16),('Social media',2)]
WAYS=[
 ('Ask for the referral','Happy clients often don’t think of it on their own. Ask straight after something goes well, like an office move or a fast fix, and name the kind of business you’d like to meet.','Send the email below to 5 clients.'),
 ('Pick 1 industry','Clinics know other clinics, and law firms know other law firms. A page written for dental clinics, with their software and their worst Monday on it, will feel more relevant to them than a page written for everybody.','List your clients by industry and choose the one you’d like 10 more of.'),
 ('Get found in your suburb','People search for IT support near them when something has just broken. Fill in your Google Business Profile, ask every happy client for a review and give each area you cover its own page.','Ask 3 clients for a Google review.'),
 ('Be the answer in ChatGPT','Buyers now ask it which IT company to call, and it leans on what’s written about you online. Put who you look after, where you work and how fast you answer in plain words on your site. <a href="../aeo-seo-checklist-2027/index.html">Our checklist has all 51 steps</a>.','Ask ChatGPT for an MSP in your city and see who it names.'),
 ('Make friends with their other suppliers','Accountants, office fitout companies and software consultants often hear about IT trouble before you do. Send them work and they’ll think of you.','Call 3 whose clients look like yours.'),
 ('Write to 20 businesses you’d love','Choose them by hand, mention something going on at their company and ask 1 question. Phone and LinkedIn both work for this. If you’d rather email, read the <a href="https://www.acma.gov.au/avoid-sending-spam" rel="noopener">Australian spam rules</a> on consent first.','Write the list of 20.')]
MAIL=['Hi [name],','Glad the office move went smoothly last week.','We’ve got room for a couple more clients like you, clinics around Brisbane that are sick of waiting on hold for IT help.','If somebody comes to mind, could you introduce us by email? We’ll look after them the way we look after you.','Thanks,\n[your name]']
FAQ2=[
 ('How do MSPs get clients?','Mostly through referrals. In a December 2025 MSP Success reader survey, 43% named referrals, 18% cold outreach, 16% search and their website and 2% social media.'),
 ('How long does it take an MSP to win a client?','70% of the MSPs in the same survey said 3 to 6 months from lead to paying client. Start looking before you need the work.'),
 ('How many new clients does an MSP win in a year?','60% of those surveyed won 5 or fewer in 12 months, and another 26% won 6 to 10.'),
 ('What is MSP lead generation?','It’s everything you do to find businesses that need IT support and start a conversation with them. Referrals, local search, partners, LinkedIn and calls all count.'),
 ('How do I ask a client for a referral by email?','Write to 1 client soon after you’ve helped them, say what kind of business you’re looking for and ask for an introduction by email. There’s a message to copy above.'),
 ('Should an MSP have a referral program?','Start by asking, since it costs nothing. If you add a reward later, keep it simple, tell every client about it and check whether their industry has rules on accepting gifts.'),
 ('What should I do first if referrals have stopped?','Ask your happiest clients for an introduction this week, because they already trust you. Then pick 1 industry and build a page for it while you wait to hear back.')]

def waffle(n):
    c=''.join('<circle cx="%d" cy="%d" r="%s"%s/>' % (5+(i%10)*10, 5+(i//10)*10, 3.9 if i<n else 2.3, ' class="l"' if i<n else '') for i in range(100))
    return f'<svg viewBox="0 0 100 100" role="img" aria-label="{n} of 100 dots lit">{c}</svg>'

def slider(i,label,lo,hi,v):
    return f'<div class="sl"><label for="{i}">{label}</label><output for="{i}">{v}</output><input type="range" id="{i}" min="{lo}" max="{hi}" value="{v}"></div>'

def build2(g,foot,write,bc,pub):
    head,header,crumbs,E,SITE=(g[k] for k in ('head','header','crumbs','E','SITE')); up='../../'
    ld={"@context":"https://schema.org","@graph":[pub,
        {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ2]},
        {"@type":"WebApplication","name":"MSP referral calculator","url":f"{SITE}/{ART2}#calc","applicationCategory":"BusinessApplication","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"AUD"}},
        {"@type":"NewsArticle","headline":T2,"alternativeHeadline":SEO2,"description":D2,"image":[f"{SITE}/og-msp-clients.jpg"],"datePublished":DATE2,"dateModified":DATE2,"author":{"@type":"Person","name":"Rohitkumar","jobTitle":"Director","worksFor":{"@id":f"{SITE}/#studio"}},"publisher":{"@id":f"{SITE}/#studio"},"inLanguage":"en-AU","isAccessibleForFree":True,"mainEntityOfPage":f"{SITE}/{ART2}"},
        bc([('Home',''),('Resources','resources/'),(T2,ART2)])]}
    h=head(f'{SEO2} | HED',D2,ART2,ld,T2).replace('content="website"',f'content="article"><meta property="article:published_time" content="{DATE2}"',1)+header(up)
    h+=f'''<main>
{crumbs([("Home",f"{up}index.html"),("Resources",f"{up}resources/index.html"),(T2,None)])}<article>
<div class="st rf">
<div class="st-steps">
<header class="ms first"><h1>{T2}</h1>
<p class="dek">Referrals bring great clients, and you can’t order more of them. See where yours are taking you, then start on the 6 things that fill the gap.</p>
<p class="art-meta"><b>Rohitkumar</b>, Director at High Energy Digital<br><time datetime="{DATE2}">{DAY2}</time>, 4 minute read</p></header>
<section class="ms" id="calc"><h2>Put your numbers in</h2>
<form class="calc">{slider('c','Clients you have today',5,60,30)}{slider('w','New clients from referrals a year',0,15,3)}{slider('l','Clients you lose a year',0,15,5)}</form>
<p class="say" role="status" aria-live="polite"><b>24 clients in 3 years.</b> You need 2 more a year from somewhere else just to stay at 30.</p><p class="key">White dots are new clients. Small dark ones have left.</p><button type="button" class="shr">Copy a link to these numbers</button></section>
</div>
<div class="st-art"><canvas role="img" aria-label="A web of dots. Each dot is a client, and lines join the clients who came by referral. Dots go dark as clients leave over 3 years."></canvas><p class="yr" aria-hidden="true"><b>30</b><span>clients today</span></p></div>
</div>
<section class="read"><h2>Referrals still win the most clients</h2>
<div class="col"><p>MSP Success magazine asked its readers how they win clients, and referrals came first by a long way.</p></div>
<figure><div class="wf">{''.join(f'<div>{waffle(n)}<b>{n}%</b><span>{w}</span></div>' for w,n in CH)}</div>
<figcaption class="fig-n">Source: <a href="{SURVEY}" rel="noopener">MSP Success reader survey, December 2025</a>. The magazine didn’t say how many people answered, so treat it as a guide.</figcaption></figure>
<div class="col"><p>In the same survey, 70% said a lead takes 3 to 6 months to become a client. If work looks thin today, the cause is probably months old, and what you start this week will show up a few months from now.</p></div></section>
<section class="read"><h2>6 ways to get more MSP clients</h2>
<div class="col"><p>This is the order we’d do them in. Start at the top and add the next one when the last is running.</p></div>
<ol class="ways">{''.join(f'<li><h3>{a}</h3><div><p>{b}</p><p class="wk"><b>This week:</b> {c}</p></div></li>' for a,b,c in WAYS)}</ol></section>
<section class="read" id="email"><h2>The referral email to copy</h2>
<div class="duo top"><div class="col"><p>Send it to 1 person at a time, soon after you’ve done something good for them. Change the 2nd line to whatever that was, and change the clinics to the kind of business you want.</p><p>Asking for an introduction by email makes it easy. They forward 1 message and they’re done.</p></div>
<div class="mock mail"><div class="ml-top"><span>Subject</span><b>Do you know anyone who needs this?</b></div><div class="ml-body">{''.join('<p>'+E(p).replace(chr(10),'<br>')+'</p>' for p in MAIL)}<button type="button" class="cp">Copy the email</button></div></div></div></section>
<section class="read"><h2>Questions MSPs ask</h2><div class="faq">{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q,a in FAQ2)}</div>
<p class="fig-n">The calculator assumes the same number of clients join and leave every year. High Energy Digital sells marketing to MSPs, so we have an interest in this topic. Spotted a mistake? Email <a href="mailto:clientservices@highenergydigital.com">clientservices@highenergydigital.com</a>.</p></section>
</article>
<section class="b-sec" aria-labelledby="rel-h"><h2 id="rel-h">Keep going</h2><div class="related"><a href="{up}resources/why-msp-websites-sound-the-same/index.html"><b>Why MSP websites all sound the same</b><span>What 44 Australian MSP homepages have in common, with a free checker.</span></a><a href="{up}services/msp-marketing/index.html"><b>MSP marketing</b><span>Websites, LinkedIn content and local search for managed service providers.</span></a><a href="{up}resources/aeo-seo-checklist-2027/index.html"><b>The AEO and SEO checklist for 2027</b><span>51 practical steps to rank on Google and get named in AI answers.</span></a><a href="{up}services/seo-aeo-geo/index.html"><b>SEO, AEO and GEO</b><span>Get found on Google and named in AI answers.</span></a></div></section>
</main>
'''+foot(up)
    write(ART2,h)
