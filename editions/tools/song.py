"""Convert a small CID-keyed CFF subset into a TrueType font for embedding.
This keeps glyph indices consistent across PDF viewers, including MuPDF.
"""
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

from fontTools.pens.basePen import BasePen
from fontTools.pens.reverseContourPen import ReverseContourPen

class Quadratic(BasePen):
    """Subdivide cubic curves until the quadratic error is below a font unit."""
    def __init__(self, pen):
        super().__init__()
        self.out = ReverseContourPen(pen)
    def _moveTo(self, pt):
        self.out.moveTo(pt)
    def _lineTo(self, pt):
        self.out.lineTo(pt)
    def _curveToOne(self, b, c, d):
        def mid(a,b):
            return ((a[0]+b[0])/2, (a[1]+b[1])/2)
        def step(a,b,c,d):
            if max(abs(x-3*y+3*z-w) for x,y,z,w in zip(a,b,c,d)) < 12:
                ctrl = tuple((3*(y+z)-x-w)/4 for x,y,z,w in zip(a,b,c,d))
                self.out.qCurveTo(ctrl,d)
                return
            ab,bc,cd = mid(a,b),mid(b,c),mid(c,d)
            left,right = mid(ab,bc),mid(bc,cd)
            center = mid(left,right)
            step(a,ab,left,center)
            step(center,right,cd,d)
        step(self._getCurrentPoint(),b,c,d)
    def _closePath(self):
        self.out.closePath()
    def _endPath(self):
        self.out.endPath()

def embed_song(subset):
    src = TTFont(subset)
    upm = src['head'].unitsPerEm
    order = src.getGlyphOrder()
    glyphs = src.getGlyphSet()
    outlines = {}
    for name in order:
        pen = TTGlyphPen(None)
        glyphs[name].draw(Quadratic(pen))
        outlines[name] = pen.glyph()
    font = FontBuilder(upm, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap(src.getBestCmap())
    font.setupGlyf(outlines)
    font.setupHorizontalMetrics(src['hmtx'].metrics)
    font.setupHorizontalHeader(ascent=src['hhea'].ascent, descent=src['hhea'].descent)
    font.setupNameTable({'familyName':'Ceremony SC','styleName':'Regular','psName':'CeremonySC-Regular',
                         'fullName':'Ceremony SC Regular','copyright':src['name'].getDebugName(0) or '',
                         'licenseDescription':'SIL Open Font License, version 1.1',
                         'licenseInfoURL':'https://openfontlicense.org/'})
    font.setupOS2()
    font.setupPost()
    path = subset.with_suffix('.ttf')
    font.save(path)
    return path
