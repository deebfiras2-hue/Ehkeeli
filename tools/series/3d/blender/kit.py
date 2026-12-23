"""Small toolkit on top of bpy for «قهوة مرزوق» in 3D. All coordinates are y-up, z toward the viewer (1 unit = half a head); ROOT turns them into Blender's z-up."""
import bpy, math, numpy as np
from mathutils import Matrix, Vector, Quaternion
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    r = bpy.data.objects.new('ROOT', None); r.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.collection.objects.link(r); return r
def link(o, parent=None, loc=None, rot=None, scale=None):
    bpy.context.scene.collection.objects.link(o); o.parent = parent or bpy.data.objects['ROOT']
    if loc is not None: o.location = loc
    if rot is not None: o.rotation_euler = rot
    if scale is not None: o.scale = (scale,) * 3 if np.isscalar(scale) else scale
    return o
def group(parent=None, loc=None, rot=None): return link(bpy.data.objects.new('g', None), parent, loc, rot)
def hexc(h):
    h = h.lstrip('#'); h = h if len(h) == 6 else ''.join(x * 2 for x in h); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
clamp = lambda x, a=0., b=1.: np.minimum(b, np.maximum(a, x))
lerp = lambda a, b, u: a + (b - a) * u
def smooth(a, b, x): u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u)
_M = {}
def mat(color='#fff', rough=.5, metal=0, sss=0, coat=0, sheen=0, emit=0, attr=False, bump=None, noise=0, spec=.5, alpha=1, sssr=(1, .35, .2), sssk=.12):
    """Principled material. bump=(scale,strength[,stretch]); noise = brightness variation; attr = colour from the 'Col' vertex attribute."""
    key = (color, rough, metal, sss, coat, sheen, emit, attr, bump, noise, spec, alpha)
    if key in _M:
        return _M[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Base Color'].default_value = (*hexc(color), 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Specular IOR Level'].default_value = spec; I['Alpha'].default_value = alpha
    I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = sssr; I['Subsurface Scale'].default_value = sssk; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .08; I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = .4
    if emit: I['Emission Color'].default_value = (*hexc(color), 1); I['Emission Strength'].default_value = emit
    if attr: a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; L.new(a.outputs['Color'], I['Base Color'])
    if bump or noise:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs['Vector']); nz = N.new('ShaderNodeTexNoise'); L.new(mp.outputs[0], nz.inputs['Vector']); sc = bump or (4, 0); nz.inputs['Scale'].default_value = sc[0]; nz.inputs['Detail'].default_value = 3
        if len(sc) > 2: mp.inputs['Scale'].default_value = sc[2]
        if bump: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump[1]; bp.inputs['Distance'].default_value = .05; L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], I['Normal'])
        if noise: h = N.new('ShaderNodeHueSaturation'); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = 1 - noise; mr.inputs['To Max'].default_value = 1 + noise; L.new(nz.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], h.inputs['Value']); h.inputs['Color'].default_value = (*hexc(color), 1); L.new(h.outputs[0], I['Base Color'])
    _M[key] = m; return m
def imgmat(path, emit=0, rough=.6):
    m = bpy.data.materials.new('i'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True); b.inputs['Roughness'].default_value = rough
    if emit: L.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Specular IOR Level'].default_value = 0
    else: L.new(t.outputs[0], b.inputs['Base Color'])
    return m
def quad(w, h, m, parent=None, bend=0, n=1, **k):
    x = np.linspace(-.5, .5, n + 1); v = [[a * w, b * h, bend * (a * a * 4 - .5)] for b in (-.5, .5) for a in x]; o = mesh(v, [[i, i + 1, i + n + 2, i + n + 1] for i in range(n)], m, parent, **k); uv = o.data.uv_layers.new(name='uv')
    for l in o.data.loops: i = l.vertex_index; uv.data[l.index].uv = (x[i % (n + 1)] + .5, float(i > n))
    return o
