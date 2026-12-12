
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// ==================== SCENE AND CAMERA ====================

const scene = new THREE.Scene();
scene.background = new THREE.Color('#b8c5d1');

const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(1, 3.5, 15);

// ==================== RENDERER ====================

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// ==================== POST-PROCESSING AND CONTROLS ====================

// Bloom creates a soft glow around the fire and Christmas lights.
const composer = new EffectComposer(renderer);

composer.addPass(new RenderPass(scene, camera));

composer.addPass(new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.38,
    0.4,
    1.1
));

composer.addPass(new OutputPass());

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.target.set(0, 3, 0);
controls.update();

// ==================== ROOM DIMENSIONS ====================

const roomWidth = 12.5;
const roomDepth = 9.5;
const wallHeight = 5;
const wallThickness = 0.2;

const halfWidth = roomWidth / 2;
const halfDepth = roomDepth / 2;
const roofRise = 2.5;

// Calculate the dimensions and angle of the sloped ceiling.
const roofAngle = Math.atan(roofRise / halfDepth);
const roofLength = Math.sqrt(halfDepth ** 2 + roofRise ** 2);
const roofHeight = wallHeight + roofRise;
const roofMiddleHeight = wallHeight + roofRise / 2;

// Wall and window positions depend on the room dimensions.
const leftWallX = -halfWidth;
const rightWallX = halfWidth - 0.1;
const backWallZ = -halfDepth + 0.1;

const windowStartZ = backWallZ;
const windowCount = 4;
const windowWidth = (roomDepth - 0.2) / windowCount;

const backWindowWidth = 2.5;
const backWindowStartX = halfWidth - backWindowWidth;
const backWindowCenterX = backWindowStartX + backWindowWidth / 2;

// Main furniture positions.
const fireplaceBackZ = backWallZ + 0.1;

const tableX = halfWidth - 2.65;
const tableZ = 1.85;

const treeX = halfWidth - 1.85;
const treeZ = -halfDepth + 1.85;

// ==================== LIGHTING ====================

// Neutral ambient light preserves the natural material colors.
const ambientLight = new THREE.AmbientLight('#ffffff', 1.0);
scene.add(ambientLight);

// Soft natural light entering through the windows.
const directionalLight = new THREE.DirectionalLight('#e5eaf2', 0.7);

directionalLight.position.set(8, 7, -2);
scene.add(directionalLight);

// Create a point light at a given position.
function createPointLight(color, intensity, distance, x, y, z) {
    const light = new THREE.PointLight(
        color,
        intensity,
        distance,
        2
    );

    light.position.set(x, y, z);
    scene.add(light);

    return light;
}

// Warm golden lighting for the living area.
createPointLight(
    '#ffd4a0',
    12,
    10,
    -3.5,
    4,
    1.5
);

// Warm golden lighting for the dining area.
createPointLight(
    '#ffd4a0',
    12,
    10,
    tableX,
    4.2,
    tableZ
);

// Golden firelight inside the fireplace.
const fireplaceLight = createPointLight(
    '#ffaa55',
    8,
    7,
    0,
    1.5,
    fireplaceBackZ + 1.5
);

// ==================== ASSET LOADERS ====================

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

// Support compressed GLB models.
loader.setMeshoptDecoder(MeshoptDecoder);

const timer = new THREE.Timer();
timer.connect(document);

let fireMixer = null;

// ==================== HELPER FUNCTIONS ====================

// Load a GLB model from the models directory.
function loadModel(name, onLoad) {
    loader.load(
        `/models/${name}.glb`,
        onLoad,
        undefined,
        error => console.error(`Error loading ${name}:`, error)
    );
}

// Create and position a mesh in the scene.
function createMesh(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    scene.add(mesh);

    return mesh;
}

// Create a box with the given dimensions and position.
function createBox(width, height, depth, material, x, y, z) {
    return createMesh(
        new THREE.BoxGeometry(width, height, depth),
        material,
        x,
        y,
        z
    );
}

