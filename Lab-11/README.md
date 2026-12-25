# Lab 11 – Texture and UV Mapping

Three interactive exercises demonstrating how textures and surface
details are applied to 3D objects using texture mapping, normal
mapping and custom UV coordinates.

## Preview

### Texture Mapping

![Texture Mapping](screenshots/01_texture_mapping.png)

### Normal Mapping

![Normal Mapping](screenshots/02_normal_mapping.png)

### UV Mapping

![UV Mapping](screenshots/03_uv_mapping.png)

## Key Concepts

| Concept | Application |
|---------|-------------|
| Texture Mapping | Applying a 2D image to the surface of a 3D object. |
| TextureLoader | Loading external images to use as textures. |
| Color Map | Defining the visible colors and patterns of a surface. |
| Normal Mapping | Simulating surface details without increasing the number of vertices. |
| Normal Scale | Controlling the intensity of the simulated surface relief. |
| UV Coordinates | Determining which part of a 2D texture appears on a 3D surface. |
| UV Unwrapping | Representing the faces of a 3D object on a flat image. |
| Buffer Attributes | Storing custom UV coordinates for individual vertices. |
| Texture Filtering | Improving texture clarity when viewed from different angles. |

## UV Mapping Implementation

Each face of the dice is manually assigned a specific region of
a single unwrapped texture.

| Property | Value |
|----------|-------|
| Cube faces | 6 |
| Vertices per face | 4 |
| UV components per vertex | 2 |
| Total UV coordinate pairs | 24 |
| Total UV values | 48 |

## Controls

| Control | Action |
|---------|--------|
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera, where enabled |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)