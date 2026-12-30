# Computer Graphics Labs

Computer Graphics laboratory exercises and assignments developed using Three.js, JavaScript and WebGL as part of the Computer Graphics course at South East European University.

The repository explores fundamental and advanced computer graphics concepts, including 3D transformations, vector mathematics, geometric modeling, camera projections, lighting, shading, texture mapping and physically based rendering.

**Student:** Mirjana Arsenoska  
**University:** South East European University (SEEU)  
**Course:** Computer Graphics  
**Academic Year:** 2026/2027

---

## Technologies

- **Three.js** – 3D graphics and scene rendering
- **JavaScript (ES6+)** – Application logic and interaction
- **WebGL** – Hardware-accelerated graphics rendering
- **HTML5 & CSS3** – Structure and styling
- **Vite** – Development server and build tool
- **lil-gui** – Interactive parameter controls
- **Git & GitHub** – Version control and project management

---

## Laboratory Exercises

| Lab | Topic | Description |
|-----|-------|-------------|
| [Lab 1](./Lab-01/) | Introduction to Three.js | Basic scene setup, perspective camera, renderer, geometric objects and animation. |
| [Lab 2](./Lab-02/) | Vector Mathematics | Interactive visualization of vector addition, dot product, cross product and angles between vectors. |
| [Lab 3](./Lab-03/) | Hierarchical Transformations | Solar system simulation demonstrating parent-child relationships, rotations and orbital motion. |
| [Lab 4](./Lab-04/) | Articulated Objects | Interactive robotic arm using hierarchical transformations, object grouping and keyboard controls. |
| [Lab 5](./Lab-05/) | Custom Geometry and Meshes | Creating custom 3D geometry using vertices, indices, triangular faces and vertex normals. |
| [Lab 6](./Lab-06/) | Camera Projections | Comparison of perspective and orthographic projections using imported 3D models at different depths. |
| [Lab 7](./Lab-07/) | Raycasting and Object Interaction | Object selection, hover highlighting, dragging and position resetting using raycasting. |
| [Lab 8](./Lab-08/) | Depth Buffer and Clipping Planes | Depth visualization, depth precision and interactive adjustment of near and far clipping planes. |
| [Lab 9](./Lab-09-and-10/lab9.js) | Lighting and Shading | Exploring different light sources, shadows, flat shading, Lambert and Phong materials. |
| [Lab 10](./Lab-09-and-10/lab10.js) | Color Spaces and Tone Mapping | Side-by-side comparison of sRGB and linear color spaces, tone mapping techniques and exposure settings. |
| [Lab 11](./Lab-11/) | Texture and UV Mapping | Applying image textures, normal maps and manually defined UV coordinates to 3D objects. |
| [Lab 12](./Lab-12/) | Physically Based Rendering | Creating realistic wood, metal and glass materials using PBR texture maps and environment lighting. |
| [Lab 13](./Lab-13/) | Animations | Exploring frame-based animation, imported FBX animations and frame-rate-independent motion using delta time. |

---

## Assignments

| Assignment | Project | Description |
|------------|---------|-------------|
| [Assignment 1](./Assignment-01/) | Let It Glow | Interactive 3D winter chalet featuring imported models, custom geometry, realistic textures, lighting and animated snowfall. |

---

## Repository Structure

```text
ComputerGraphicsLabs/
├── Assignment-01/
├── Lab-01/
├── Lab-02/
├── Lab-03/
├── Lab-04/
├── Lab-05/
├── Lab-06/
├── Lab-07/
├── Lab-08/
├── Lab-09-and-10/
├── Lab-11/
│   ├── textures/
│   ├── bumpmaps/
│   └── uvmapping/
├── Lab-12/
│   └── public/
│       ├── wood/
│       └── metal/
└── README.md
```

Each laboratory exercise is organized as an independent project with its own source code, dependencies and required assets.

---

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- A modern web browser with WebGL support

### 1. Clone the Repository

```bash
git clone https://github.com/arsenoska/ComputerGraphicsLabs.git
```

### 2. Navigate to the Repository

```bash
cd ComputerGraphicsLabs
```

### 3. Select a Laboratory Exercise

For example, to run Lab 12:

```bash
cd Lab-12
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Open the Application

Open the local URL displayed in the terminal, typically:

```text
http://localhost:5173/
```

To stop the development server, press `Ctrl + C`.

The same procedure applies to the other laboratory exercises and assignments by navigating to their corresponding directories.

---

## Author

**Mirjana Arsenoska**  
Computer Science Student  
South East European University

[GitHub Profile](https://github.com/arsenoska)

---

*Developed as part of the Computer Graphics course at South East European University.*