// Calculate the bounding box, dimensions and center of a model.
function getBounds(object) {
    const box = new THREE.Box3().setFromObject(object);

    return {
        box,
        size: box.getSize(new THREE.Vector3()),
        center: box.getCenter(new THREE.Vector3())
    };
}

// Scale a model proportionally to a desired height.
function scaleToHeight(model, height) {
    const { size } = getBounds(model);

    model.scale.setScalar(height / size.y);
}

// Adjust width, height and depth independently.
function scaleToSize(model, width, height, depth) {
    const { size } = getBounds(model);

    model.scale.set(
        width / size.x,
        height / size.y,
        depth / size.z
    );
}

// Center a model horizontally and align its base.
function placeModel(model, x, y, z) {
    const { box, center } = getBounds(model);

    model.position.x += x - center.x;
    model.position.y += y - box.min.y;
    model.position.z += z - center.z;
}

// Clone materials before changing their properties.
function modifyMaterials(model, callback) {
    model.traverse(child => {
        if (!child.isMesh || !child.material) return;

        function modify(material) {
            const copy = material.clone();

            callback(copy);

            return copy;
        }

        child.material = Array.isArray(child.material)
            ? child.material.map(modify)
            : modify(child.material);
    });
}

// Adjust UV coordinates to prevent texture stretching.
function adjustBoxUV(
    geometry,
    width,
    height,
    depth,
    textureSize = 2.5
) {
    const uv = geometry.attributes.uv;

    const faceSizes = [
        [depth, height],
        [depth, height],
        [width, depth],
        [width, depth],
        [width, height],
        [width, height]
    ];

    for (let face = 0; face < 6; face++) {
        for (let i = 0; i < 4; i++) {
            const index = face * 4 + i;

            uv.setXY(
                index,
                uv.getX(index) * faceSizes[face][0] / textureSize,
                uv.getY(index) * faceSizes[face][1] / textureSize
            );
        }
    }

    uv.needsUpdate = true;
}

// ==================== TEXTURES ====================

// Load diffuse, normal and roughness maps for PBR materials.
function loadTextures(folder, prefix, repeatX, repeatY) {
    const path = `/textures/${folder}/${prefix}`;

    const diffuse = textureLoader.load(`${path}_diff.jpg`);
    const normal = textureLoader.load(`${path}_nor_gl.jpg`);
    const roughness = textureLoader.load(`${path}_rough.jpg`);

    diffuse.colorSpace = THREE.SRGBColorSpace;

    [diffuse, normal, roughness].forEach(texture => {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;

        texture.repeat.set(repeatX, repeatY);

        texture.anisotropy =
            renderer.capabilities.getMaxAnisotropy();
    });

    return {
        map: diffuse,
        normalMap: normal,
        roughnessMap: roughness
    };
}

// Use matching wooden textures for the floor and ceiling.
const floorTextures = loadTextures(
    'wooden_floor', 'wood', 2.7, 3.6
);

const ceilingTextures = loadTextures(
    'wooden_floor', 'wood', 2.25, 4.5
);

const beamTextures = loadTextures(
    'wooden_beams', 'wood', 1, 2
);

const frameTextures = loadTextures(
    'wooden_beams', 'wood', 1, 2
);

const wallTextures = loadTextures(
    'fireplace_stone', 'stone', 4.2, 2
);

const stoneTextures = loadTextures(
    'fireplace_stone', 'stone', 1, 1
);

// Rotate the floor and ceiling textures.
[
    ...Object.values(floorTextures),
    ...Object.values(ceilingTextures)
].forEach(texture => {
    texture.center.set(0.5, 0.5);
    texture.rotation = Math.PI / 2;
});

// ==================== MATERIALS ====================

