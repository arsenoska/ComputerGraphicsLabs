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
| Fireplace Animated | tamminen | Sketchfab | CC BY | [View model](https://sketchfab.com/3d-models/fireplace-animated-1719cc7af35048259146ca50e90dc8c3) |
| Christmas Tree | Erwin's Studio | Fab | Not specified | [View model](https://www.fab.com/listings/aa4114bd-4640-4e31-b52e-d2726b6c7363) |
| Mid-Century Upholstered Wood Chair | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/seating/chair/an-upholstered-armless-side-chair-with-a-vo4o7b/) |
| Fluted Wood Pedestal Dining Table | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/tables/dining-table/a-round-dining-table-with-a-thick-8opjv9/) |
| Straight Upholstered Sofa | To be verified | To be verified | To be verified | Source link pending |
| Contemporary Textured Jute Area Rug, Tan | Amazon.com (Amazon Berkeley Objects) | CodePawl | CC BY 4.0 | [View model](https://2dto3d.app/free-3d-models/rugs) |
| Live Edge Wood Side Table | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/tables/side-table/a-small-side-table-featuring-a-thick-muh02n/) |
| Cylindrical Up-and-Down Wall Lamp | To be verified | Innerscene | To be verified | [View model](https://www.innerscene.com/v/1d0pMl8in3vxFFb9j4gaKj) |

### 2.1. Model Organization

The downloaded models are stored in the `public/models/` directory.

| File | Purpose |
|---|---|
| `fire.glb` | Animated fireplace flames |
| `christmas_tree.glb` | Decorated Christmas tree |
| `dining_table.glb` | Round dining table |
| `dining_chair.glb` | Dining chair cloned four times |
| `sofa.glb` | Living room sofa |
| `carpet.glb` | Textured living room carpet |
| `coffee_table.glb` | Wooden block coffee table |
| `wall_lamp.glb` | Wall lamp cloned twice |

## 3. Textures and Images

### 3.1. Surface Textures

The external surface textures were obtained from Poly Haven and are distributed under the CC0 license.

| Texture | Author | License | Application | Link |
|---|---|---|---|---|
| Rock Wall 08 | Amal Kumar | CC0 | Fireplace, hearth, firebox and chimney | [View texture](https://polyhaven.com/a/rock_wall_08) |
| Wood Floor | Dimitrios Savva | CC0 | Wooden floor and ceiling | [View texture](https://polyhaven.com/a/wood_floor) |
| Fine Grained Wood | Rob Tuytel | CC0 | Wooden beams, mantel and fireplace logs | [View texture](https://polyhaven.com/a/fine_grained_wood) |
| Plastered Wall 03 | To be verified | CC0 | Interior walls | [View texture](https://polyhaven.com/a/plastered_wall_03) |

### 3.2. Decorative Images

The mountain photographs are applied as textures to custom framed pictures.

| Image | Author | Source | License | Link |
|---|---|---|---|---|
| Mountain Landscape | Slava Taukachou | Unsplash | Unsplash License | [View image](https://unsplash.com/photos/a-black-and-white-photo-of-trees-and-a-mountain-sgfQWjvGHHo) |
| Misty Mountain Forest | Ulad Sipaila | Unsplash | Unsplash License | [View image](https://unsplash.com/photos/misty-evergreen-forest-with-jagged-mountain-peaks-in-background-a62mVbQgD6w) |

### 3.3. Texture Maps

The surface textures are applied using Physically Based Rendering (PBR) with Three.js MeshStandardMaterial.

- **Diffuse map:** Defines the surface color and appearance.
- **Normal map:** Adds surface details without increasing geometry complexity.
- **Roughness map:** Controls surface roughness and reflectivity.

### 3.4. Texture Organization

The texture files are organized into the following directories:

- `public/textures/fireplace_stone/`
- `public/textures/wooden_floor/`
- `public/textures/wooden_beams/`
- `public/textures/plastered_wall/`
- `public/textures/wall_art/`

The surface texture directories contain diffuse, normal and roughness maps. The wall art directory contains two decorative photographs.

## 4. Original Geometry

The architectural structure and several decorative elements were created directly in Three.js.

| Element | Geometry / Technique |
|---|---|
| Wooden floor | BoxGeometry |
| Back wall | BoxGeometry |
| Left wall | Shape and ExtrudeGeometry |
| Panoramic window glass | PlaneGeometry and ShapeGeometry |
| Metal window frames | BoxGeometry |
| Sloped wooden ceiling | BoxGeometry with rotation |
| Exposed wooden beams | BoxGeometry with rotation |
| Fireplace hearth and pillars | BoxGeometry with adjusted UV coordinates |
| Fireplace firebox | BoxGeometry |
| Fireplace chimney | BoxGeometry with modified vertices |
| Wooden mantel | BoxGeometry |
| Fireplace logs | CylinderGeometry |
| Christmas tree lights | SphereGeometry with emissive materials |
| Picture frames | BoxGeometry |
| Decorative photographs | PlaneGeometry with image textures |

The room dimensions are 14 × 10.5 units, with a wall height of 5 units and a roof rise of 2.5 units.

Architectural dimensions, positions and roof angles are calculated using mathematical expressions to maintain consistent proportions throughout the environment.

## 5. Implementation and Model Modifications

The imported models were scaled, positioned, rotated and customized to fit the environment. Bounding boxes were used to calculate model dimensions and achieve accurate placement.

### 5.1. Fireplace

- Created a custom rectangular fireplace using BoxGeometry.
- Constructed a stone hearth, two pillars and a firebox.
- Created a chimney extending towards the sloped ceiling.
- Modified the chimney vertices to follow the ceiling angle.
- Adjusted UV coordinates to prevent texture stretching.
- Applied PBR stone textures to the fireplace structure.
- Created a wooden mantel above the fireplace opening.
- Created three wooden logs using CylinderGeometry.

### 5.2. Animated Fire

- Imported an external animated fire model using GLTFLoader.
- Extracted the flame meshes from the original model.
- Removed unnecessary geometry from the imported model.
- Replaced the original flame material with MeshBasicMaterial.
- Applied additive blending and transparency to the flames.
- Adjusted the flame width, height, depth and position.
- Preserved the embedded animation using AnimationMixer.
- Animated the fireplace point light using sine functions.

### 5.3. Christmas Tree

- Proportionally scaled the tree to fit the room.
- Rotated and positioned the tree near the panoramic windows.
- Created small golden light bulbs using SphereGeometry.
- Distributed the lights around the tree using trigonometric calculations.
- Applied emissive materials to create glowing bulbs.
- Added warm point lights to illuminate nearby branches.

### 5.4. Dining Table and Chairs

- Scaled and positioned the dining table near the panoramic windows.
- Preserved the original wooden table texture.
- Loaded the dining chair model once and cloned it four times.
- Proportionally scaled the chairs to fit the dining table.
- Calculated chair positions using sine and cosine functions.
- Rotated each chair to face the center of the table.
- Adjusted the chair materials to achieve a warm taupe appearance.

### 5.5. Sofa

- Proportionally scaled the sofa to fit the living area.
- Rotated the sofa by 90 degrees to face the interior.
- Positioned the sofa along the left wall.
- Adjusted the material color while preserving the original fabric textures.
- Aligned the sofa with the wall lamps and framed photographs.
- Used a shared positioning variable to maintain consistent alignment.

### 5.6. Carpet

- Imported a lightweight jute carpet model using GLTFLoader.
- Enabled MeshoptDecoder to support compressed GLB models.
- Adjusted the carpet width, length and thickness independently.
- Modified the material color to achieve a neutral beige appearance.
- Preserved the original woven texture.
- Adjusted material roughness, metalness and ambient occlusion intensity.
- Positioned the carpet underneath the living area.

### 5.7. Coffee Tables

- Imported a natural live-edge wooden table using GLTFLoader.
- Cloned the original model to create two coffee tables.
- Adjusted the width, height and depth of each table independently.
- Applied different rotations to create a natural arrangement.
- Positioned the tables at different heights with partial overlap.
- Preserved the original wood textures.
- Adjusted material roughness and metalness.

### 5.8. Wall Lamps

- Imported a cylindrical wall lamp using GLTFLoader.
- Proportionally scaled and rotated the model.
- Cloned the model to create two identical wall lamps.
- Adjusted the material roughness and metalness.
- Positioned the lamps symmetrically above the sofa.
- Added upward and downward spotlights to create warm wall lighting.

### 5.9. Wall Art

- Used two mountain photographs as image textures.
- Created wooden picture frames using BoxGeometry.
- Applied the photographs to PlaneGeometry surfaces.
- Combined the photographs and frames using Three.js Group.
- Rotated and positioned the pictures against the left wall.
- Aligned both pictures between the wall lamps.

## 6. Materials and Texture Mapping

The interior materials combine natural wood, stone, plaster, metal and neutral fabric surfaces.

The following techniques are used:

- Physically based materials using MeshStandardMaterial.
- Diffuse, normal and roughness texture maps.
- Independent texture repetition for different surfaces.
- Texture rotation for the wooden floor and ceiling.
- RepeatWrapping for texture tiling.
- Anisotropic filtering for improved texture quality.
- Custom UV coordinates for the walls and fireplace.
- Material color adjustments for imported models.
- Transparent materials for panoramic window glass.
- Emissive materials for Christmas tree lights.
- Additive blending for animated flames.
- Image textures for decorative photographs.

## 7. Lighting and Post-Processing

The lighting combines warm interior illumination with cooler directional lighting to create a cozy winter atmosphere.

### 7.1. Lighting

- **AmbientLight:** Provides soft illumination throughout the interior.
- **DirectionalLight:** Simulates moonlight and provides additional soft lighting.
- **PointLight:** Illuminates the fireplace, living area, dining area and Christmas tree.
- **SpotLight:** Creates upward and downward lighting around the wall lamps.
- **Emissive materials:** Create glowing Christmas tree light bulbs.
- **Animated light intensity:** Simulates the natural flickering of the fireplace.

### 7.2. Post-Processing

- **EffectComposer:** Manages the post-processing pipeline.
- **RenderPass:** Renders the original 3D scene.
- **UnrealBloomPass:** Creates a soft glow around illuminated elements.
- **OutputPass:** Produces the final rendered image.
- **ACES Filmic Tone Mapping:** Balances bright highlights and darker surfaces.
- **sRGB Color Space:** Ensures appropriate color representation.

## 8. Camera and Interaction

- A PerspectiveCamera is used to display the 3D environment.
- OrbitControls allow the user to rotate, zoom and explore the room.
- Camera damping provides smoother movement.
- The exterior face of the left wall is removed to improve visibility.
- The front half of the roof is left open to provide a clear view of the interior.
- The camera, renderer and post-processing pipeline adjust when the browser window is resized.

## 9. Performance and Code Organization

Several techniques are used to improve performance and maintain readable code:

- Reusable functions for model loading, texture loading and mesh creation.
- Bounding box calculations for consistent model scaling and positioning.
- Shared geometries and materials for repeated decorative elements.
- Cloning repeated models instead of loading them multiple times.
- MeshoptDecoder for compressed model loading.
- Removal of unnecessary meshes from the animated fire model.
- Use of a lightweight carpet model.
- Limited use of point lights.
- Centralized room dimensions and furniture positions.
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

External assets are listed with their respective creators, platforms and source links where available.

Poly Haven textures are distributed under the CC0 license. Creative Commons Attribution models are credited to their original creators, with modifications documented in this file.

The architectural structure, custom geometry, scene composition, model transformations, material adjustments, lighting configuration and animation implementation were developed as part of this Computer Graphics assignment.

Assets with unspecified or unverified licenses require further verification before public distribution of the project.

### Carpet

- Expanded the carpet to cover a larger portion of the living area.
- Centered the carpet relative to the sofa.

### Wall Art

- Increased the dimensions of both framed photographs.
- Adjusted their spacing and vertical placement.

### Materials and Texture Mapping

- Adjusted the floor texture rotation and repetition to create horizontal wooden planks.
- Maintained independent texture orientations for the floor and ceiling.

- Adjusted the carpet dimensions to prevent overlap with the fireplace.
- Raised the wall lamps and their associated spotlights.
- Raised both framed photographs to improve their alignment above the sofa.

https://www.innerscene.com/v/5Wyi44oNqa4lg1BS2psdIZ
https://furnimesh.com/library/lighting/floor-lamp/a-black-arc-floor-lamp-with-a-ujboev/?utm_source=chatgpt.com
https://www.innerscene.com/v/6HUcU8UquDed8b27aL3syV