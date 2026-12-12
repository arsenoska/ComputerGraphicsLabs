
# Let It Glow — Model Sources and Implementation

**Course:** Computer Graphics  
**Assignment:** Assignment 1  
**Student:** Mirjana Arsenoska  

## 1. Project Overview

Let It Glow is a 3D Christmas-themed mountain chalet created using Three.js. The environment combines imported 3D models, custom geometry, PBR textures, animated elements and lighting to create a warm and cozy winter interior.

The project demonstrates 3D transformations, model loading, material customization, texture mapping, animation, lighting and post-processing techniques.

## 2. 3D Models

The following external 3D models are used in the scene. All models are imported in GLB format using Three.js GLTFLoader.

| Model | Author | Source | License | Link |
|---|---|---|---|---|
| Stone Fireplace with Wooden Mantel | Not specified | VibeAssets | CC0 | [View model](https://vibeassets.io/a/bg43spfi4r) |
| Fireplace Animated | tamminen | Sketchfab | CC BY | [View model](https://sketchfab.com/3d-models/fireplace-animated-1719cc7af35048259146ca50e90dc8c3) |
| Christmas Tree | Erwin's Studio | Fab | Not specified | [View model](https://www.fab.com/listings/aa4114bd-4640-4e31-b52e-d2726b6c7363) |
| Mid-Century Upholstered Wood Chair | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/seating/chair/an-upholstered-armless-side-chair-with-a-vo4o7b/) |
| Fluted Wood Pedestal Dining Table | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/tables/dining-table/a-round-dining-table-with-a-thick-8opjv9/) |
| Rounded Modular Sectional Sofa | FurniMesh | FurniMesh | To be verified | [View model](INSERT_LINK_HERE) |
| Contemporary Textured Jute Area Rug, tan | Amazon.com (Amazon Berkeley Objects) | CodePawl | CC BY 4.0 | [View model](https://2dto3d.app/free-3d-models/rugs) |
| Reclaimed Wood Block Coffee Table | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/tables/coffee-table/a-square-coffee-table-with-a-blocklike-wvogec/) |

### 2.1. Model Organization

The downloaded models are stored in the `public/models/` directory.

| File | Purpose |
|---|---|
| `fireplace.glb` | Main stone fireplace |
| `fire.glb` | Animated fireplace flames |
| `christmas_tree.glb` | Decorated Christmas tree |
| `dining_table.glb` | Round dining table |
| `dining_chair.glb` | Dining chair cloned four times |
| `sofa.glb` | Sectional living room sofa |
| `carpet.glb` | Textured living room carpet |
| `coffee_table.glb` | Wooden block coffee table |

## 3. Textures

All external surface textures listed below were obtained from Poly Haven and are distributed under the CC0 license.