def hairmat(color, rough=.35, melanin=None):
    m = bpy.data.materials.new('hair'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); N.remove(b); h = N.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'; h.inputs['Color'].default_value = (*hexc(color), 1); h.inputs['Roughness'].default_value = rough; h.inputs['Radial Roughness'].default_value = .5
    if 'Random Roughness' in h.inputs: h.inputs['Random Roughness'].default_value = .2
    L.new(h.outputs[0], next(n for n in N if n.type == 'OUTPUT_MATERIAL').inputs[0]); return m
def grid_faces(r, c, wrap=True, off=0):
    i = np.arange(r - 1)[:, None]; j = np.arange(c if wrap else c - 1)[None]; k = (j + 1) % c; a = i * c + j; b = i * c + k; return np.stack([a, b, b + c, a + c], -1).reshape(-1, 4) + off
def mesh(v, f, m=None, parent=None, shade=True, cols=None, **k):
    me = bpy.data.meshes.new('m'); me.from_pydata(np.asarray(v, float).tolist(), [], [list(map(int, q)) for q in f]); me.update()
    if shade: me.shade_smooth()
    if cols is not None: setcol(me, cols)
    if m: me.materials.append(m)
    return link(bpy.data.objects.new('o', me), parent, **k)
def setcol(me, cols):
    a = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[cols, np.ones(len(cols))].astype('f').ravel())
def setv(o, v): o.data.vertices.foreach_set('co', np.asarray(v, 'f').ravel()); o.data.update()
def sphere(r=1, m=None, parent=None, seg=40, rings=24, **k):
    t = np.linspace(0, np.pi, rings); p = np.linspace(0, 2 * np.pi, seg, endpoint=False); T, P = np.meshgrid(t, p, indexing='ij'); r = np.ones(3) * r
    return mesh(np.stack([np.sin(T) * np.cos(P) * r[0], np.cos(T) * r[1], np.sin(T) * np.sin(P) * r[2]], -1).reshape(-1, 3), grid_faces(rings, seg)[:, ::-1], m, parent, **k)
def lathe(prof, m=None, parent=None, seg=48, sq=(1, 1), **k):
    p = np.linspace(0, 2 * np.pi, seg, endpoint=False); v = [[x * np.cos(a) * sq[0], y, x * np.sin(a) * sq[1]] for x, y in prof for a in p]; return mesh(v, grid_faces(len(prof), seg)[:, ::-1], m, parent, **k)
def cyl(r0, r1, h, m=None, parent=None, seg=40, bev=.03, **k):
    b = min(bev, h / 3, max(r0, r1) / 3); return lathe([(0, -h / 2), (r0 - b, -h / 2), (r0 - b * .3, -h / 2 + b * .3), (r0, -h / 2 + b), (r1, h / 2 - b), (r1 - b * .3, h / 2 - b * .3), (r1 - b, h / 2), (0, h / 2)], m, parent, seg, **k)
def spline(p, n):
    p = np.asarray(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); u = np.linspace(0, len(p) - 1 - 1e-9, n); i = u.astype(int); t = (u - i)[:, None]; a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)
def tubev(P, R, seg=16, flat=1, up=(0, 0, 1)):
    P = np.asarray(P, float); R = np.broadcast_to(R, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; U = np.asarray(up, float); S = np.cross(T, U); bad = np.linalg.norm(S, axis=1) < 1e-3; S[bad] = np.cross(T[bad], [1, 0, 0]); S /= np.linalg.norm(S, axis=1, keepdims=True); Q = np.cross(S, T); a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = P[:, None] + R[:, None, None] * (np.cos(a)[None, :, None] * S[:, None] + flat * np.sin(a)[None, :, None] * Q[:, None]); return v.reshape(-1, 3)
def tube(P, R, m=None, parent=None, seg=16, flat=1, up=(0, 0, 1), n=None, **k):
    R0 = np.atleast_1d(np.asarray(R, float)); P = spline(P, n) if n else np.asarray(P, float); R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(R0)), R0) if len(R0) > 1 else np.full(len(P), R0[0]); d0, d1 = P[0] - P[1], P[-1] - P[-2]; d0 /= np.linalg.norm(d0); d1 /= np.linalg.norm(d1)
    P2 = np.vstack([P[0] + d0 * R[0] * .95, P[0] + d0 * R[0] * .6, P, P[-1] + d1 * R[-1] * .6, P[-1] + d1 * R[-1] * .95]); R2 = np.r_[R[0] * .2, R[0] * .75, R, R[-1] * .75, R[-1] * .2]; return mesh(tubev(P2, R2, seg, flat, up), grid_faces(len(P2), seg), m, parent, **k)
