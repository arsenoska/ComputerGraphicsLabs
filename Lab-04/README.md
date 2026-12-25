# Lab 4 – Articulated Objects

An interactive 3D robotic arm demonstrating how connected objects
can move independently while maintaining their hierarchical
relationships.

## Preview

![Robotic Arm](screenshots/01_robotic_arm.png)

## Key Concepts

| Concept | Application |
|---------|-------------|
| Articulated Objects | Creating a structure composed of multiple movable parts connected by joints. |
| Object Grouping | Combining related 3D objects using THREE.Group. |
| Hierarchical Transformations | Moving connected parts together when a parent joint rotates. |
| Parent-Child Relationships | Connecting the shoulder, elbow, wrist and fingers into a single structure. |
| Pivot Points | Defining the points around which individual joints rotate. |
| Local Coordinate System | Positioning each arm component relative to its parent joint. |
| Geometric Primitives | Combining boxes, cylinders and spheres to construct the robotic arm. |
| Keyboard Interaction | Controlling individual joints through keyboard events. |

## Controls

| Control | Action |
|---------|--------|
| Q / A | Rotate the shoulder |
| W / S | Rotate the elbow |
| E / D | Rotate the wrist |
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)