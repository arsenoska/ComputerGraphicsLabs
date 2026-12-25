# Lab 5 – Custom Geometry and Meshes

A 3D crystal constructed manually using six vertices and eight
triangular faces, demonstrating how geometry and vertex normals
influence the appearance of a 3D object.

## Preview

| Smooth Shading | Flat Shading |
|:---:|:---:|
| ![Smooth Shading](screenshots/01_smooth_shading.png) | ![Flat Shading](screenshots/02_flat_shading.png) |

## Key Concepts

| Concept | Application |
|---------|-------------|
| BufferGeometry | Creating custom 3D shapes by manually defining vertices and faces. |
| Vertices | Defining individual points in 3D space using X, Y and Z coordinates. |
| Triangular Faces | Connecting three vertices to form a surface. |
| Indexed Geometry | Reusing shared vertices across multiple triangular faces. |
| Non-Indexed Geometry | Storing separate vertices for each triangle. |
| Vertex Normals | Determining how light interacts with the surface of an object. |
| Smooth Shading | Averaging vertex normals across adjacent faces to create smooth transitions. |
| Flat Shading | Giving each triangular face a distinct surface normal and appearance. |
| Vertex Winding Order | Determining which side of a triangle is considered its front face. |

## Controls

| Control | Action |
|---------|--------|
| F | Switch between smooth and flat shading |
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)