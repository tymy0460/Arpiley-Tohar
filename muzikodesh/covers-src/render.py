"""כיסויי השירים של מוזיקודש, צילום קולנועי בבלנדר. python render.py <שם השיר> <פלט> <גודל> <דגימות>"""
import bpy, sys, math, random, os
from mathutils import Vector, Quaternion
name, out, size, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; random.seed(11); R = random.uniform
HDR = os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles/studiolights/world")

def mat(n, col, metal=0., rough=.5, coat=0., emit=0., sss=0., bump=0., scale=8., stretch=(1, 1, 1), col2=None, trans=0.):
    m = bpy.data.materials.new(n); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; i = b.inputs; L = nt.links.new
    i["Base Color"].default_value = (*col, 1); i["Metallic"].default_value = metal; i["Roughness"].default_value = rough; i["Coat Weight"].default_value = coat
    if emit: i["Emission Color"].default_value = (*col, 1); i["Emission Strength"].default_value = emit
    if sss: i["Subsurface Weight"].default_value = sss; i["Subsurface Radius"].default_value = (1, .42, .16); i["Subsurface Scale"].default_value = .22
    if bump or col2:
        tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch
        t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = 9; t.inputs["Roughness"].default_value = .62
        L(tc.outputs["Object"], mp.inputs[0]); L(mp.outputs[0], t.inputs["Vector"])
        if col2:
            r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
            r.color_ramp.elements[0].color = (*col2, 1); r.color_ramp.elements[1].color = (*col, 1); L(t.outputs[0], r.inputs[0]); L(r.outputs[0], i["Base Color"])
        if bump:
            k = nt.nodes.new("ShaderNodeBump"); k.inputs["Strength"].default_value = bump; k.inputs["Distance"].default_value = .05; L(t.outputs[0], k.inputs["Height"]); L(k.outputs[0], i["Normal"])
    return m
def put(d, m, loc=(0, 0, 0), smooth=True):
    if m and not d.materials: d.materials.append(m)
    if smooth and hasattr(d, "polygons"): d.shade_smooth()
    o = bpy.data.objects.new(d.name, d); C.objects.link(o); o.location = loc; return o
def mesh(v, f, m=None, loc=(0, 0, 0), smooth=True): d = bpy.data.meshes.new("m"); d.from_pydata(v, [], f); d.update(); return put(d, m, loc, smooth)
def lathe(prof, m, loc=(0, 0, 0), n=48, wob=0.):
    v = []; k = len(prof)
    for j in range(n):
        a = 2 * math.pi * j / n; q = 1 + wob * math.sin(a * 3 + loc[0] * 9) * .6 + wob * math.sin(a * 5 + loc[1] * 7) * .4
        v += [(math.cos(a) * r * q, math.sin(a) * r * q, z) for r, z in prof]
    return mesh(v, [(j * k + i, ((j + 1) % n) * k + i, ((j + 1) % n) * k + i + 1, j * k + i + 1) for j in range(n) for i in range(k - 1)], m, loc)
def box(l, s, m, r=.02, rot=(0, 0, 0), par=None):
    x, y, z = (q / 2 for q in s); v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    o = mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, l, False); o.rotation_euler = rot; o.parent = par
    b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = 3; return o
def tube(pts, r, m, taper=None, res=3):
    d = bpy.data.curves.new("t", "CURVE"); d.dimensions = "3D"; d.resolution_u = 5; d.bevel_depth = r; d.bevel_resolution = res; s = d.splines.new("NURBS"); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    if taper:
        for p, q in zip(s.points, taper): p.radius = q
    s.use_endpoint_u = True; s.order_u = 3; d.materials.append(m); o = bpy.data.objects.new("t", d); C.objects.link(o); return o
def lamp(kind, l, e, col, sz, to=None):
    d = bpy.data.lights.new("l", kind); d.energy = e; d.color = col
    if kind == "SUN": d.angle = sz
    elif kind == "AREA": d.size = sz
    else: d.shadow_soft_size = sz
    o = bpy.data.objects.new("l", d); C.objects.link(o); o.location = l
    if to is not None: o.rotation_euler = (Vector(to) - Vector(l)).to_track_quat("-Z", "Y").to_euler()
    return o
def world(hdr, strength, turn=0., tint=None):
    w = bpy.data.worlds.new("w"); S.world = w; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs[1].default_value = strength; L = nt.links.new
    if not hdr: bg.inputs[0].default_value = (*tint, 1); return
    e = nt.nodes.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(f"{HDR}/{hdr}.exr"); tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, math.radians(turn))
    L(tc.outputs["Generated"], mp.inputs[0]); L(mp.outputs[0], e.inputs[0]); last = e.outputs[0]
    if tint:
        x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1); L(last, x.inputs[6]); last = x.outputs[2]
    L(last, bg.inputs[0])

