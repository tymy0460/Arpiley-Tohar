"""כיסויי השירים של מוזיקודש, ברינדור בלנדר. הרצה: python render.py <שם השיר> <קובץ פלט> <גודל> <דגימות>"""
import bpy, sys, math, random
from mathutils import Vector
name, out, size, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; random.seed(7)

def mat(n, col, metal=0., rough=.4, coat=0., emit=0., ecol=None, bump=0.):
    m = bpy.data.materials.new(n); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; i = b.inputs
    i["Base Color"].default_value = (*col, 1); i["Metallic"].default_value = metal; i["Roughness"].default_value = rough
    i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = .08
    if emit: i["Emission Color"].default_value = (*(ecol or col), 1); i["Emission Strength"].default_value = emit
    if bump:
        t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 26; k = nt.nodes.new("ShaderNodeBump"); k.inputs["Strength"].default_value = bump
        nt.links.new(t.outputs[0], k.inputs["Height"]); nt.links.new(k.outputs[0], i["Normal"])
    return m
GOLD = mat("gold", (1., .56, .09), 1, .24, emit=.16, ecol=(.8, .32, .02)); GOLD2 = mat("gold2", (1., .68, .2), 1, .32); BLUE = mat("blue", (.008, .07, .5), 0, .3, 1)
DEEP = mat("deep", (.006, .038, .27), 0, .6); SATIN = mat("satin", (1., .86, .62), 0, .3, .6); CREAM = mat("cream", (1., .82, .5), 0, .35, .5); GLOW = mat("glow", (1, .8, .4), emit=9, ecol=(1, .74, .3)); STAR = mat("star", (1, .9, .6), emit=5, ecol=(1, .86, .5))

def add(o, m, smooth=True):
    if o.data and hasattr(o.data, "materials"): o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o
def bev(o, w, seg=4): k = o.modifiers.new("b", "BEVEL"); k.width = w; k.segments = seg; k.limit_method = "ANGLE"; return o
def box(l, s, m, r=.06, rot=(0, 0, 0), par=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=l, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False); bev(add(o, m), r); o.parent = par; return o
def ball(l, r, m, sc=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=l, segments=40, ring_count=24); o = bpy.context.object; o.scale = sc; return add(o, m)
def star(l, r, m, rot=(0, 0, 0), n=4, inner=.34):
    v = []; [v.append((math.cos(a) * q, 0, math.sin(a) * q)) for k in range(n * 2) for a, q in [(math.pi * k / n + math.pi / 2, r if k % 2 == 0 else r * inner)]]
    k = len(v); v += [(0, -r * .22, 0), (0, r * .22, 0)]; f = [(i, (i + 1) % k, k) for i in range(k)] + [((i + 1) % k, i, k + 1) for i in range(k)]
    d = bpy.data.meshes.new("s"); d.from_pydata(v, [], f); o = bpy.data.objects.new("s", d); C.objects.link(o); o.location = l; o.rotation_euler = rot; return add(o, m, False)
def tube(pts, r, m, cyc=False, flat=None, taper=None):
    d = bpy.data.curves.new("t", "CURVE"); d.dimensions = "3D"; d.resolution_u = 10; d.bevel_resolution = 5
    if flat: d.extrude = flat; d.bevel_depth = r
    else: d.bevel_depth = r
    s = d.splines.new("NURBS"); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyc; s.use_endpoint_u = not cyc; s.order_u = 4
    if taper:
        for p, q in zip(s.points, taper): p.radius = q
    o = bpy.data.objects.new("t", d); C.objects.link(o); d.materials.append(m); return o
def light(l, to, e, sz, col=(1, 1, 1)):
    d = bpy.data.lights.new("a", "AREA"); d.energy = e; d.size = sz; d.color = col; o = bpy.data.objects.new("a", d); C.objects.link(o); o.location = l
    o.rotation_euler = (Vector(to) - Vector(l)).to_track_quat("-Z", "Y").to_euler(); return o