// Create PBR materials with adjustable HEX colors and brightness.
function createMaterial(
    textures,
    color,
    roughness,
    normalStrength,
    brightness = 1
) {
    return new THREE.MeshStandardMaterial({
        ...textures,

        color: new THREE.Color(color)
            .multiplyScalar(brightness),

        normalScale: new THREE.Vector2(
            normalStrength,
            normalStrength
        ),

        roughness,
        metalness: 0
    });
}

// Natural walnut flooring.
const floorMaterial = createMaterial(
    floorTextures,
    '#d6c7b8',
    0.75,
    0.45
);

// Matching wooden ceiling.
const ceilingMaterial = createMaterial(
    ceilingTextures,
    '#d6c7b8',
    0.85,
    0.5
);

// Dark walnut beams.
const beamMaterial = createMaterial(
    beamTextures,
    '#b5a89c',
    0.85,
    0.4,
    1.35
);

// Matching window frames.
const frameMaterial = createMaterial(
    frameTextures,
    '#b5a89c',
    0.85,
    0.4,
    1.25
);

// Neutral gray stone for the walls.
const wallMaterial = createMaterial(
    wallTextures,
    '#d4d4d4',
    1,
    0.65,
    4.5
);

// Matching stone for the fireplace platform and chimney.
const stoneMaterial = createMaterial(
    stoneTextures,
    '#d4d4d4',
    1,
    0.8,
    4.5
);

// Transparent glass keeps the exterior visible.
const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#aaccee',
    transparent: true,
    opacity: 0.08,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false
});

// ==================== FLOOR AND BACK WALL ====================

// The upper surface of the floor is at y = 0.
createBox(
    roomWidth,
    0.2,
    roomDepth,
    floorMaterial,
    0,
    -0.1,
    0
);

// Leave an opening for the window behind the Christmas tree.
createBox(
    roomWidth - backWindowWidth,
    wallHeight,
    wallThickness,
    wallMaterial,
    -backWindowWidth / 2,
    wallHeight / 2,
    backWallZ
);

// ==================== LEFT WALL ====================

// Create the wall outline, including the triangular roof section.
const leftWallShape = new THREE.Shape();

leftWallShape.moveTo(-halfDepth, 0);
leftWallShape.lineTo(halfDepth, 0);
leftWallShape.lineTo(halfDepth, wallHeight);
leftWallShape.lineTo(0, roofHeight);
leftWallShape.lineTo(-halfDepth, wallHeight);
leftWallShape.closePath();

const leftWallGeometry = new THREE.ExtrudeGeometry(
    leftWallShape,
    {
        depth: wallThickness,
        bevelEnabled: false
    }
);

// Remove the exterior face to allow viewing the room from outside.
const positions = leftWallGeometry.attributes.position;
const normals = leftWallGeometry.attributes.normal;

const indices = [];

for (let i = 0; i < positions.count; i += 3) {
    if (normals.getZ(i) > -0.99) {
        indices.push(i, i + 1, i + 2);
    }
}

leftWallGeometry.setIndex(indices);

// Normalize UV coordinates across the wall surface.
const wallUV = leftWallGeometry.attributes.uv;

for (let i = 0; i < wallUV.count; i++) {
    wallUV.setXY(
        i,
        wallUV.getX(i) / roomDepth,
        wallUV.getY(i) / wallHeight
    );
}

wallUV.needsUpdate = true;

const leftWall = createMesh(
    leftWallGeometry,
    wallMaterial,
    leftWallX,
    0,
    0
);

leftWall.rotation.y = Math.PI / 2;

// ==================== RIGHT PANORAMIC WINDOWS ====================

// Distribute the main vertical frames evenly along the right wall.
for (let i = 0; i <= windowCount; i++) {
    createBox(
        0.25,
        wallHeight,
        0.22,
        frameMaterial,
        rightWallX,
        wallHeight / 2,
        windowStartZ + i * windowWidth
    );
}

// Bottom horizontal frame.
createBox(
    0.25,
    0.2,
    roomDepth,
    frameMaterial,
    rightWallX,
    0.1,
    0
);