if name == "anashim-achim":
    STRAW = mat("straw", (.78, .47, .15), rough=.5, col2=(.5, .27, .07), scale=5); GRAIN = mat("grain", (.86, .5, .15), rough=.42, col2=(.55, .28, .06), scale=14); BAND = mat("band", (.42, .22, .07), rough=.8, bump=.8, scale=30)
    SOIL = mat("soil", (.36, .22, .09), rough=1, col2=(.13, .075, .03), bump=1, scale=3)
    world("sunrise", .62, -126, (1, .56, .24)); lamp("SUN", (1.6, 14, 2.6), 13, (1, .62, .3), .02, (0, 0, .4)); lamp("AREA", (-5, -8, 4), 950, (1, .70, .42), 6, (0, 1, 1))
    prof = [(.0, -.055), (.018, -.04), (.027, -.005), (.021, .035), (.006, .062), (0, .066)]; g = lathe(prof, GRAIN, n=8); grain = g.data; bpy.data.objects.remove(g)
    aw = mesh([(-.0022, 0, 0), (.0022, 0, 0), (0, .0022, 0), (0, 0, .34)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], STRAW); awn = aw.data; bpy.data.objects.remove(aw)
    protos = []
    for v in range(3):
        col = bpy.data.collections.new(f"s{v}"); before = set(C.objects); N = 92
        for i in range(N):
            a = i * 2.39996 + v; r = .34 * math.sqrt((i + .5) / N); dx, dy = math.cos(a), math.sin(a); top = 1.86 + R(-.16, .16) - r * .55; f = r * 1.9 + R(-.04, .08); sw = R(-.07, .07)
            pts = [(dx * r * 1.45, dy * r * 1.45, 0), (dx * r * .7, dy * r * .7, .6), (dx * r * .58, dy * r * .58, .82), (dx * r * 1.05, dy * r * 1.05, 1.25), (dx * f + sw, dy * f + sw, top)]
            tube(pts, .0115, STRAW, res=2); t = Vector(pts[-1]); u = (t - Vector(pts[-2])).normalized() + Vector((dx, dy, 0)) * R(.1, .5); u.normalize()
            for k in range(9):
                u = (u + Vector((dx * .05, dy * .05, -.035))).normalized(); t = t + u * .042; q = u.to_track_quat("Z", "Y")
                for s in range(3):
                    w = s * 2.0944 + k * 1.05; side = q @ Vector((math.cos(w), math.sin(w), 0)); o = bpy.data.objects.new("g", grain); C.objects.link(o); o.location = t + side * .023; d = (u + side * .32).normalized(); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
                    if s != k % 3 or k > 6: o = bpy.data.objects.new("a", awn); C.objects.link(o); o.location = t + side * .03 + d * .04; o.rotation_euler = (u + side * .2).to_track_quat("Z", "Y").to_euler()
        for k in range(5): tube([(math.cos(b * .2618) * (.226 + k % 2 * .012), math.sin(b * .2618) * (.226 + k % 2 * .012), .68 + k * .032 + math.sin(b * .5 + k) * .006) for b in range(25)], .02, BAND)
        for o in set(C.objects) - before: C.objects.unlink(o); col.objects.link(o)
        protos.append(col)
    # שתים עשרה אלומות בקשת, כתף אל כתף
    P = [(-2.0, .55), (-1.02, .12), (0, 0), (1.02, .12), (2.0, .55), (-1.55, 1.55), (-.52, 1.2), (.52, 1.2), (1.55, 1.55), (-1.05, 2.6), (0, 2.45), (1.05, 2.6)]
    for j, (x, y) in enumerate(P): e = bpy.data.objects.new("e", None); C.objects.link(e); e.location = (x, y, 0); e.scale = (R(.96, 1.06),) * 3; e.rotation_euler = (R(-.04, .04), R(-.04, .04), R(0, 6)); e.instance_type = "COLLECTION"; e.instance_collection = protos[j % 3]
    n = 150; vs = [((i / n - .5) * 40, (j / n) ** 1.5 * 44 - 7, 0) for j in range(n + 1) for i in range(n + 1)]; vs = [(x, y, .05 * math.sin(x * 2.1 + y) + .04 * math.sin(y * 3.3) + R(-.02, .02)) for x, y, _ in vs]
    mesh(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], SOIL)
    st = lathe([(.0065, 0), (.006, .17), (0, .172)], STRAW, n=6); stub = st.data; bpy.data.objects.remove(st)
    for i in range(15000): y = -5 + random.random() ** 1.7 * 26; o = bpy.data.objects.new("s", stub); C.objects.link(o); o.location = (R(-1, 1) * (4 + max(0, y + 5) * .8), y, -.02); o.rotation_euler = (R(-.45, .45), R(-.45, .45), 0) if i % 3 == 0 else (R(1.1, 1.6), 0, R(0, 6)); o.scale = (1, 1, R(.35, 1.3))
    cam, target, lens, focus, fstop, expo = (-.5, -6.6, .86), (0, .4, 1.26), 47, 6.6, 1.5, -.1
