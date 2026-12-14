# Let It Glow — Model Sources

**Student:** Mirjana Arsenoska  
**Course:** Computer Graphics  
**Assignment:** Assignment 1  
**Project:** Let It Glow  

## 1. Project Description

Let It Glow is an interactive 3D winter chalet developed using
Three.js. The environment combines externally sourced 3D models,
custom architectural geometry, procedural decorations, textures,
lighting and animation to create a cozy Christmas-themed interior.

## 2. External 3D Models

All imported models are stored in the `public/models/` directory
and loaded in GLB format using Three.js GLTFLoader.

| Model | File | Author / Provider | Source |
|---|---|---|---|
| Fireplace Animated | `fire.glb` | tamminen | [Sketchfab](https://sketchfab.com/3d-models/fireplace-animated-1719cc7af35048259146ca50e90dc8c3) |
| Christmas Tree | `christmas_tree.glb` | Erwin's Studio | [Fab](https://www.fab.com/listings/aa4114bd-4640-4e31-b52e-d2726b6c7363) |
| Fluted Wood Pedestal Dining Table | `dining_table.glb` | FurniMesh | [FurniMesh](https://furnimesh.com/library/tables/dining-table/a-round-dining-table-with-a-thick-8opjv9/) |
| Modern Upholstered Wood Dining Chair | `dining_chair.glb` | FurniMesh | [FurniMesh](https://furnimesh.com/library/seating/dining-chair/a-modern-upholstered-dining-armchair-featuring-a-5iaad7/) |
| Contemporary Gray Fabric Sofa | `sofa.glb` | FurniMesh | [FurniMesh](https://furnimesh.com/library/sofas/sofa/this-is-a-contemporary-deepseated-sofa-upholstered-g38e3a/) |
| Shapespark Low Poly Blankets Kit | `blanket.glb` | Shapespark | [Sketchfab](https://sketchfab.com/3d-models/shapespark-low-poly-blankets-kit-06963f2b245143da90a0ad3fedc055c5) |
| Contemporary Floral Medallion Rug | `carpet.glb` | Amazon.com (Amazon Berkeley Objects), compressed by CodePawl | [2Dto3D](https://2dto3d.app/free-3d-models/rugs#B0714MJKZW) |
| Live Edge Wood Side Table | `coffee_table.glb` | FurniMesh | [FurniMesh](https://furnimesh.com/library/tables/side-table/a-small-side-table-featuring-a-thick-muh02n/) |
| Cylindrical Up-and-Down Wall Lamp | `wall_lamp.glb` | Innerscene (provider) | [Innerscene](https://www.innerscene.com/v/1d0pMl8in3vxFFb9j4gaKj) |
| Dome - Metal Dome Pendant | `dining_lamp.glb` | Innerscene (provider) | [Innerscene](https://www.innerscene.com/v/6HUcU8UquDed8b27aL3syV) |
| Decorative Christmas Deer (Low Poly) | `reindeer.glb` | Andrey 3D | [Sketchfab](https://sketchfab.com/3d-models/decorative-christmas-deer-low-poly-ebcf214c47a84eb48abe70151249a762) |
| Gold Ribbon Bow | `bow.glb` | Mint | [Mint](https://mint.gg/free-3d-models/gold-ribbon-bow) |
| Book Stack | `books.glb` | Melisa🌸 | [Sketchfab](https://sketchfab.com/3d-models/book-stack-198d3bdc5384426b9695394a82bc3825) |
| Modern Ceramic Mug – Clean Topology – Game Ready | `mug.glb` | meldonthato2 | [Sketchfab](https://sketchfab.com/3d-models/modern-ceramic-mug-clean-topology-game-ready-43d0926318c74bf08ff4986a4bd06b34) |

## 3. Textures

The following PBR textures were obtained from Poly Haven.

| Texture | Author | Application | Source |
|---|---|---|---|
| Rock Wall 08 | Amal Kumar | Stone fireplace and chimney | [Poly Haven](https://polyhaven.com/a/rock_wall_08) |
| Wood Floor | Dimitrios Savva | Floor and ceiling | [Poly Haven](https://polyhaven.com/a/wood_floor) |
| Fine Grained Wood | Rob Tuytel | Wooden beams, mantel and shelves | [Poly Haven](https://polyhaven.com/a/fine_grained_wood) |
| Plastered Wall 03 | Rob Tuytel | Interior walls | [Poly Haven](https://polyhaven.com/a/plastered_wall_03) |

The textures include diffuse, normal and roughness maps.

Poly Haven license:
https://polyhaven.com/license

## 4. Decorative Images

| Image | Photographer | Source |
|---|---|---|
| Green Pine Trees Near Snow-Covered Mountain | Miłosz Klinowski | [Unsplash](https://unsplash.com/photos/green-pine-trees-near-snow-covered-mountain-during-daytime-M-JGtQ3OMCA) |
| A Mountain with Clouds Around It | Daniele Vian | [Unsplash](https://unsplash.com/photos/a-mountain-with-clouds-around-it-u6wyxuXf2fg) |

The photographs are applied as textures to custom picture frames.

Unsplash license:
https://unsplash.com/license

## 5. Model Transformations

The imported models were scaled, positioned, rotated and
customized to fit the environment.

The dining area contains one round dining table and four chairs.

The dining chair model is loaded once and cloned four times.
Each chair is scaled proportionally, positioned around the
table using trigonometric calculations and rotated to face
the center of the table.

The remaining furniture and decorative models are transformed
and positioned according to the architectural dimensions
of the room.

Material colors, roughness, metalness and other properties
are customized to maintain a consistent interior aesthetic.


## 6. Project Implementation

For this assignment, I wanted to create a cozy winter chalet
with a Christmas atmosphere, combining the concepts we learned
during our laboratory exercises with my own interior design ideas.

I started by setting up the scene, perspective camera, renderer
and OrbitControls, following the same approach we used during
our labs. I then created the basic structure of the room,
including the floor, walls, ceiling and windows, using
Three.js geometries.

After creating the room, I searched for ready-made 3D models
that matched the style of the environment. Since the downloaded
models had different original dimensions and orientations,
I had to adjust their scale, position and rotation to make
them fit naturally into the room.

I also applied hierarchical modeling, similar to what we
practiced in the solar system and robotic arm exercises.
Related objects were placed into groups so that their
positions and rotations could be controlled together.

Lighting was an important part of the project because I
wanted to achieve a warm and cozy atmosphere. I experimented
with different types of lights, colors, intensities, shadows
and material properties, applying the concepts from our
lighting and shading exercises.

To make the environment feel more realistic, I added wooden
and stone textures, transparent glass, glowing Christmas
lights, animated fireplace flames, flickering candles
and falling snow.

As the scene became larger, I used reusable functions to
reduce code repetition and organized the implementation
into four JavaScript files:

- `main.js` — main environment, model placement, lighting
  and rendering.
- `helpers.js` — reusable geometry, material and model
  transformation functions.
- `decorations.js` — procedural decorations.
- `snowfall.js` — snowfall creation and animation.

This allowed me to keep the main file focused on the
environment and its implementation, following the general
structure used during our laboratory exercises.

Throughout the development process, I experimented with
different arrangements, proportions, materials and lighting
settings until the individual elements formed a visually
consistent environment.


## 7. AI-Assisted Modeling and Development

Artificial intelligence (ChatGPT) was used as a supporting
tool during the development of the project.

Some decorative and architectural elements were difficult
to find as ready-made 3D models that matched the desired
dimensions, proportions, materials and overall aesthetic
of the environment.

Therefore, these elements were modeled programmatically in Three.js with the assistance of AI-generated code, which was adapted and integrated into the environment:

- Stone fireplace, chimney and wooden mantel
- Christmas presents and decorative ribbons
- Christmas wreath and evergreen foliage
- Decorative candles and lanterns
- Floating wooden shelves
- Standing decorative books
- Trailing green plant
- Firewood rack and stacked wooden logs
- Architectural elements and window frames
- Animated snowfall particle system

These elements were created programmatically rather than
downloaded as external GLB models. Their dimensions,
materials, colors and positions were adjusted to match
the overall visual style of the environment.

All externally sourced 3D models, textures and photographs
are separately credited in the corresponding sections of
this document.

## 8. Assignment Requirements

| Requirement | Implementation |
|---|---|
| Three.js environment | Interactive 3D winter chalet |
| Ready-made external models | 14 imported GLB assets |
| At least one table | One dining table and two coffee tables |
| At least four chairs | Four dining chairs |
| Chair scaling | Proportional scaling |
| Chair positioning | Calculated positions around the table |
| Chair rotation | Chairs oriented towards the table |
| Aesthetic design | Coordinated materials, warm lighting and Christmas decorations |
| Model source attribution | External assets documented above |


## 9. Asset Attribution

All external models, textures and photographs are credited
to their respective creators and providers.

The imported assets have been transformed and, where
appropriate, their materials have been modified to fit
the visual style of the environment.

All external assets are subject to their respective
original licenses and platform terms.

Relevant license references:

- Creative Commons Attribution 4.0:
  https://creativecommons.org/licenses/by/4.0/
- CC0 1.0 Universal:
  https://creativecommons.org/publicdomain/zero/1.0/
- Poly Haven License:
  https://polyhaven.com/license
- Unsplash License:
  https://unsplash.com/license

The custom architecture, procedural decorations, scene
composition, transformations, lighting, animation and
interactive camera implementation were developed as part
of this Computer Graphics assignment, with AI assistance
as described in Section 7.