// Top horizontal frame.
createBox(
    0.25,
    0.25,
    roomDepth,
    frameMaterial,
    rightWallX,
    wallHeight - 0.125,
    0
);

// Middle horizontal frame.
createBox(
    0.12,
    0.065,
    roomDepth,
    frameMaterial,
    rightWallX,
    wallHeight / 2 - 0.1,
    0
);

// Add thinner vertical bars and transparent glass panels.
for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;

    createBox(
        0.12,
        wallHeight - 0.2,
        0.065,
        frameMaterial,
        rightWallX,
        wallHeight / 2,
        z
    );

    const glass = createMesh(
        new THREE.PlaneGeometry(
            windowWidth,
            wallHeight - 0.2
        ),
        glassMaterial,
        rightWallX,
        wallHeight / 2,
        z
    );

    glass.rotation.y = Math.PI / 2;
}

// ==================== BACK WINDOW ====================

// Create the main vertical frames.
for (let i = 0; i < 2; i++) {
    createBox(
        0.22,
        wallHeight,
        0.25,
        frameMaterial,
        backWindowStartX + i * (backWindowWidth - 0.1),
        wallHeight / 2,
        backWallZ
    );
}

// Bottom horizontal frame.
createBox(
    backWindowWidth,
    0.2,
    0.25,
    frameMaterial,
    backWindowCenterX,
    0.1,
    backWallZ
);

// Top horizontal frame.
createBox(
    backWindowWidth,
    0.25,
    0.25,
    frameMaterial,
    backWindowCenterX,
    wallHeight - 0.125,
    backWallZ
);

// Central vertical bar.
createBox(
    0.065,
    wallHeight - 0.2,
    0.12,
    frameMaterial,
    backWindowCenterX,
    wallHeight / 2,
    backWallZ
);

// Central horizontal bar.
createBox(
    backWindowWidth,
    0.065,
    0.12,
    frameMaterial,
    backWindowCenterX,
    wallHeight / 2 - 0.1,
    backWallZ
);

// Back window glass.
createMesh(
    new THREE.PlaneGeometry(
        backWindowWidth,
        wallHeight - 0.2
    ),
    glassMaterial,
    backWindowCenterX,
    wallHeight / 2,
    backWallZ
);

// ==================== UPPER PANORAMIC WINDOWS ====================

// Triangular glass follows the shape of the roof.
const triangleShape = new THREE.Shape();

triangleShape.moveTo(-halfDepth, 0);
triangleShape.lineTo(0, roofRise);
triangleShape.lineTo(halfDepth, 0);
triangleShape.closePath();

const upperGlass = createMesh(
    new THREE.ShapeGeometry(triangleShape),
    glassMaterial,
    rightWallX,
    wallHeight,
    0
);

upperGlass.rotation.y = Math.PI / 2;

// Calculate frame height according to the roof slope.
function getUpperFrameHeight(z) {
    return roofRise * (1 - Math.abs(z) / halfDepth);
}

// Main upper window frames.
for (let i = 1; i < windowCount; i++) {
    const z = windowStartZ + i * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.25,
        height,
        0.22,
        frameMaterial,
        rightWallX,
        wallHeight + height / 2,
        z
    );
}

// Thinner upper window bars.
for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.12,
        height,
        0.065,
        frameMaterial,
        rightWallX,
        wallHeight + height / 2,
        z
    );
}

// Wooden borders follow both sides of the roof.
for (const side of [-1, 1]) {
    const roofFrame = createBox(
        0.25,
        0.22,
        roofLength,
        frameMaterial,
        rightWallX,
        roofMiddleHeight,
        side * halfDepth / 2
    );

    roofFrame.rotation.x = side * roofAngle;
}

// ==================== CEILING AND WOODEN BEAMS ====================

// Keep the front half open for a clear view of the interior.
const backCeiling = createBox(
    roomWidth,
    0.2,
    roofLength,
    ceilingMaterial,
    0,
    roofMiddleHeight,
    -halfDepth / 2
);

