# Lab 9 and 10 – Lighting, Shading and Color Management

Two laboratory exercises exploring how light sources, shading
techniques and color management influence the appearance of
objects in a 3D environment.

---

## Lab 9 – Lighting and Shading

A 3D scene demonstrating how different light sources and shading
models affect surface appearance, reflections and shadows.

### Preview

![Lighting and Shading](screenshots/01_lighting_shading.png)

### Key Concepts

| Concept | Application |
|---------|-------------|
| Ambient Light | Providing uniform illumination across the entire scene. |
| Directional Light | Simulating a distant light source with parallel rays, such as sunlight. |
| Point Light | Emitting light in all directions from a single position. |
| Spot Light | Illuminating a specific area using a cone-shaped light beam. |
| Flat Shading | Giving each face a uniform surface normal to create a faceted appearance. |
| Lambert Shading | Simulating diffuse lighting on matte surfaces. |
| Phong Shading | Creating shiny surfaces with visible specular highlights. |
| Specular Highlights | Representing bright reflections of light on a surface. |
| Shadow Mapping | Determining which surfaces are blocked from a light source. |
| Light Helpers | Visualizing the position and direction of light sources. |

---

## Lab 10 – Color Spaces and Tone Mapping

A side-by-side comparison of the same 3D scene rendered using
different color spaces, tone mapping techniques and exposure settings.

### Preview

![Color Space Comparison](screenshots/02_color_spaces.png)

### Key Concepts

| Concept | Application |
|---------|-------------|
| Color Space | Defining how numerical values represent colors. |
| sRGB Color Space | Encoding colors for display on standard monitors. |
| Linear Color Space | Representing color values proportionally to light intensity. |
| Tone Mapping | Converting a wide range of light intensities into displayable colors. |
| Reinhard Tone Mapping | Compressing bright areas to preserve visible details. |
| ACES Filmic Tone Mapping | Creating a cinematic appearance with controlled highlights and contrast. |
| Exposure | Adjusting the overall brightness of the rendered scene. |
| Multiple Renderers | Displaying the same scene side by side with different rendering settings. |

---

## Running the Exercises

To switch between the exercises, update the script reference
inside `index.html`.

**Lab 9**

```html
<script type="module" src="lab9.js"></script>
```

**Lab 10**

```html
<script type="module" src="lab10.js"></script>
```

## Controls

| Control | Action |
|---------|--------|
| Left click + drag | Rotate camera |
| Right click + drag | Pan camera |
| Scroll wheel | Zoom in and out |

---

[← Back to Computer Graphics Labs](../README.md)