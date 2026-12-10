"""
Builds a stylized low-poly robot in Blender and exports it as a .glb for Three.js.

Run headless:
  blender --background --python make_robot.py -- <out_dir>

Outputs:
  <out_dir>/robot.glb          the model (meters, origin at the feet, faces +Z in Three.js)
  <out_dir>/robot_preview.png  a studio render for the asset sheet
"""
import bpy
import math
import os
import sys
from mathutils import Vector

argv = sys.argv
out_dir = argv[argv.index("--") + 1] if "--" in argv else os.path.dirname(__file__)
os.makedirs(out_dir, exist_ok=True)

# ---------------------------------------------------------------- reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------------------------------------------------------------- materials
def mat(name, color, metallic=0.0, roughness=0.5, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    return m


TEAL = mat("Teal", (0.05, 0.45, 0.42), metallic=0.2, roughness=0.35)
CREAM = mat("Cream", (0.85, 0.80, 0.70), roughness=0.45)
DARK = mat("Visor", (0.015, 0.02, 0.03), metallic=0.1, roughness=0.12)
STEEL = mat("Steel", (0.55, 0.57, 0.60), metallic=0.9, roughness=0.3)
ORANGE = mat("Orange", (0.95, 0.35, 0.05), roughness=0.4)
GLOW = mat("Glow", (0.2, 0.9, 1.0), emission=(0.2, 0.9, 1.0), strength=6.0)
GLOW_O = mat("GlowOrange", (1.0, 0.5, 0.1), emission=(1.0, 0.45, 0.05), strength=5.0)


# ---------------------------------------------------------------- helpers
def finish(obj, material, name, smooth_angle=35):
    obj.name = name
    obj.data.materials.clear()
    obj.data.materials.append(material)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth_angle))
    except Exception:
        bpy.ops.object.shade_smooth()
    return obj


