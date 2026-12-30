# Lab 13 – Animations

Three interactive exercises demonstrating frame-based animation,
imported character animation and time-based animation in Three.js.

## Preview

### Object Animation

![Object Animation](screenshots/01_object_animation.png)

### FBX Animation

![FBX Animation](screenshots/02_fbx_animation.png)

### Time-Based Animation

![Time-Based Animation](screenshots/03_time_based_animation.png)

## Key Concepts

| Concept | Application |
|---------|-------------|
| Animation Loop | Continuously updating and rendering the scene using requestAnimationFrame. |
| Frame-Based Animation | Updating object transformations by a fixed amount per frame. |
| Rotation | Rotating geometric objects around their axes. |
| Oscillation | Creating repeated movement using sine functions. |
| FBXLoader | Importing 3D models with embedded animations. |
| AnimationMixer | Managing and updating imported animations. |
| AnimationClip | Representing a predefined animation sequence. |
| Timer | Measuring elapsed time between animation frames. |
| Delta Time | Calculating movement based on elapsed time rather than frame count. |
| Time-Based Animation | Maintaining consistent animation speed across different frame rates. |
| Orbital Motion | Calculating circular movement using sine and cosine functions. |

## Animation Comparison

| Frame-Based | Time-Based |
|-------------|------------|
| Depends on frame count. | Depends on elapsed time. |
| Speed varies with frame rate. | Speed remains consistent across frame rates. |
| Uses fixed transformation increments. | Uses delta time to calculate increments. |

## Controls

| Control | Action |
|---------|--------|
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

## Credits

Adapted from an implementation shared by a classmate, with
modifications to materials, lighting, navigation, camera controls
and code documentation.

---

[← Back to Computer Graphics Labs](../README.md)