| Texture | Author | License | Application | Link |
|---|---|---|---|---|
| Rock Wall 08 | Amal Kumar | CC0 | Interior walls, fireplace platform and chimney | [View texture](https://polyhaven.com/a/rock_wall_08) |
| Wood Floor | Dimitrios Savva | CC0 | Wooden floor | [View texture](https://polyhaven.com/a/wood_floor) |
| Oak Wood Planks | Dimitrios Savva | CC0 | Sloped wooden ceiling | [View texture](https://polyhaven.com/a/oak_wood_planks) |
| Fine Grained Wood | Rob Tuytel | CC0 | Wooden beams and window frames | [View texture](https://polyhaven.com/a/fine_grained_wood) |

### 3.1. Texture Maps

The textures are applied using Physically Based Rendering (PBR) with Three.js `MeshStandardMaterial`.

- **Diffuse map:** Defines the surface color and visual appearance.
- **Normal map:** Adds surface details without increasing geometry complexity.
- **Roughness map:** Controls the roughness and reflectivity of a surface.

Separate wood textures are used for the floor, ceiling, beams and window frames to create a more realistic and visually consistent interior.

### 3.2. Texture Organization

The texture files are organized into the following directories:

- `public/textures/fireplace_stone/`
- `public/textures/wooden_floor/`
- `public/textures/wooden_ceiling/`
- `public/textures/wooden_beams/`

Each texture directory contains the corresponding diffuse, normal and roughness maps.

## 4. Original Geometry

The architectural structure and additional decorative elements were created directly in Three.js rather than imported as external models.

| Element | Geometry / Technique |
|---|---|
| Wooden floor | BoxGeometry |
| Back wall | BoxGeometry |
| Left wall and triangular upper section | Shape and ExtrudeGeometry |
| Panoramic window glass | PlaneGeometry and ShapeGeometry |
| Wooden window frames | BoxGeometry |
| Sloped wooden ceiling | BoxGeometry with rotation |
| Exposed wooden beams | BoxGeometry with rotation |
| Fireplace stone platform | BoxGeometry with adjusted UV coordinates |
| Fireplace chimney extension | BoxGeometry with modified vertices |
| Additional Christmas ornaments | SphereGeometry |
| Christmas tree light bulbs | SphereGeometry with emissive materials |
| Pillow Black | To be verified | Sketchfab | To be verified | [View model](https://sketchfab.com/3d-models/pillow-black-b1e50932b5bc496daa1f52837c844556) |
| Shapespark Low Poly Blankets Kit | Shapespark | Sketchfab | To be verified | [View model](https://sketchfab.com/3d-models/shapespark-low-poly-blankets-kit-06963f2b245143da90a0ad3fedc055c5) |
| Traditional Dark Wood Bookshelf | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/storage/bookshelf/a-large-traditional-style-wooden-bookcase-featuring-qdrbn8/) |

| Traditional Wooden Bookshelf | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/storage/bookshelf/a-large-traditional-style-wooden-bookcase-featuring-qdrbn8/) |
| Block Up/Down Wall Light | To be verified | Sketchfab | To be verified | [View model](https://sketchfab.com/3d-models/block-updown-wall-light-lamp-lampa-f349cb4ff6cc479195cd6b5ca99e77fc) |

The room dimensions are 14 × 10.5 units, with a wall height of 5 units and a roof rise of 2.5 units.

Architectural dimensions, positions and roof angles are calculated using mathematical expressions to maintain consistent proportions throughout the environment.

## 5. Model Modifications

The imported models were scaled, positioned, rotated and customized to fit the environment. Bounding boxes were used to calculate model dimensions and achieve accurate placement.

### 5.1. Fireplace

- Scaled and positioned the fireplace against the back wall.
- Adjusted the original material brightness.
- Created a custom stone platform beneath the fireplace.
- Created a chimney extension above the original model.
- Modified the chimney vertices to follow the slope of the ceiling.
- Adjusted UV coordinates to prevent texture stretching.
- Applied PBR stone textures to the platform and chimney.

### 5.2. Animated Fire

- Imported an external animated fire model using GLTFLoader.
- Extracted the flame meshes from the original model.
- Removed unnecessary walls, floor and additional effect meshes.
- Replaced the original flame material with a glowing MeshBasicMaterial.
- Applied additive blending and transparency to the flames.
- Adjusted the flame width, height, depth and position.
- Preserved the embedded animation using AnimationMixer.
- Animated the fireplace point light using sine functions to simulate natural flickering.

### 5.3. Christmas Tree

- Proportionally scaled the tree to fit the room.
- Positioned the tree in the corner between the panoramic windows.
- Created additional red and burgundy ornaments using SphereGeometry.
- Distributed the ornaments around the tree using trigonometric calculations.
- Created small golden light bulbs using emissive materials.
- Added warm point lights to illuminate nearby branches.

### 5.4. Dining Table and Chairs

- Scaled and positioned the dining table near the panoramic windows.
- Loaded the dining chair model once and cloned it four times.
- Proportionally scaled the chairs to fit the dining table.
- Calculated chair positions using sine and cosine functions.
- Rotated each chair to face the center of the table.
- Adjusted the chair material color to achieve a cream appearance while preserving the original textures.

### 5.5. Sectional Sofa

- Proportionally scaled the sofa to fit the living area.
- Positioned the sofa along the left wall.
- Rotated the sofa by 90 degrees to face the interior.
- Adjusted the material color to complement the neutral cream interior palette.
- Preserved the original model geometry and textures.

### 5.6. Carpet

- Imported a lightweight jute carpet model using GLTFLoader.
- Enabled MeshoptDecoder to support the compressed GLB format.
- Adjusted the carpet width, length and thickness independently.
- Modified the material color to achieve a neutral beige appearance.
- Preserved the original woven texture.
- Adjusted the material roughness and metalness.
- Positioned the carpet underneath the living area.
- Replaced the previous high-poly carpet with a lightweight model to improve performance.

### 5.7. Coffee Table

- Imported the wooden block coffee table using GLTFLoader.
- Adjusted the model width, height and depth.
- Positioned the table on the carpet in front of the sofa.
- Modified the material color to achieve a neutral walnut appearance.
- Reduced the reddish undertone while preserving the original wood texture.
- Adjusted the material roughness and metalness.

## 6. Materials and Texture Mapping

The interior materials are designed to create a rustic mountain chalet appearance with natural wood, stone and neutral fabric surfaces.

The following material and texture mapping techniques are used:

- Physically based materials using MeshStandardMaterial.
- Diffuse, normal and roughness texture maps.
- Independent texture repetition for different surfaces.
- RepeatWrapping for seamless texture tiling.
- Anisotropic filtering for improved texture quality.
- Custom UV coordinates for the fireplace platform and chimney.
- Material color adjustments for imported models.
- Transparent materials for panoramic window glass.
- Emissive materials for Christmas tree lights.
- Additive blending for animated flames.

## 7. Lighting and Post-Processing

The lighting combines warm interior illumination with cooler directional lighting to create a cozy winter atmosphere.

### 7.1. Lighting

- **AmbientLight:** Provides soft illumination throughout the interior.
- **DirectionalLight:** Simulates cool moonlight entering through the panoramic windows.
- **PointLight:** Illuminates the fireplace, living area, dining area and Christmas tree.
- **Emissive materials:** Create glowing Christmas tree light bulbs.
- **Animated light intensity:** Simulates the natural flickering of the fireplace.

### 7.2. Post-Processing

- **EffectComposer:** Manages the post-processing pipeline.
- **RenderPass:** Renders the original 3D scene.
- **UnrealBloomPass:** Creates a soft glow around the flames and illuminated decorations.
- **OutputPass:** Produces the final rendered image.
- **ACES Filmic Tone Mapping:** Balances bright highlights and darker surfaces.
- **sRGB Color Space:** Ensures appropriate color representation.

## 8. Camera and Interaction

- A PerspectiveCamera is used to display the 3D environment.
- OrbitControls allow the user to rotate, zoom and explore the room.
- Camera damping provides smoother movement.
- The front half of the roof is left open to provide a clear view of the interior.
- The camera and renderer automatically adjust when the browser window is resized.

## 9. Performance and Code Organization

Several techniques are used to improve performance and maintain readable code:

- Reusable functions for model loading, texture loading and mesh creation.
- Bounding box calculations for consistent model scaling and positioning.
- Shared geometries and materials for repeated decorative elements.
- Cloning the dining chair model instead of loading it four separate times.
- MeshoptDecoder for compressed model loading.
- Removal of unnecessary meshes from the animated fire model.
- Replacement of the high-poly carpet with a lightweight alternative.
- Limited use of point lights to reduce rendering complexity.
- Organized code sections and meaningful comments.

## 10. Technologies Used

- Three.js
- JavaScript
- WebGL
- Vite
- GLTFLoader
- MeshoptDecoder
- OrbitControls
- AnimationMixer
- EffectComposer
- UnrealBloomPass
- Physically Based Rendering (PBR)

## 11. Asset Attribution and Licensing

All external assets are credited to their respective creators and platforms.

Poly Haven textures are distributed under the CC0 license. Creative Commons Attribution models are credited to their original creators, with modifications documented in this file.

The architectural structure, additional decorations, scene composition, model transformations, material adjustments, lighting configuration and animation implementation were developed as part of this Computer Graphics assignment.

Assets with unspecified or unverified licenses require further verification before public distribution of the project.