elif name == "ahavat-chinam":
    WAX = mat("wax", (.93, .72, .44), rough=.38, sss=.85, bump=.12, scale=5); TABLE = mat("table", (.10, .045, .018), rough=.3, col2=(.03, .013, .006), bump=.35, scale=2.2, stretch=(1, 9, 9)); WICK = mat("wick", (.02, .012, .008), rough=1)
    world(None, 1, tint=(.006, .005, .008)); lamp("AREA", (-2.6, -4.6, 2.6), 70, (1, .60, .32), 2, (-.1, 0, .2)); lamp("AREA", (3, 3.5, 3), 130, (1, .5, .2), 1.6, (0, 0, .3)); box((0, 6, -.1), (40, 40, .2), TABLE, .01)
    F = bpy.data.materials.new("flame"); nt = F.node_tree; nt.nodes.clear(); L = nt.links.new; o_ = nt.nodes.new("ShaderNodeOutputMaterial"); mx = nt.nodes.new("ShaderNodeMixShader"); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); em = nt.nodes.new("ShaderNodeEmission"); tc = nt.nodes.new("ShaderNodeTexCoord"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); r1 = nt.nodes.new("ShaderNodeValToRGB"); lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .35; r2 = nt.nodes.new("ShaderNodeValToRGB"); mu = nt.nodes.new("ShaderNodeMath"); mu.operation = "MULTIPLY"
    L(tc.outputs["Generated"], sx.inputs[0]); L(sx.outputs["Z"], r1.inputs[0]); L(r1.outputs[0], em.inputs[0]); em.inputs[1].default_value = 7
    e = r1.color_ramp.elements; e[0].color = (.12, .12, .5, 1); e[1].color = (1, .30, .035, 1); a = e.new(.16); a.color = (1, .36, .06, 1); a = e.new(.42); a.color = (1, .62, .2, 1)
    r2.color_ramp.elements[0].color = (1, 1, 1, 1); r2.color_ramp.elements[1].color = (.0, .0, .0, 1); r2.color_ramp.elements[0].position = .25; r2.color_ramp.elements[1].position = .95
    r3 = nt.nodes.new("ShaderNodeValToRGB"); r3.color_ramp.elements[0].color = (.12, .12, .12, 1); r3.color_ramp.elements[1].color = (1, 1, 1, 1); r3.color_ramp.elements[1].position = .3; L(sx.outputs["Z"], r3.inputs[0])
    L(lw.outputs["Facing"], r2.inputs[0]); L(r2.outputs[0], mu.inputs[0]); L(r3.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], o_.inputs[0])
    def flame(p, s=1., lean=0., e=9):
        pr = [(.0, 0), (.035, .02), (.062, .07), (.07, .12), (.06, .19), (.038, .27), (.016, .345), (0, .4)]; o = lathe([(r * s, z * s) for r, z in pr], F, p, 32); o.rotation_euler = (0, lean, R(0, 6)); o.visible_shadow = False
        lamp("POINT", Vector(p) + Vector((math.sin(lean) * .15 * s, 0, .17 * s)), e, (1, .52, .2), .05 * s)
    CLAY = mat("clay", (.50, .215, .092), rough=.62, col2=(.27, .105, .043), bump=.45, scale=6); OIL = mat("oil", (.42, .2, .025), rough=.04, coat=1)
    def clay(x, y, s, turn, e=10):
        """נר חרס סגור מתקופת בית שני: גוף עגול, פתח מילוי, פיה וידית"""
        pr = [(0, 0), (.30, 0), (.34, .02), (.33, .05), (.45, .13), (.52, .22), (.53, .27), (.50, .325), (.44, .355), (.40, .35), (.37, .365), (.33, .355), (.20, .33), (.17, .345), (.14, .33), (.13, .24), (0, .2)]; n = 96; k = len(pr); v = []
        for j in range(n):
            a = 2 * math.pi * j / n; c = max(0, math.cos(a)); g = 1 + .72 * c ** 16; w = 1 - .10 * c ** 3
            for q, z in pr: m = 1 + (g - 1) * min(1, z / .2) * (1 if q > .36 else 0); v.append((math.cos(a) * q * m, math.sin(a) * q * w, z + .07 * c ** 14 * (z / .3)))
        o = mesh(v, [(j * k + i, ((j + 1) % n) * k + i, ((j + 1) % n) * k + i + 1, j * k + i + 1) for j in range(n) for i in range(k - 1)], CLAY, (x, y, 0)); o.scale = (s,) * 3; o.rotation_euler = (0, 0, turn); u = o.modifiers.new("s", "SUBSURF"); u.render_levels = u.levels = 1
        d = lathe([(.135, .29), (0, .29)], OIL, (x, y, 0), 32); d.scale = (s,) * 3
        p = lambda q, z: (x + math.cos(turn) * q * s, y + math.sin(turn) * q * s, z * s)
        lathe([(0, 0), (.075, .004), (.088, .02), (.07, .036), (.055, .02), (0, .012)], CLAY, p(.80, .355), 32).scale = (s,) * 3; tube([p(.80, .36), p(.80, .41), p(.812, .455)], .02 * s, WICK); flame(p(.808, .425), 1.0 * s, R(-.05, .05), e)
        H = [p(-.47, .30), p(-.62, .40), p(-.74, .36), p(-.73, .22), p(-.58, .13), p(-.46, .15)]; tube(H, .052 * s, CLAY, res=6)
    clay(-.18, 0, 1.0, math.radians(-38), 22)
    for_lamps = ((1.35, 1.0, .86, -160), (-1.3, 1.25, .84, -40), (.35, 2.2, .82, -100))
    for x, y, s, a in for_lamps: clay(x, y, s, math.radians(a), 10)
    BOK = mat("bok", (1, .46, .13), emit=26); b0 = lathe([(0, -.05), (.05, 0), (0, .05)], BOK, n=10); bd = b0.data; bpy.data.objects.remove(b0)
    for i in range(70): o = bpy.data.objects.new("b", bd); C.objects.link(o); y = R(9, 20); o.location = (R(-.42, .42) * (y + 5), y, R(.2, .30 * y)); o.scale = (R(.5, 1.5),) * 3
    cam, target, lens, focus, fstop, expo = (.05, -4.7, 1.55), (0, .15, .52), 66, 4.75, .75, .35