backCeiling.rotation.x = -roofAngle;

// Main horizontal beam at the highest point of the roof.
createBox(
    roomWidth,
    0.35,
    0.3,
    beamMaterial,
    0,
    roofHeight - 0.2,
    0
);

// Distribute seven sloped beams evenly across the ceiling.
const beamCount = 7;

for (let i = 0; i < beamCount; i++) {
    const x = -halfWidth + 0.2 +
        i * (roomWidth - 0.4) / (beamCount - 1);

    const beam = createBox(
        0.22,
        0.35,
        roofLength,
        beamMaterial,
        x,
        roofMiddleHeight - 0.15,
        -halfDepth / 2
    );

    beam.rotation.x = -roofAngle;
}

// ==================== FIREPLACE ====================

loadModel('fireplace', gltf => {
    const fireplace = gltf.scene;

    // Match the fireplace to the surrounding neutral gray stone.
    modifyMaterials(fireplace, material => {
        material.color?.set('#d4d4d4').multiplyScalar(2.5);
    });

    fireplace.scale.setScalar(1.8);

    const { box, size } = getBounds(fireplace);

    const platformWidth = size.x + 0.7;
    const platformHeight = 0.6;
    const platformDepth = size.z + 0.55;

    // Position the fireplace above the custom stone platform.
    fireplace.position.set(
        0,
        platformHeight - box.min.y,
        fireplaceBackZ - box.min.z
    );

    scene.add(fireplace);

    const { center } = getBounds(fireplace);

    // Create the platform and adjust its texture coordinates.
    const platformGeometry = new THREE.BoxGeometry(
        platformWidth,
        platformHeight,
        platformDepth
    );

    adjustBoxUV(
        platformGeometry,
        platformWidth,
        platformHeight,
        platformDepth
    );

    createMesh(
        platformGeometry,
        stoneMaterial,
        center.x,
        platformHeight / 2,
        fireplaceBackZ + platformDepth / 2
    );

    // Extend the chimney above the original fireplace model.
    const chimneyWidth = size.x * 0.85;
    const chimneyDepth = size.z * 0.85;

    const chimneyBottom = platformHeight + size.y * 0.65;
    const chimneyHeight = wallHeight + 0.5 - chimneyBottom;

    const chimneyGeometry = new THREE.BoxGeometry(
        chimneyWidth,
        chimneyHeight,
        chimneyDepth
    );

    // Modify the upper vertices to match the ceiling slope.
    const vertices = chimneyGeometry.attributes.position;

    for (let i = 0; i < vertices.count; i++) {
        if (vertices.getY(i) > 0) {
            const worldZ =
                fireplaceBackZ +
                chimneyDepth / 2 +
                vertices.getZ(i);

            const ceilingHeight =
                wallHeight +
                (worldZ + halfDepth) *
                (roofRise / halfDepth);

            vertices.setY(
                i,
                ceilingHeight - 0.1 -
                (chimneyBottom + chimneyHeight / 2)
            );
        }
    }

    vertices.needsUpdate = true;

    chimneyGeometry.computeVertexNormals();

    adjustBoxUV(
        chimneyGeometry,
        chimneyWidth,
        chimneyHeight,
        chimneyDepth
    );

    createMesh(
        chimneyGeometry,
        stoneMaterial,
        center.x,
        chimneyBottom + chimneyHeight / 2,
        fireplaceBackZ + chimneyDepth / 2
    );

    // ==================== ANIMATED FIRE ====================

    loadModel('fire', gltf => {
        const fire = gltf.scene;

        const unwantedMeshes = [];

        // Keep only the flame meshes.
        fire.traverse(child => {
            if (!child.isMesh) return;

            if (child.material.name === 'fire') {
                child.material = new THREE.MeshBasicMaterial({
                    color: new THREE.Color('#ff9a38')
                        .multiplyScalar(2),

                    transparent: true,
                    opacity: 0.85,
                    side: THREE.DoubleSide,
                    depthWrite: false,
                    depthTest: true,
                    blending: THREE.AdditiveBlending
                });
            } else {
                unwantedMeshes.push(child);
            }
        });

        unwantedMeshes.forEach(mesh => {
            mesh.removeFromParent();
        });

        // Resize the fire using a group to preserve its animation.
        const { size: fireSize } = getBounds(fire);

        const fireGroup = new THREE.Group();
        fireGroup.add(fire);

        fireGroup.scale.set(
            1.5 / Math.max(fireSize.x, 0.001),
            1.1 / Math.max(fireSize.y, 0.001),
            0.45 / Math.max(fireSize.z, 0.001)
        );

        // Position the flames and light inside the fireplace.
        const fireX = center.x;
        const fireY = platformHeight + 0.15;
        const fireZ = fireplaceBackZ + size.z * 0.45;

        placeModel(fireGroup, fireX, fireY, fireZ);

        scene.add(fireGroup);

        fireplaceLight.position.set(
            fireX,
            fireY + 0.5,
            fireZ + 0.15
        );

        // Play the embedded animation continuously.
        if (gltf.animations.length > 0) {
            fireMixer = new THREE.AnimationMixer(fire);

            fireMixer.clipAction(gltf.animations[0])
                .setLoop(THREE.LoopRepeat, Infinity)
                .play();
        }
    });
});