def rounded_box(name, size, loc, material, bevel=0.1, segments=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width = bevel
    b.segments = segments
    b.limit_method = "NONE"
    return finish(o, material, name)


def soft_blob(name, size, loc, material, levels=2):
    """Cube + subdivision surface = soft, pillowy organic shape (hard to do in code)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    s = o.modifiers.new("Subsurf", "SUBSURF")
    s.levels = levels
    s.render_levels = levels
    return finish(o, material, name, smooth_angle=80)


def cylinder(name, r, depth, loc, material, rot=(0, 0, 0), verts=24, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    if bevel:
        b = o.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
        b.limit_method = "ANGLE"
    return finish(o, material, name)


def sphere(name, r, loc, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.active_object
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, material, name, smooth_angle=89)


def boolean_cut(target, cutter):
    m = target.modifiers.new("Cut", "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.object = cutter
    m.solver = "EXACT"
    # Bevel must run after the boolean so the cut edges get softened too
    bevels = [x for x in target.modifiers if x.type == "BEVEL"]
    for bv in bevels:
        bpy.context.view_layer.objects.active = target
        bpy.ops.object.modifier_move_to_index(modifier=bv.name, index=len(target.modifiers) - 1)
    cutter.hide_render = True
    cutter.hide_viewport = True


# Blender is Z-up. glTF export converts to Y-up automatically; robot faces -Y here,
# which becomes +Z (towards the default Three.js camera) after export.
parts = []

# ---------------------------------------------------------------- legs and feet
for side in (-1, 1):
    x = 0.22 * side
    parts.append(cylinder(f"Leg_{side}", 0.09, 0.35, (x, 0, 0.32), STEEL, verts=20))
    parts.append(rounded_box(f"Foot_{side}", (0.26, 0.36, 0.14), (x, -0.04, 0.08), ORANGE, bevel=0.06))

# ---------------------------------------------------------------- body
body = rounded_box("Body", (0.78, 0.56, 0.62), (0, 0, 0.80), TEAL, bevel=0.16, segments=5)
parts.append(body)

# chest screen: a recessed panel cut with a boolean, then a glowing inset
cut = rounded_box("ChestCutter", (0.40, 0.3, 0.26), (0, -0.33, 0.84), DARK, bevel=0.05)
boolean_cut(body, cut)
parts.append(rounded_box("ChestScreen", (0.36, 0.06, 0.22), (0, -0.24, 0.84), DARK, bevel=0.04))
for i, h in enumerate((0.10, 0.16, 0.07, 0.13)):
    parts.append(rounded_box(f"Bar_{i}", (0.045, 0.02, h), (-0.105 + i * 0.07, -0.275, 0.76 + h / 2), GLOW, bevel=0.01, segments=2))

# side vents (three boolean slots per side)
for side in (-1, 1):
    for k in range(3):
        c = rounded_box(f"Vent_{side}_{k}", (0.2, 0.22, 0.035), (0.39 * side, 0, 0.72 + k * 0.08), DARK, bevel=0.015)
        boolean_cut(body, c)

# ---------------------------------------------------------------- arms
for side in (-1, 1):
    x = 0.45 * side
    parts.append(sphere(f"Shoulder_{side}", 0.11, (x, 0, 0.98), STEEL))
    arm = cylinder(f"Arm_{side}", 0.065, 0.34, (x + 0.02 * side, 0, 0.80), STEEL, rot=(0, math.radians(6 * side), 0))
    parts.append(arm)
    parts.append(soft_blob(f"Hand_{side}", (0.17, 0.17, 0.15), (x + 0.04 * side, 0, 0.60), ORANGE))

# ---------------------------------------------------------------- neck and head
parts.append(cylinder("Neck", 0.09, 0.16, (0, 0, 1.18), STEEL, verts=20))
head = rounded_box("Head", (0.80, 0.58, 0.52), (0, 0, 1.50), CREAM, bevel=0.17, segments=5)
parts.append(head)
parts.append(rounded_box("Visor", (0.60, 0.14, 0.30), (0, -0.25, 1.51), DARK, bevel=0.07, segments=4))
for side in (-1, 1):
    parts.append(sphere(f"Eye_{side}", 0.065, (0.13 * side, -0.31, 1.52), GLOW, scale=(1, 0.5, 1.25)))
    parts.append(cylinder(f"Ear_{side}", 0.11, 0.08, (0.41 * side, 0, 1.50), ORANGE, rot=(0, math.radians(90), 0), bevel=0.02))

# antenna
parts.append(cylinder("Antenna", 0.018, 0.28, (0, 0, 1.88), STEEL, verts=12))
parts.append(sphere("AntennaTip", 0.055, (0, 0, 2.04), GLOW_O))

# ---------------------------------------------------------------- simple idle animation
# head bob + antenna glow pulse, stored as an action the game can play ("Idle")
root = bpy.data.objects.new("Robot", None)
scene.collection.objects.link(root)
for p in parts:
    p.parent = root

upper = [p for p in parts if p.name.startswith(("Neck", "Head", "Visor", "Eye", "Ear", "Antenna"))]
pivot = bpy.data.objects.new("HeadPivot", None)
pivot.location = (0, 0, 1.18)
scene.collection.objects.link(pivot)
pivot.parent = root
bpy.context.view_layer.update()  # pivot's world matrix must be current before re-parenting
for p in upper:
    mw = p.matrix_world.copy()
    p.parent = pivot
    p.matrix_world = mw

scene.frame_start, scene.frame_end = 1, 48
scene.render.fps = 24
for f, z, tilt in ((1, 0.0, 0), (12, 0.03, 4), (24, 0.0, 0), (36, 0.03, -4), (48, 0.0, 0)):
    pivot.location.z = 1.18 + z
    pivot.rotation_euler = (0, math.radians(tilt), 0)
    pivot.keyframe_insert("location", frame=f)
    pivot.keyframe_insert("rotation_euler", frame=f)
if pivot.animation_data and pivot.animation_data.action:
    pivot.animation_data.action.name = "Idle"

# ---------------------------------------------------------------- export (before adding studio stuff)
glb_path = os.path.join(out_dir, "robot.glb")
bpy.ops.object.select_all(action="DESELECT")
for o in [root, pivot, *parts]:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=glb_path,
    export_format="GLB",
    use_selection=True,
    export_apply=True,       # bake bevel / subsurf / boolean modifiers into the mesh
    export_animations=True,
    export_yup=True,
)
print("EXPORTED", glb_path)

# ---------------------------------------------------------------- studio render for the preview sheet
scene.frame_set(1)
bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
floor = bpy.context.active_object
floor.data.materials.append(mat("Floor", (0.75, 0.78, 0.82), roughness=0.8))
cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 60
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
cam.location = (2.6, -4.2, 2.1)
direction = Vector((0, 0, 1.05)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.camera = cam


def light(name, kind, energy, loc, size=1.0, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color
    if hasattr(ld, "size"):
        ld.size = size
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    d = Vector((0, 0, 1)) - lo.location
    lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(lo)


light("Key", "AREA", 450, (3, -3, 4), size=3)
light("Fill", "AREA", 150, (-4, -2, 2), size=4, color=(0.8, 0.9, 1.0))
light("Rim", "AREA", 300, (0, 4, 3), size=2)

world = bpy.data.worlds.new("World")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.6, 0.65, 0.72, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4
scene.world = world

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 64
scene.cycles.use_denoising = True
scene.render.resolution_x = 900
scene.render.resolution_y = 900
scene.render.filepath = os.path.join(out_dir, "robot_preview.png")
bpy.ops.render.render(write_still=True)
print("RENDERED", scene.render.filepath)