def heart(scale=1., fine=True):
    """לב נפוח: רשת כדור שנמתחת לצורת לב"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160 if fine else 48, ring_count=100 if fine else 30, radius=1); o = bpy.context.object
    for v in o.data.vertices:
        x, y, z = v.co; a = math.atan2(z, x); r = math.hypot(x, z)
        t = math.pi / 2 - a; hx = 16 * math.sin(t) ** 3; hz = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        v.co = (hx / 15 * r, y * .62, (hz + 2.5) / 15 * r)
    k = o.modifiers.new("sm", "SMOOTH"); k.factor = .5; k.iterations = 14
    if fine: s = o.modifiers.new("ss", "SUBSURF"); s.levels = s.render_levels = 1
    o.scale = (scale,) * 3; return o

target, cam, fl = (0, 0, 1.15), (0, -9, 2.1), 62
if name == "ahavat-chinam":
    h = add(heart(1.5), GOLD); h.location = (0, 0, 1.55); h.rotation_euler = (0, math.radians(-7), math.radians(9)); bpy.context.view_layer.update()
    # סרט שעוטף את הלב: חתך של הלב שמורחב מעט, לאורך ולרוחב
    dg = bpy.context.evaluated_depsgraph_get(); ev = h.evaluated_get(dg); inv = h.matrix_world.inverted()
    def wrap(axis, off):
        pts = []
        for k in range(72):
            a = 2 * math.pi * k / 72; d = Vector((off, math.cos(a), math.sin(a))) if axis == "z" else Vector((math.cos(a), math.sin(a), 0))
            c = Vector((off, 0, .05)) if axis == "z" else Vector((0, 0, .1)); d = Vector((0, d.y, d.z)) if axis == "z" else d
            ok, p, n, _ = ev.ray_cast(c + d * 4, -d)
            if ok: pts.append(h.matrix_world @ (p + n * .012))
        return pts
    for ax, tilt in (("x", 0),):
        p = wrap(ax, 0); o = tube(p, .02, SATIN, True, flat=.13); o.data.twist_mode = "Z_UP" if ax == "x" else "MINIMUM"
        if ax == "z":
            for q in o.data.splines[0].points: q.tilt = math.pi / 2
    ok, p, n, _ = ev.ray_cast(Vector((0, -4, .1)), Vector((0, 1, 0))); k = h.matrix_world @ p + Vector((0, -.13, 0))
    for s in (-1, 1):
        loop = [(0, 0, 0), (.3 * s, -.14, .22), (.78 * s, -.2, .42), (.98 * s, -.12, .12), (.72 * s, -.04, -.12), (.28 * s, -.02, -.04), (0, 0, 0)]
        tube([k + Vector(q) for q in loop], .022, SATIN, flat=.12)
        tail = [(0, 0, 0), (.18 * s, -.12, -.3), (.36 * s, -.1, -.62), (.3 * s, -.2, -.92), (.52 * s, -.16, -1.2)]
        tube([k + Vector(q) for q in tail], .02, SATIN, flat=.11)
    ball(k + Vector((0, -.08, 0)), .17, SATIN, (1.1, .8, 1))
    for i in range(11):
        a = i / 11 * 2 * math.pi + .3; r = 2.35 + random.random() * .5; m = add(heart(.1 + random.random() * .13, False), GOLD2 if i % 3 else CREAM)
        m.location = (math.cos(a) * r, random.uniform(-.6, 1), 1.6 + math.sin(a) * r * .86); m.rotation_euler = (random.uniform(-.4, .4), random.uniform(-.5, .5), random.uniform(-.7, .7))
elif name == "anashim-achim":
    def sheaf(x, y, sc, turn):
        e = bpy.data.objects.new("e", None); C.objects.link(e); e.location = (x, y, 0); e.scale = (sc,) * 3; e.rotation_euler = (0, 0, turn); return e
    protos = []; o = ball((0, 0, 0), .036, GOLD); grain = o.data; bpy.data.objects.remove(o)
    for v in range(3):
        col = bpy.data.collections.new(f"sheaf{v}"); before = set(C.objects)
        for i in range(46):
            a = i * 2.399 + v; r = .36 * math.sqrt((i + .5) / 46); dx, dy = math.cos(a), math.sin(a); top = 2.05 + random.uniform(-.16, .16) - r * .5; f = r * 2.15
            pts = [(dx * r * 1.35, dy * r * 1.35, 0), (dx * r * .62, dy * r * .62, .62), (dx * r * .55, dy * r * .55, .86), (dx * r * 1.1, dy * r * 1.1, 1.3), (dx * f, dy * f, top)]
            tube(pts, .021, GOLD2)
            t = Vector(pts[-1]); u = (t - Vector(pts[-2])).normalized(); u = (u + Vector((dx * .25, dy * .25, 0))).normalized(); q = u.to_track_quat("Z", "Y"); s1 = q @ Vector((1, 0, 0)); s2 = q @ Vector((0, 1, 0))
            for k in range(7):
                for s in (0, 1, 2):
                    w = s * 2.094 + k * 1.05; g = t + u * (k * .062) + (s1 * math.cos(w) + s2 * math.sin(w)) * (.034 * (1 - k / 11))
                    o = bpy.data.objects.new("g", grain); C.objects.link(o); o.location = g; o.scale = (.8, .8, 1.5); o.rotation_euler = q.to_euler()
        bpy.ops.mesh.primitive_torus_add(major_radius=.235, minor_radius=.062, location=(0, 0, .74), major_segments=64, minor_segments=20); o = add(bpy.context.object, BLUE); o.scale = (1, 1, 1.8)
        for s in (-1, 1): tube([(0, -.27, .76), (.13 * s, -.36, .84), (.27 * s, -.34, .82), (.2 * s, -.3, .72), (0, -.27, .74)], .034, BLUE)
        ball((0, -.31, .75), .062, BLUE)
        for o in set(C.objects) - before: C.objects.unlink(o); col.objects.link(o)
        protos.append(col)
    # שתים עשרה אלומות, כתף אל כתף
    for j, (n, y, gap, z) in enumerate(((5, .0, 1.08, 1), (4, 1.0, 1.12, 1.17), (3, 2.0, 1.16, 1.36))):
        for i in range(n):
            e = sheaf((i - (n - 1) / 2) * gap, y + abs(i - (n - 1) / 2) * .16, z, random.uniform(-.25, .25)); e.instance_type = "COLLECTION"; e.instance_collection = protos[(i + j) % 3]
    for i in range(9): star((random.uniform(-2.9, 2.9), 2.9, random.uniform(3.7, 4.6)), random.uniform(.05, .13), STAR)
    star((0, 2.7, 4.35), .34, STAR); target, cam, fl = (0, .4, 1.95), (0, -10.5, 2.9), 55
else:
    W, D, H = 2.5, 1.6, 1.15
    for y in (-D / 2, D / 2): box((0, y, H / 2), (W, .13, H), BLUE, .04)
    for x in (-W / 2, W / 2): box((x, 0, H / 2), (.13, D, H), BLUE, .04)
    box((0, 0, .06), (W, D, .1), BLUE, .03)
    for x in (-W / 2, W / 2):
        for y in (-D / 2, D / 2): box((x, y, H / 2), (.24, .24, H + .06), GOLD, .05)
    for z in (.1, H - .02):
        for y in (-D / 2 - .03, D / 2 + .03): box((0, y, z), (W + .1, .12, .17), GOLD, .04)
        for x in (-W / 2 - .03, W / 2 + .03): box((x, 0, z), (.12, D + .1, .17), GOLD, .04)
    box((0, -D / 2 - .1, H - .2), (.44, .12, .5), GOLD, .07); star((0, -D / 2 - .19, H - .2), .15, CREAM)
    for i in range(9): 
        for z in (.1, H - .02): ball((-W / 2 + .3 + i * (W - .6) / 8, -D / 2 - .1, z), .035, CREAM)
    # המכסה: חצי גליל על ציר אחורי
    piv = bpy.data.objects.new("p", None); C.objects.link(piv); piv.location = (0, D / 2, H + .06); piv.rotation_euler = (math.radians(-68), 0, 0)
    def arc(w, r, th, m, x=0):
        v = []; f = []; n = 40
        for i in range(n + 1):
            a = math.pi * i / n
            for xx in (-w / 2, w / 2):
                for rr in (r, r - th): v.append((x + xx, -D / 2 - math.cos(a) * rr * (D / 2) / r if rr == r else -D / 2 - math.cos(a) * (D / 2 - th), math.sin(a) * rr * .72))
        for i in range(n):
            a, b = i * 4, i * 4 + 4; f += [(a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3), (a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2)]
        f += [(0, 1, 3, 2), (n * 4, n * 4 + 2, n * 4 + 3, n * 4 + 1)]
        d = bpy.data.meshes.new("a"); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new("a", d); C.objects.link(o); add(o, m); bev(o, .02, 3); o.parent = piv; return o
    arc(W, D / 2, .1, BLUE)
    for x in (-W / 2, -W / 6, W / 6, W / 2): arc(.2, D / 2 + .05, .17, GOLD, x)
    for x in (-W / 2 + .03, W / 2 - .03):
        v = [(x, -D / 2 - math.cos(math.pi * i / 40) * D / 2 * .95, math.sin(math.pi * i / 40) * D / 2 * .69) for i in range(41)]; d = bpy.data.meshes.new("c"); d.from_pydata(v, [], [tuple(range(41))]); o = bpy.data.objects.new("c", d); C.objects.link(o); o.data.materials.append(BLUE); o.parent = piv
    box((0, 0, H - .32), (W - .2, D - .2, .04), GLOW, .01)
    for i in range(120):
        ball((random.uniform(-1.05, 1.05), random.uniform(-.62, .62), H - .2 + random.random() * .2), random.uniform(.06, .13), GOLD)
    d = bpy.data.lights.new("p", "POINT"); d.energy = 420; d.color = (1, .72, .3); d.shadow_soft_size = .5; o = bpy.data.objects.new("p", d); C.objects.link(o); o.location = (0, -.1, H + .75)
    for i in range(26):
        t = random.random(); a = random.uniform(-1, 1); w = .5 + t * 1.5
        l = (a * w, random.uniform(-.6, .5) - t * .3, H + .45 + t * 2.3); rot = [random.uniform(-.6, .6) for _ in range(3)]
        star(l, random.uniform(.08, .2), STAR if i % 3 == 0 else GOLD, rot, 4 if i % 2 else 5, .34 if i % 2 else .48) if i % 4 else ball(l, random.uniform(.05, .1), GOLD)
    for o in C.objects:
        if o.parent is None: o.location.x *= 1
    target, cam, fl = (0, 0, 1.72), (-2.9, -8.6, 3.7), 64

# במה כחולה חלקה עם הילה מאחור
n = 48; v = []; f = []
for i in range(n + 1):
    t = i / n; y, z = (-14 + t * 2 * 17.5, 0) if t < .5 else (3.5 + math.sin((t - .5) * math.pi) * 4, 4 - math.cos((t - .5) * math.pi) * 4 + max(0, t - .98) * 900)
    v += [(-30, y, z), (30, y, z)]
f = [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)]; d = bpy.data.meshes.new("cyc"); d.from_pydata(v, [], f); o = bpy.data.objects.new("cyc", d); C.objects.link(o); add(o, DEEP)
light((-5, -6, 7), target, 900, 4, (1, .95, .86)); light((1, -10, .6), target, 560, 6, (1, .8, .5)); light((6, -4, 4), target, 420, 3, (1, .85, .6)); light((0, -2, 9), target, 520, 5); light((0, 3, 3), (0, 8, 2.6), 900, 3, (.3, .55, 1)); light((-5, 3, 3), target, 300, 2, (.5, .7, 1))
w = bpy.data.worlds.new("w"); S.world = w; bg = w.node_tree.nodes["Background"]; tc = w.node_tree.nodes.new("ShaderNodeTexCoord"); sx = w.node_tree.nodes.new("ShaderNodeSeparateXYZ"); cr = w.node_tree.nodes.new("ShaderNodeValToRGB")
w.node_tree.links.new(tc.outputs["Generated"], sx.inputs[0]); w.node_tree.links.new(sx.outputs["Z"], cr.inputs[0]); w.node_tree.links.new(cr.outputs[0], bg.inputs[0])
cr.color_ramp.elements[0].color = (.45, .3, .14, 1); cr.color_ramp.elements[1].color = (1, .93, .8, 1); e = cr.color_ramp.elements.new(.45); e.color = (.3, .3, .42, 1); bg.inputs[1].default_value = .75
c = bpy.data.cameras.new("c"); c.lens = fl; o = bpy.data.objects.new("c", c); C.objects.link(o); o.location = cam; o.rotation_euler = (Vector(target) - Vector(cam)).to_track_quat("-Z", "Y").to_euler(); S.camera = o
c.dof.use_dof = True; c.dof.focus_distance = (Vector(cam) - Vector((target[0], -.4, target[2]))).length; c.dof.aperture_fstop = 1.6
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.device = "CPU"; S.cycles.max_bounces = 7
S.render.resolution_x = S.render.resolution_y = size; S.view_settings.view_transform = "Standard"; S.view_settings.look = "None"; S.render.image_settings.file_format = "PNG"; S.render.filepath = out
bpy.ops.render.render(write_still=True)
