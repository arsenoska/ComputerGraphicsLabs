# Lab 8 – Depth Buffer and Clipping Planes

An interactive demonstration of how depth information determines
object visibility and how camera clipping planes affect rendering
precision in a 3D scene.

## Preview

| Normal Rendering | Depth Visualization |
|:---:|:---:|
| ![Normal Rendering](screenshots/01_normal_rendering.png) | ![Depth Visualization](screenshots/02_depth_visualization.png) |

## Key Concepts

| Concept | Application |
|---------|-------------|
| Depth Buffer (Z-Buffer) | Storing depth information for each pixel to determine which surfaces are visible. |
| Depth Testing | Comparing depth values to prevent distant surfaces from appearing in front of closer ones. |
| Near Clipping Plane | Defining the closest visible distance from the camera. |
| Far Clipping Plane | Defining the farthest visible distance from the camera. |
| Depth Precision | Determining how accurately the renderer distinguishes between surfaces at similar distances. |
| Z-Fighting | Observing visual flickering when two surfaces have nearly identical depth values. |
| MeshDepthMaterial | Representing depth through grayscale values, with closer surfaces appearing lighter and distant surfaces darker. |
| GUI Controls | Adjusting clipping planes and switching between rendering modes in real time. |

## Controls

| Control | Action |
|---------|--------|
| Depth Mode | Enable or disable depth visualization |
| Near slider | Adjust the near clipping plane |
| Far slider | Adjust the far clipping plane |
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)