# Fenêtres gothiques en vitrail, dessinées pour l'app (libres de droits).
import random, math, base64, sys
PAL=['#1d3f8f','#2b56b0','#16357a','#8e1b1b','#b3262a','#c08a1e','#d9a83a','#2f6b45','#5b2d86','#7a3e9d','#3a7d8c','#c9b27a']
W8=[6,4,4,3,3,3,2,2,3,2,2,1]
LEAD='#231c17'; STONE='#b9ab95'; STONE_D='#6f6354'
def lancet(x,y,w,h):
    r=w; ay=y; sy=y+w*math.sqrt(3)/2
    return f'M{x},{y+h} L{x},{sy:.1f} A{r},{r} 0 0 1 {x+w/2:.1f},{ay:.1f} A{r},{r} 0 0 1 {x+w},{sy:.1f} L{x+w},{y+h} Z'
def mosaic(rng,x0,y0,x1,y1,cell,clip,cols=None):
    nx=int((x1-x0)/cell)+2; ny=int((y1-y0)/cell)+2; P={}
    for i in range(nx+1):
        for j in range(ny+1):
            P[i,j]=(x0+i*cell+rng.uniform(-.3,.3)*cell, y0+j*cell+rng.uniform(-.3,.3)*cell)
    out=[f'<g clip-path="url(#{clip})">']; lead=[]
    for i in range(nx):
        for j in range(ny):
            a,b,c,d=P[i,j],P[i+1,j],P[i+1,j+1],P[i,j+1]
            polys=[[a,b,c],[a,c,d]] if rng.random()<.5 else [[a,b,c,d]]
            for p in polys:
                col=rng.choices(cols or PAL,W8 if not cols else None)[0]
                dd='M'+' L'.join(f'{px:.1f},{py:.1f}' for px,py in p)+'Z'
                out.append(f'<path d="{dd}" fill="{col}"/>'); lead.append(dd)
    out.append(f'<path d="{" ".join(lead)}" fill="none" stroke="{LEAD}" stroke-width="2.2" stroke-linejoin="round"/>')
    out.append('</g>'); return out
def cross(cx,cy,s):
    return [f'<path d="M{cx-s*.12},{cy-s} h{s*.24} v{s*.62} h{s*.38} v{s*.24} h-{s*.38} v{s*1.2} h-{s*.24} v-{s*1.2} h-{s*.38} v-{s*.24} h{s*.38} Z" fill="#e8c766" stroke="{LEAD}" stroke-width="2.5"/>']
def quatrefoil(cx,cy,r,fill):
    o=[]
    for dx,dy in [(0,-1),(1,0),(0,1),(-1,0)]:
        o.append(f'<circle cx="{cx+dx*r*.5:.1f}" cy="{cy+dy*r*.5:.1f}" r="{r*.55:.1f}" fill="{fill}" stroke="{LEAD}" stroke-width="2"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r*.32:.1f}" fill="#d9a83a" stroke="{LEAD}" stroke-width="2"/>')
    return o
def svg(body,defs,W=400,H=960):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{"".join(defs)}</defs>'+'<g transform="translate(0,100)">'+''.join(body)+'</g></svg>'
def frame(path,sw=10):
    return [f'<path d="{path}" fill="none" stroke="{STONE_D}" stroke-width="{sw+4}"/>',f'<path d="{path}" fill="none" stroke="{STONE}" stroke-width="{sw}"/>']

# A : une grande ogive avec une croix au centre
rng=random.Random(1); x,y,w,h=40,30,320,800; p=lancet(x,y,w,h)
A=[*mosaic(rng,x,y,x+w,y+h,34,'cA'),*cross(200,330,130),*frame(p,12)]
open('A.svg','w').write(svg(A,[f'<clipPath id="cA"><path d="{p}"/></clipPath>']))
# B : trois lancettes (triplet), celle du milieu plus haute
rng=random.Random(2); body=[]; defs=[]
for k,(x,y,w,h) in enumerate([(14,170,112,690),(144,40,112,820),(274,170,112,690)]):
    p=lancet(x,y,w,h); defs.append(f'<clipPath id="cB{k}"><path d="{p}"/></clipPath>')
    body+=mosaic(rng,x,y,x+w,y+h,26,f'cB{k}')
    body+=frame(p,8)
body+=cross(200,250,70)
open('B.svg','w').write(svg(body,defs))
# C : grande ogive avec deux lancettes et une rosace (remplage gothique)
rng=random.Random(3); x,y,w,h=24,24,352,830; outer=lancet(x,y,w,h); body=[]; defs=[f'<clipPath id="cC"><path d="{outer}"/></clipPath>']
body+=mosaic(rng,x,y,x+w,y+h,30,'cC',cols=['#1d3f8f','#2b56b0','#16357a','#3a7d8c','#5b2d86'])
l1=lancet(52,300,138,540); l2=lancet(210,300,138,540)
for k,p in enumerate([l1,l2]):
    defs.append(f'<clipPath id="cL{k}"><path d="{p}"/></clipPath>')
    body+=mosaic(rng,40,300,360,860,24,f'cL{k}')
    body+=frame(p,7)
body+=[f'<circle cx="200" cy="190" r="92" fill="#16357a" stroke="{STONE}" stroke-width="8"/>']
for a in range(8):
    t=a*math.pi/4; body.append(f'<circle cx="{200+58*math.cos(t):.1f}" cy="{190+58*math.sin(t):.1f}" r="27" fill="{["#b3262a","#c08a1e","#2f6b45","#7a3e9d"][a%4]}" stroke="{LEAD}" stroke-width="2.5"/>')
body+=quatrefoil(200,190,40,'#2b56b0')
body+=frame(outer,12)
open('C.svg','w').write(svg(body,defs))
for n in 'ABC':
    u='data:image/svg+xml;base64,'+base64.b64encode(open(n+'.svg','rb').read()).decode()
    css=f"""
:root {{ --vit-a: color-mix(in srgb, var(--paper) 52%, transparent); --vit-b: color-mix(in srgb, var(--paper) 90%, transparent); }}
:root[data-theme="dark"] {{ --vit-a: color-mix(in srgb, var(--paper) 58%, transparent); --vit-b: color-mix(in srgb, var(--paper) 92%, transparent); }}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --vit-a: color-mix(in srgb, var(--paper) 58%, transparent); --vit-b: color-mix(in srgb, var(--paper) 92%, transparent); }} }}
body:not(.classic)::after {{
  background:
    linear-gradient(var(--vit-a), var(--vit-b) 85%),
    radial-gradient(60vmax 50vmax at 8% 6%, color-mix(in srgb, var(--acc) 28%, transparent), transparent 75%),
    url("{u}") center top / min(100vw, 520px) auto no-repeat,
    var(--paper);
}}
"""
    open(f'og{n}.css','w').write(css)
print('ok')