// ==================== CHRISTMAS TREE ====================

loadModel('christmas_tree', gltf => {
    const christmasTree = gltf.scene;

    // Scale the tree and measure its dimensions.
    scaleToHeight(christmasTree, 5);

    const { size } = getBounds(christmasTree);

    // Rotate the tree so the star is visible from the front.
    christmasTree.rotation.y = Math.PI / 4;

    placeModel(christmasTree, treeX, 0, treeZ);

    scene.add(christmasTree);

    const { box, center } = getBounds(christmasTree);

    // Burgundy ornaments with glossy and matte finishes.
    const redBaubleMaterial = new THREE.MeshStandardMaterial({
        color: '#781b29',
        metalness: 0.4,
        roughness: 0.25
    });

    const matteBaubleMaterial = new THREE.MeshStandardMaterial({
        color: '#8b2030',
        metalness: 0.1,
        roughness: 0.65
    });

    const baubleGeometry = new THREE.SphereGeometry(
        0.085 * (5 / 4.2),
        24,
        24
    );

    // Arrange ornaments in circular layers.
    for (let level = 0; level < 7; level++) {
        const heightRatio = 0.15 + level * 0.105;

        const radius =
            size.x / 2 * (1 - heightRatio) * 0.88;

        const count = 9 - level;

        for (let i = 0; i < count; i++) {
            const angle =
                i / count * Math.PI * 2 + level * 0.8;

            const material = i % 2 === 0
                ? redBaubleMaterial
                : matteBaubleMaterial;

            createMesh(
                baubleGeometry,
                material,
                center.x + Math.cos(angle) * radius,
                box.min.y + size.y * heightRatio,
                center.z + Math.sin(angle) * radius
            );
        }
    }

    // Small emissive bulbs create golden Christmas lights.
    const lightGeometry = new THREE.SphereGeometry(
        0.016,
        8,
        8
    );

    const lightMaterial = new THREE.MeshStandardMaterial({
        color: '#ffdd99',
        emissive: '#ffb347',
        emissiveIntensity: 3,
        roughness: 0.3
    });

    // Distribute the bulbs around the tree using trigonometry.
    for (let level = 0; level < 18; level++) {
        const heightRatio = 0.08 + level * 0.047;

        const radius =
            size.x / 2 * (1 - heightRatio) * 0.90;

        const count = Math.max(
            5,
            Math.round(24 * (1 - heightRatio))
        );

        for (let i = 0; i < count; i++) {
            const angle =
                i / count * Math.PI * 2 + level * 0.7;

            createMesh(
                lightGeometry,
                lightMaterial,
                center.x + Math.cos(angle) * radius,
                box.min.y + size.y * heightRatio,
                center.z + Math.sin(angle) * radius
            );
        }
    }

    // Low-intensity point lights illuminate nearby branches.
    for (let i = 0; i < 3; i++) {
        createPointLight(
            '#ffc078',
            0.25,
            2.5,
            center.x,
            box.min.y + size.y * (0.2 + i * 0.25),
            center.z + 0.8
        );
    }
});