else:
    WOOD = mat("wood", (.23, .095, .032), rough=.42, col2=(.055, .02, .008), bump=.7, scale=3.2, stretch=(.55, 6, 6), coat=.15); BRASS = mat("brass", (.83, .5, .17), 1, .3, col2=(.38, .19, .055), bump=.25, scale=9); GOLD = mat("coin", (1., .66, .23), 1, .22); STONE = mat("stone", (.1, .075, .06), rough=.55, col2=(.028, .021, .018), bump=1, scale=1.7); GLOW = mat("glow", (1, .6, .2), emit=16); DUST = mat("dust", (1, .66, .28), emit=22)
    world(None, 1, tint=(.004, .005, .01)); box((0, 6, -.2), (50, 50, .4), STONE, .01); W, D, H = 2.6, 1.6, 1.1
    for z in range(4):
        zz = .14 + z * .272
        for y in (-D / 2, D / 2): box((0, y, zz), (W, .1, .266), WOOD, .016)
        for x in (-W / 2, W / 2): box((x, 0, zz), (.1, D, .266), WOOD, .016)
    box((0, 0, .05), (W, D, .1), WOOD)
    def strap(x, w=.17): box((x, -D / 2 - .06, H / 2), (w, .035, H), BRASS, .012); [lathe([(0, .03), (.024, .022), (.034, 0)], BRASS, (x + q, -D / 2 - .075, z), 16).__setattr__("rotation_euler", (math.pi / 2, 0, 0)) for z in (.12, .4, .7, .98) for q in (-.045, .045)]
    for x in (-W / 2 + .03, -.62, .62, W / 2 - .03): strap(x)
    for x in (-W / 2 - .06, W / 2 + .06):
        for y in (-D / 2 + .06, D / 2 - .06): box((x, y, H / 2), (.035, .2, H), BRASS, .012)
        d = bpy.data.curves.new("h", "CURVE"); tube([(x, -.28, .74), (x * 1.045, -.26, .5), (x * 1.05, 0, .42), (x * 1.045, .26, .5), (x, .28, .74)], .035, BRASS)
    for z in (.03, H - .015): box((0, -D / 2 - .06, z), (W + .16, .045, .1), BRASS, .012); [box((x, 0, z), (.045, D + .14, .1), BRASS, .012) for x in (-W / 2 - .06, W / 2 + .06)]
    box((0, -D / 2 - .09, H - .2), (.42, .05, .46), BRASS, .05); lathe([(.055, 0), (.055, .03), (.03, .035), (.03, -.02), (0, -.02)], BRASS, (0, -D / 2 - .115, H - .17), 28).rotation_euler = (math.pi / 2, 0, 0)
    piv = bpy.data.objects.new("p", None); C.objects.link(piv); piv.location = (0, D / 2 + .03, H + .04); piv.rotation_euler = (math.radians(-72), 0, 0)
    n = 9; r = D / 2
    for i in range(n):
        a = math.pi * (i + .5) / n; box((0, -r - math.cos(a) * r, math.sin(a) * r * .74), (W, .3, .09), WOOD, .014, (math.atan2(math.cos(a) * .74, math.sin(a)) * 1, 0, 0), piv)
    for x in (-W / 2 + .03, -.62, .62, W / 2 - .03):
        for i in range(22): a = math.pi * (i + .5) / 22; box((x, -r - math.cos(a) * (r + .055), math.sin(a) * (r * .74 + .055)), (.17, .135, .03), BRASS, .006, (math.atan2(math.cos(a) * .74, math.sin(a)), 0, 0), piv)
    for x in (-W / 2 + .05, W / 2 - .05): k = 40; o = mesh([(x + q, -r - math.cos(math.pi * i / k) * r * .97, math.sin(math.pi * i / k) * r * .72) for q in (-.04, .04) for i in range(k + 1)], [tuple(range(k + 1)), tuple(range(2 * k + 1, k, -1))], WOOD, (0, 0, 0), False); o.parent = piv
    coin = lathe([(0, .016), (.09, .016), (.1, .022), (.112, .016), (.112, -.016), (.1, -.022), (.09, -.016), (0, -.016)], GOLD, n=36); cd = coin.data; bpy.data.objects.remove(coin)
    def drop(p, rot): o = bpy.data.objects.new("c", cd); C.objects.link(o); o.location = p; o.rotation_euler = rot
    for i in range(900): x, y = R(-1.16, 1.16), R(-.66, .66); drop((x, y, .74 + .3 * math.cos(x * 1.15) * math.cos(y * 1.6) + R(-.06, .05)), (R(-.75, .75), R(-.75, .75), R(0, 6)))
    for i in range(46): a = R(-2.75, -.35); q = R(1.05, 2.0); drop((math.cos(a) * q * 1.05, -D / 2 + math.sin(a) * q * .62 - .06, .022 + (i % 3 == 0) * .035), (R(-.12, .12), R(-.12, .12), R(0, 6)))
    lamp("AREA", (0, .05, H + .16), 120, (1, .6, .24), 1.5, (0, .15, 4)); lamp("POINT", (0, -.15, H + .42), 95, (1, .56, .2), .3); lamp("AREA", (0, -.5, H + .7), 60, (1, .58, .22), 1.2, (0, -2.6, 0))
    lamp("AREA", (-6, 3, 5), 520, (.35, .5, 1), 3, (0, 0, .8)); lamp("AREA", (-1, -7, 3.2), 130, (1, .72, .46), 4, (0, 0, .3)); lamp("AREA", (5, -5, 5), 190, (1, .74, .5), 3, (0, 0, .7))
    ds = lathe([(0, -.007), (.007, 0), (0, .007)], DUST, n=8); dd = ds.data; bpy.data.objects.remove(ds)
    for i in range(120): t = random.random() ** 1.3; o = bpy.data.objects.new("d", dd); C.objects.link(o); o.location = (R(-1, 1) * (.95 + t * 1.1), R(-.9, .7) - t * .8, H + .1 + t * 2.4); o.scale = (R(.35, 1.25) * (1 - t * .4),) * 3
    cam, target, lens, focus, fstop, expo = (-2.5, -6.9, 2.5), (0, -.05, 1.04), 54, 6.7, 1.6, .1

c = bpy.data.cameras.new("c"); c.lens = lens; o = bpy.data.objects.new("c", c); C.objects.link(o); o.location = cam; o.rotation_euler = (Vector(target) - Vector(cam)).to_track_quat("-Z", "Y").to_euler(); S.camera = o
c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.device = "CPU"; S.cycles.max_bounces = 8; S.cycles.transparent_max_bounces = 16; S.cycles.sample_clamp_indirect = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03
S.render.resolution_x = S.render.resolution_y = size; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = expo; S.render.image_settings.file_format = "PNG"; S.render.filepath = out
bpy.ops.render.render(write_still=True)
