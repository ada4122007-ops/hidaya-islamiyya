# Hand-built vector banner (sunset mosque by a river). No raster or AI imagery.
import random
random.seed(7)
W,H=1280,300;gy=205
o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">']
o.append('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb7d8"/><stop offset=".45" stop-color="#f4c9a4"/><stop offset=".72" stop-color="#f7b47c"/><stop offset="1" stop-color="#f6e2b8"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b88a"/><stop offset="1" stop-color="#7fa3b5"/></linearGradient><radialGradient id="sun" cx=".3" cy=".62" r=".5"><stop offset="0" stop-color="#fff2c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff2c9" stop-opacity="0"/></radialGradient></defs>')
o.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/><rect width="{W}" height="{H}" fill="url(#sun)"/>')
for x,y,w in [(120,60,160),(330,34,200),(520,80,150),(760,44,220),(980,70,180),(1130,30,150)]:
    o.append(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="13" fill="#fff" opacity=".3"/><ellipse cx="{x+30}" cy="{y+10}" rx="{w*.7}" ry="9" fill="#fff" opacity=".25"/>')
def dome(cx,base,r,fill='#f8f3e6'):
    return f'<path d="M{cx-r} {base}a{r} {r*1.05} 0 0 1 {2*r} 0z" fill="{fill}"/><rect x="{cx-1}" y="{base-r*1.05-14}" width="2" height="14" fill="#d1b06a"/>'
def minaret(cx,top,w=10):
    return (f'<rect x="{cx-w/2}" y="{top+30}" width="{w}" height="{gy-top-30}" fill="#f4eedd"/><rect x="{cx-w}" y="{top+60}" width="{2*w}" height="4" fill="#d9c9a0"/><rect x="{cx-w}" y="{top+100}" width="{2*w}" height="4" fill="#d9c9a0"/>'
            f'<path d="M{cx-w/2-1} {top+30}l{w/2+1} -26 {w/2+1} 26z" fill="#e9dfc3"/><rect x="{cx-.8}" y="{top-6}" width="1.6" height="12" fill="#c9a24a"/>')
m=[f'<rect x="90" y="{gy-34}" width="480" height="34" fill="#f1ead8"/>']
for i in range(14): m.append(f'<path d="M{100+i*34} {gy}v-18a9 11 0 0 1 18 0v18z" fill="#cdbb8f" opacity=".7"/>')
m.append(f'<rect x="250" y="{gy-80}" width="160" height="50" fill="#f6f0df"/>')
for a in [(330,gy-80,64),(260,gy-80,26),(400,gy-80,26),(205,gy-34,20),(455,gy-34,20),(150,gy-34,16),(510,gy-34,16)]: m.append(dome(*a))
m.append(f'<path d="M318 {gy}v-34a12 14 0 0 1 24 0v34z" fill="#caa65e" opacity=".85"/>')
m.append(minaret(170,40,9)); m.append(minaret(560,70,8))
M=''.join(m)
o.append(M)
for i in range(8):
    x=880+i*40; h=random.randint(14,36); o.append(f'<rect x="{x}" y="{gy-h}" width="{random.randint(14,26)}" height="{h}" fill="#b9a9a0" opacity=".4"/>')
def palm(x,h,s=1):
    p=f'<path d="M{x} {gy+2}q{5*s} {-h/2} {-2*s} {-h}" stroke="#3a2b1e" stroke-width="{2.4*s}" fill="none"/>'
    for a in (-80,-45,-10,25,60,95):
        p+=f'<path d="M{x-2*s} {gy-h}q{12*s} -10 {26*s} {4*s} q{-13*s} {-2*s} {-26*s} {-4*s}" fill="#24552f" transform="rotate({a} {x-2*s} {gy-h})"/>'
    return p
for x,h,s in [(28,110,1.3),(72,82,1),(612,70,.9),(1236,110,1.3),(1196,80,1)]: o.append(palm(x,h,s))
o.append(f'<rect y="{gy}" width="{W}" height="{H-gy}" fill="url(#wt)"/>')
o.append(f'<g opacity=".25" transform="translate(0 {2*gy}) scale(1 -1)">{M}</g>')
o.append(f'<rect y="{gy}" width="{W}" height="{H-gy}" fill="url(#wt)" opacity=".55"/>')
for i in range(40):
    x=random.randint(0,W);y=random.randint(gy+6,H-6);w=random.randint(30,120)
    o.append(f'<rect x="{x}" y="{y}" width="{w}" height="1.4" rx=".7" fill="#fff" opacity=".35"/>')
o.append('</svg>')
open('public/img/banner.svg','w').write(''.join(o))