def rbox(w, h, d, m=None, parent=None, r=.06, seg=4, **k):
    r = min(r, w / 2.01, h / 2.01, d / 2.01); import bmesh; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=r, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.shade_smooth()
    if m: me.materials.append(m)
    o = link(bpy.data.objects.new('b', me), parent, **k); wn = o.modifiers.new('w', 'WEIGHTED_NORMAL'); wn.keep_sharp = False; return o
def blend(parts, m, parent=None, voxel=.02, sm=8, **k):
    """Melt overlapping meshes into one soft sculpted form (voxel remesh + smoothing)."""
    for p in parts: p.parent = None; p.matrix_world = p.matrix_basis
    bpy.context.view_layer.update(); V, F, n = [], [], 0
    for p in parts:
        me = p.data; v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); M = np.array(p.matrix_world); V.append(v @ M[:3, :3].T + M[:3, 3]); F += [[i + n for i in q.vertices] for q in me.polygons]; n += len(v); bpy.data.objects.remove(p)
    o = mesh(np.vstack(V), F, m); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True; s = o.modifiers.new('s', 'CORRECTIVE_SMOOTH' if 0 else 'SMOOTH'); s.iterations = sm; s.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.shade_smooth()
    if m and not me.materials: me.materials.append(m)
    return link(bpy.data.objects.new('bl', me), parent, **k)
class Strands:
    def __init__(s, n, k, m, parent, r=.009, tip=.35):
        s.d = bpy.data.hair_curves.new('h'); s.d.add_curves([k] * n); s.d.materials.append(m); s.o = link(bpy.data.objects.new('h', s.d), parent); s.n, s.k = n, k; a = s.d.attributes.get('radius') or s.d.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.tile(lerp(r, r * tip, np.linspace(0, 1, k) ** 2), n).astype('f'))
    def set(s, P): s.d.attributes['position'].data.foreach_set('vector', np.asarray(P, 'f').ravel()); s.d.update_tag()
def area(loc, target, size, power, color='#fff', parent=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = hexc(color); o = bpy.data.objects.new('a', l); bpy.context.scene.collection.objects.link(o); p = Vector((loc[0], -loc[2], loc[1])); q = Vector((target[0], -target[2], target[1])); o.location = p; o.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); return o
class Cam:
    def fov(s, d): s.c.angle = math.radians(d)
    def __init__(s, fov=26): s.c = bpy.data.cameras.new('c'); s.c.sensor_fit = 'VERTICAL'; s.c.angle = math.radians(fov); s.o = bpy.data.objects.new('c', s.c); bpy.context.scene.collection.objects.link(s.o); bpy.context.scene.camera = s.o
    def look(s, p, q, roll=0): a = Vector((p[0], -p[2], p[1])); b = Vector((q[0], -q[2], q[1])); s.o.location = a; s.o.rotation_euler = ((b - a).to_track_quat('-Z', 'Y') @ Quaternion((0, 0, 1), roll)).to_euler()
def setup(w=720, h=1280, spp=32, bg='#FFE9CF', bgk=.35, threads=0):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.blur_glossy = 1
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.use_persistent_data = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.compression = 15
    if threads: s.render.threads_mode = 'FIXED'; s.render.threads = threads
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.cycles.use_light_tree = False
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; b = wd.node_tree.nodes['Background']; b.inputs[0].default_value = (*hexc(bg), 1); b.inputs[1].default_value = bgk; return s
def render(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
