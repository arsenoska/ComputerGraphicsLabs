# Let It Glow — Model Sources

**Course:** Computer Graphics  
**Assignment:** Assignment 1  
**Student:** Mirjana Arsenoska  

## 1. 3D Models

| Model | Author | Source | License | Link |
|---|---|---|---|---|
| Stone Fireplace with Wooden Mantel | Not specified | VibeAssets | CC0 | [View model](https://vibeassets.io/a/bg43spfi4r) |
| Christmas Tree | Erwin's Studio | Fab | Not specified | [View model](https://www.fab.com/listings/aa4114bd-4640-4e31-b52e-d2726b6c7363) |
| Mid-Century Upholstered Wood Chair | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/seating/chair/an-upholstered-armless-side-chair-with-a-vo4o7b/) |
| Fluted Wood Pedestal Dining Table | FurniMesh | FurniMesh | To be verified | [View model](https://furnimesh.com/library/tables/dining-table/a-round-dining-table-with-a-thick-8opjv9/) |
| Rounded Modular Sectional Sofa | FurniMesh | FurniMesh | To be verified | [View model](INSERT_LINK_HERE) |

## 2. Textures

All external textures listed below were obtained from Poly Haven.

| Texture | Author | Source | License | Link |
|---|---|---|---|---|
| Rock Wall 08 | Amal Kumar | Poly Haven | CC0 | [View texture](https://polyhaven.com/a/rock_wall_08) |
| Dark Wooden Planks | Amal Kumar | Poly Haven | CC0 | [View texture](https://polyhaven.com/a/dark_wooden_planks) |
| Rock Wall 03 | Charlotte Baglioni, Dario Barresi | Poly Haven | CC0 | [View texture](https://polyhaven.com/a/rock_wall_03) |
| Wood Planks Dirt | Rob Tuytel | Poly Haven | CC0 | [View texture](https://polyhaven.com/a/wood_planks_dirt) |
| Fireplace Animated | tamminen | Sketchfab | CC BY | [View model](https://sketchfab.com/3d-models/fireplace-animated-1719cc7af35048259146ca50e90dc8c3) |

### 2.1. Texture Maps

The textures are applied using physically based rendering (PBR) 
with Three.js MeshStandardMaterial.

- **Diffuse map:** Defines the original surface color and appearance.
- **Normal map:** Adds surface details without increasing geometry complexity.
- **Roughness map:** Controls how rough or reflective a surface appears.
- **Displacement map:** Available for the fireplace stone texture but not currently used.

### 2.2. Texture Organization

The texture files are organized into the following directories:

- `public/textures/fireplace_stone/`
- `public/textures/wooden_floor/`
- `public/textures/interior_walls/`
- `public/textures/wooden_ceiling/`

The textures are used for the fireplace platform, chimney, wooden floor,
interior walls, ceiling, exposed wooden beams and window frames.

## 3. Original Geometry

The following architectural and decorative elements were created 
using Three.js geometries:

- Floor
- Interior walls
- Triangular upper wall
- Panoramic windows
- Wooden window frames
- Sloped wooden ceiling
- Exposed wooden beams
- Fireplace stone platform
- Fireplace chimney extension
- Additional Christmas tree ornaments
- Christmas tree light bulbs

## 4. Model Modifications

The downloaded 3D models were scaled, positioned, rotated and 
customized using Three.js to fit the environment and achieve 
a consistent interior design.

### 4.1. Fireplace

- The fireplace model was scaled and positioned against the back wall.
- A custom stone platform was created using BoxGeometry.
- A chimney extension was created above the original fireplace model.
- The chimney vertices were modified to follow the slope of the ceiling.
- UV coordinates were adjusted to prevent texture stretching.
- PBR stone textures were applied to the platform and chimney.

### 4.2. Christmas Tree

- The Christmas tree was proportionally scaled to fit the room.
- The tree was positioned in the corner between the panoramic windows.
- Additional red and burgundy ornaments were created using SphereGeometry.
- The ornaments were distributed around the tree using trigonometric calculations.
- Small light bulbs were created using emissive materials.
- Warm point lights were added to illuminate the tree.

### 4.3. Dining Table and Chairs

- The dining table was scaled and positioned near the panoramic windows.
- The dining chair model was loaded once and cloned four times.
- The four chairs were proportionally scaled to fit the dining table.
- The chairs were positioned and rotated using trigonometric calculations 
  to face the center of the table.
- The chair material color was adjusted to complement the warm interior 
  color palette while preserving the original textures.

### 4.4. Sectional Sofa

- The sectional sofa was proportionally scaled to fit the living area.
- The sofa was positioned along the left wall.
- The sofa was rotated by 90 degrees to face the interior of the room.
- The sofa material color was adjusted to match the warm interior 
  color palette while preserving the original textures.

### 4.5. Interior Materials and Textures

- PBR textures were applied to the wooden floor, interior walls, 
  ceiling, exposed wooden beams and window frames.
- Diffuse, normal and roughness maps were used to create realistic 
  surface details.
- Texture repetition was adjusted to achieve suitable surface proportions.
- Separate texture copies were used for the ceiling, beams and window 
  frames to allow independent texture repetition.
- Individual material colors were adjusted to achieve a consistent 
  rustic chalet appearance.
- Normal map intensity and material roughness were adjusted to 
  improve the appearance of the surfaces.

## 5. Asset Attribution

External assets are credited to their respective creators and sources.

Poly Haven textures are distributed under the CC0 license.

The licenses of the remaining external models must be verified 
before public distribution of the project.

- The same wooden plank texture was applied to the floor
  and ceiling to achieve a consistent interior appearance.
- Independent material colors and texture repetition
  were used to distinguish the wooden surfaces.


### 4.6. Lighting and Post-Processing

- Warm ambient lighting was used to create a cozy atmosphere.
- Cool directional lighting was used to simulate moonlight
  entering through the panoramic windows.
- Point lights were added to illuminate the fireplace,
  living area and dining area.
- ACES Filmic tone mapping was used to manage bright highlights.
- A subtle bloom effect was applied to enhance glowing objects.




### 4.7. Room Expansion

- The room dimensions were increased from 12 × 9
  to 14 × 10.5 units.
- The walls, windows, ceiling and wooden beams
  were adjusted to fit the expanded room.
- Furniture was repositioned while preserving
  its original proportions.
- Architectural positions were calculated using
  the room dimensions.

### 4.8. Animated Fireplace

- An external fire model was imported using GLTFLoader.
- The fire was scaled and positioned inside the fireplace.
- AnimationMixer was used to play the embedded animation.
- The fireplace light intensity was animated using
  sine functions to simulate natural flickering.
- Bloom was used to enhance the glowing effect.

### 4.8. Animated Fireplace

- Extracted the flame meshes from the imported GLB model.
- Removed unnecessary walls, floor, shadow and distortion meshes.
- Replaced the original flame material with a glowing material.
- Applied additive blending to the flames.
- Adjusted the flame width, height, depth and position.
- Preserved the original animation using AnimationMixer.
- Animated the fireplace light to simulate natural flickering.