// ==================== DINING TABLE AND CHAIRS ====================

loadModel('dining_table', gltf => {
    const diningTable = gltf.scene;

    // Preserve the natural walnut texture.
    modifyMaterials(diningTable, material => {
        material.color?.set('#ffffff');
        material.roughness = 0.85;
        material.metalness = 0;
    });

    scaleToHeight(diningTable, 1.25);

    placeModel(diningTable, tableX, 0, tableZ);

    scene.add(diningTable);

    const { size: tableSize } = getBounds(diningTable);

    loadModel('dining_chair', gltf => {
        const chairModel = gltf.scene;

        // Neutral gray-taupe upholstery matches the sofa.
        modifyMaterials(chairModel, material => {
            material.color?.set('#c2c2c2').multiplyScalar(1.2);
            material.roughness = 0.9;
            material.metalness = 0;
        });
        scaleToHeight(chairModel, 1.5);

        const tableRadius =
            Math.max(tableSize.x, tableSize.z) / 2;

        const chairDistance = tableRadius + 0.3;

        // Clone four chairs and arrange them around the table.
        for (let i = 0; i < 4; i++) {
            const chair = chairModel.clone();

            const angle =
                i * Math.PI / 2 + Math.PI / 4;

            const x =
                tableX + Math.cos(angle) * chairDistance;

            const z =
                tableZ + Math.sin(angle) * chairDistance;

            // Rotate each chair toward the center of the table.
            chair.rotation.y = -angle - Math.PI / 2;

            placeModel(chair, x, 0, z);

            scene.add(chair);
        }
    });
});

// ==================== SECTIONAL SOFA ====================

loadModel('sofa', gltf => {
    const sofa = gltf.scene;

    const { size } = getBounds(sofa);

    // Scale proportionally and rotate toward the interior.
    sofa.scale.setScalar(5.7 / size.x);
    sofa.rotation.y = Math.PI / 2;

    const { box, center } = getBounds(sofa);

    // Position along the left wall, leaving space for the bookshelf.
    sofa.position.set(
        -halfWidth + 0.35 - box.min.x,
        -box.min.y,
        1.1 - center.z
    );

    // Neutral gray-taupe fabric with the original texture.
    modifyMaterials(sofa, material => {
        material.color?.set('#6f6f6f').multiplyScalar(1.8);
        material.roughness = 1;
        material.metalness = 0;
    });

    scene.add(sofa);
});

// ==================== DECORATIVE BLANKET ====================

loadModel('blanket', gltf => {
    const blanket = gltf.scene;

    const unwantedMeshes = [];

    // Keep only the draped blanket from the imported kit.
    blanket.traverse(child => {
        if (
            child.isMesh &&
            child.name !== 'blanket_01_blanket_0'
        ) {
            unwantedMeshes.push(child);
        }
    });

    unwantedMeshes.forEach(mesh => {
        mesh.removeFromParent();
    });

    // Resize the blanket to fit the chaise.
    blanket.rotation.y = Math.PI / 2;

    scaleToSize(blanket, 1.85, 1.05, 1.25);

    // Apply a deep burgundy fabric color.
    modifyMaterials(blanket, material => {
        material.map = null;

        material.color?.set('#3d3030');

        material.roughness = 1;
        material.metalness = 0;
        material.side = THREE.DoubleSide;
        material.needsUpdate = true;
    });

    // Position the blanket over the chaise.
    placeModel(blanket, -3.55, 0.05, 3.15);

    scene.add(blanket);
});

