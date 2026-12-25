# Lab 7 – Raycasting and Object Interaction

An interactive 3D scene that allows users to select, highlight
and reposition objects using mouse interactions and raycasting.

## Preview

![Object Interaction](screenshots/01_object_interaction.png)

## Key Concepts

| Concept | Application |
|---------|-------------|
| Raycasting | Casting an invisible ray from the camera through the mouse position to detect objects. |
| Normalized Device Coordinates (NDC) | Converting mouse coordinates into values between -1 and 1 for raycasting. |
| Ray Intersection | Identifying where a ray intersects a 3D object or surface. |
| Object Picking | Selecting a specific object within the 3D scene. |
| Hover Highlighting | Providing visual feedback when the cursor moves over an object. |
| Object Dragging | Moving selected objects along a horizontal plane. |
| Drag Offset | Preventing objects from jumping to the cursor position when dragging begins. |
| Event Handling | Responding to mouse movement, selection and release. |
| GUI Controls | Enabling hover effects and resetting objects to their initial positions. |

## Controls

| Control | Action |
|---------|--------|
| Mouse hover | Highlight an object |
| Left click | Select an object |
| Left click + drag on object | Move the selected object |
| Left click + drag on empty space | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |
| GUI controls | Toggle hover highlighting and reset positions |

---

[← Back to Computer Graphics Labs](../README.md)