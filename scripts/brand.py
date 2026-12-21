import math, io
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

O,T,B="#F08A4B","#1F9E89","#3A6FE0"
def ring_path(cx=34, cy=34, r=8, n=12, frac=0.5):
    step=360/n; half=step*frac/2; d=[]
    for k in range(n):
        a0=math.radians(k*step-half); a1=math.radians(k*step+half)
        x0,y0=cx+r*math.cos(a0),cy+r*math.sin(a0); x1,y1=cx+r*math.cos(a1),cy+r*math.sin(a1)
        d.append(f"M{x0:.3f} {y0:.3f}A{r} {r} 0 0 1 {x1:.3f} {y1:.3f}")
    return "".join(d)
RING=ring_path()
def mark(grey, sw=1.5):
    return (f'<circle cx="14" cy="14" r="9" fill="{O}"/><circle cx="34" cy="14" r="9" fill="{T}"/>'
            f'<circle cx="14" cy="34" r="9" fill="{B}"/><path d="{RING}" fill="none" stroke="{grey}" stroke-width="{sw}"/>')
print(RING)  # the same path is inlined in template.html (symbol kl-mark); update both if the geometry changes

# wordmark outlines
f=TTFont('fonts/space-grotesk.woff2'); f=instantiateVariableFont(f,{'wght':700})
gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f['head'].unitsPerEm; hmtx=f['hmtx']
size=46; s=size/upm; track=-0.03*size
def word(text, x0, base, fill):
    x=x0; paths=[]
    for ch in text:
        g=cmap[ord(ch)]; pen=SVGPathPen(gs)
        gs[g].draw(TransformPen(pen,(s,0,0,-s,x,base)))
        paths.append(pen.getCommands()); x+=hmtx[g][0]*s+track
    return f'<path fill="{fill}" d="{"".join(paths)}"/>', x-track
# lockup: mark 64px tall, text baseline so x-height centred on mark
xh=f['OS/2'].sxHeight*s
scale=64/48; base=32+xh/2
def lockup(ink, grey):
    wpath,end=word('kindlab', 64+16, base, ink)
    W=math.ceil(end+2)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 64" width="{W*4}" height="256"><title>KindLab</title><g transform="scale({scale})">{mark(grey)}</g>{wpath}</svg>'
def marksvg(grey,bg=None):
    b=f'<rect width="48" height="48" rx="11" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="512" height="512"><title>KindLab</title>{b}{mark(grey)}</svg>'
LG,DG="#9AA3B2","#8A93A1"
files={
 'brand/kindlab-mark-light.svg': marksvg(LG),
 'brand/kindlab-mark-dark.svg': marksvg(DG),
 'brand/kindlab-lockup-light.svg': lockup('#0E1116',LG),
 'brand/kindlab-lockup-dark.svg': lockup('#ECEFF4',DG),
 'brand/kindlab-app-icon-light.svg': marksvg(LG,'#FFFFFF').replace('viewBox="0 0 48 48"','viewBox="-6 -6 60 60"').replace('<rect width="48" height="48" rx="11"','<rect x="-6" y="-6" width="60" height="60" rx="13"'),
 'brand/kindlab-app-icon-dark.svg': marksvg(DG,'#0D1015').replace('viewBox="0 0 48 48"','viewBox="-6 -6 60 60"').replace('<rect width="48" height="48" rx="11"','<rect x="-6" y="-6" width="60" height="60" rx="13"'),
}
# favicon: dark tile, thin SOLID ring (dashes turn to mush at 16 px)
files['favicon.svg']=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 60 60"><rect x="-6" y="-6" width="60" height="60" rx="13" fill="#0e1116"/>'
  f'<circle cx="14" cy="14" r="9" fill="{O}"/><circle cx="34" cy="14" r="9" fill="{T}"/><circle cx="14" cy="34" r="9" fill="{B}"/>'
  f'<circle cx="34" cy="34" r="7.6" fill="none" stroke="{DG}" stroke-width="2.4"/></svg>')
for p,c in files.items(): open(p,'w').write(c+'\n')
print('ok', len(files))