// ==================== CARPET ====================

loadModel('carpet', gltf => {
    const carpet = gltf.scene;

    scaleToSize(carpet, 6.2, 0.045, 6.0);

    // Neutral ivory contrasts with the darker furniture and floor.
    modifyMaterials(carpet, material => {
        material.color?.set('#c0c0c0');
        material.roughness = 1;
        material.metalness = 0;
        material.aoMapIntensity = 0.5;
        material.emissiveIntensity = 0;
    });

    // Leave space between the carpet and fireplace.
    placeModel(carpet, -2.65, 0.005, 1.4);

    scene.add(carpet);
});

// ==================== COFFEE TABLE ====================

loadModel('coffee_table', gltf => {
    const coffeeTable = gltf.scene;

    scaleToSize(coffeeTable, 2.0, 0.55, 1.75);

    // Warm walnut color with a natural matte finish.
    modifyMaterials(coffeeTable, material => {
        material.color?.set('#e8d2ba');

        material.roughness = 0.85;
        material.metalness = 0;
    });

    placeModel(coffeeTable, -1.95, 0.05, 0.3);

    scene.add(coffeeTable);
});

// ==================== BOOKSHELF ====================

loadModel('bookshelf', gltf => {
    const bookshelf = gltf.scene;

    // Scale the bookshelf to fill more of the back wall.
    scaleToHeight(bookshelf, 4.6);

    bookshelf.rotation.y = 0;

    modifyMaterials(bookshelf, material => {
        material.color?.set('#ffffff');
        material.roughness = 0.85;
        material.metalness = 0;
    });

    const { size } = getBounds(bookshelf);

    // Position the bookshelf next to the fireplace.
    placeModel(
        bookshelf,
        -3.85,
        0,
        backWallZ + wallThickness / 2 + size.z / 2 + 0.05
    );

    scene.add(bookshelf);
});

// ==================== WALL LAMPS ====================

loadModel('wall_lamp', gltf => {
    const lampModel = gltf.scene;

    // Scale the wall lamp.
    scaleToHeight(lampModel, 0.55);

    // Rotate the lamp toward the interior.
    lampModel.rotation.y = Math.PI / 2;

    modifyMaterials(lampModel, material => {
        material.roughness = 0.65;
        material.metalness = 0.2;
    });

    // Positions of the two lamps along the left wall.
    const lampPositions = [-1.5, 2.5];

    const { size } = getBounds(lampModel);

    const lampX =
        leftWallX + wallThickness + size.x / 2 + 0.02;

    const lampY = 3.1;

    lampPositions.forEach(z => {
        const lamp = lampModel.clone();

        placeModel(
            lamp,
            lampX,
            lampY,
            z
        );

        scene.add(lamp);

        // Create upward and downward lighting.
        for (const direction of [-1, 1]) {
            const light = new THREE.SpotLight(
                '#ffc078',
                9,
                4,
                Math.PI / 5,
                0.65,
                2
            );

            light.position.set(
                lampX + 0.08,
                lampY + 0.275 + direction * 0.3,
                z
            );

            light.target.position.set(
                leftWallX + wallThickness,
                lampY + 0.275 + direction * 1.5,
                z
            );

            scene.add(light);
            scene.add(light.target);
        }
    });
});

// ==================== ANIMATION LOOP ====================

function animate(timestamp) {
    requestAnimationFrame(animate);

    timer.update(timestamp);

    const delta = timer.getDelta();
    const time = timer.getElapsed();

    // Update the embedded fire animation.
    if (fireMixer) {
        fireMixer.update(delta);
    }

    // Combine sine waves to simulate natural flickering firelight.
    fireplaceLight.intensity =
        8 +
        Math.sin(time * 7) * 0.4 +
        Math.sin(time * 13) * 0.2;

    controls.update();

    composer.render();
}

requestAnimationFrame(animate);

// ==================== WINDOW RESIZE ====================

// Update the camera and renderer when the window is resized.
window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    composer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
