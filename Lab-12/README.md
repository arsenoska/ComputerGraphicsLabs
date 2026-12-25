# Lab 12 – Physically Based Rendering (PBR)

An interactive 3D desk demonstrating how different materials
respond to light through physically based rendering, texture maps
and environment reflections.

## Preview

### Wood Material

![Wood Material](screenshots/01_wood.png)

### Metal Material

![Metal Material](screenshots/02_metal.png)

### Glass Material

![Glass Material](screenshots/03_glass.png)

## Key Concepts

| Concept | Application |
|---------|-------------|
| Physically Based Rendering (PBR) | Simulating how real-world materials interact with light. |
| MeshStandardMaterial | Creating physically based wood and metal surfaces. |
| MeshPhysicalMaterial | Simulating glass using advanced optical properties. |
| Color Map | Defining the base color and pattern of a material. |
| Roughness Map | Controlling the sharpness of surface reflections. |
| Metalness Map | Determining which areas of a surface behave like metal. |
| Normal Map | Simulating fine surface details without additional geometry. |
| Ambient Occlusion Map | Darkening recessed areas where less ambient light reaches the surface. |
| Texture Wrapping | Repeating textures across a surface. |
| Environment Mapping | Simulating lighting and reflections from the surrounding environment. |
| Transmission | Controlling how much light passes through a material. |
| Thickness | Simulating the distance light travels through a material. |
| Tone Mapping | Converting high-intensity lighting into displayable colors. |

## Material Comparison

| Property | Wood | Metal | Glass |
|----------|------|-------|-------|
| Color Map | Yes | Yes | No |
| Roughness Map | Yes | Yes | No |
| Metalness Map | No | Yes | No |
| Normal Map | Yes | Yes | No |
| Ambient Occlusion Map | Yes | No | No |
| Transmission | No | No | Yes |
| Environment Lighting | Yes | Yes | Yes |

## Controls

| Control | Action |
|---------|--------|
| 1 | Apply metal material |
| 2 | Apply wood material |
| 3 | Apply glass material |
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)