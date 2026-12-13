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
scene.background = new THREE.Color('#344354');

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 2.7, 11.5);

// ==================== RENDERER ====================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// ==================== POST-PROCESSING ====================

const composer = new EffectComposer(renderer);

composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.38,
    0.4,
    1.1
);

composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ==================== ORBIT CONTROLS ====================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.target.set(0, 2.6, -1.5);
controls.update();

// ==================== ROOM DIMENSIONS ====================

const roomWidth = 14;
const roomDepth = 10.5;
const wallHeight = 5;
const wallThickness = 0.2;

const halfWidth = roomWidth / 2;
const halfDepth = roomDepth / 2;

const roofRise = 2.5;
const roofAngle = Math.atan(roofRise / halfDepth);
const roofLength = Math.sqrt(halfDepth ** 2 + roofRise ** 2);

const roofHeight = wallHeight + roofRise;
const roofMiddleHeight = wallHeight + roofRise / 2;

// Wall positions.
const leftWallX = -halfWidth;
const rightWallX = halfWidth - 0.1;
const backWallZ = -halfDepth + 0.1;
const leftWallSurfaceX = leftWallX + wallThickness;

// Window dimensions.
const windowStartZ = backWallZ;
const windowCount = 5;
const windowWidth = (roomDepth - 0.2) / windowCount;

const backWindowWidth = 2.5;
const backWindowStartX = halfWidth - backWindowWidth;
const backWindowCenterX = backWindowStartX + backWindowWidth / 2;

// ==================== FURNITURE POSITIONS ====================

const fireplaceBackZ = backWallZ + 0.1;

const tableX = halfWidth - 2.8;
const tableZ = 2.1;

const treeX = halfWidth - 1.9;
const treeZ = -halfDepth + 1.7;

// Shared alignment for the living area.
const sofaCenterZ = 0.7;
const sofaWidth = 6;

const carpetX = -2.45;
const carpetZ = sofaCenterZ;

const coffeeTableX = -1.95;
const coffeeTableZ = sofaCenterZ - 0.4;

// Wall decoration positions.
const wallLampHeight = 0.55;
const wallLampY = 3.0;

const wallLampPositions = [
    sofaCenterZ - 2.5,
    sofaCenterZ + 2.5
];

const picturePositions = [
    sofaCenterZ - 0.95,
    sofaCenterZ + 0.95
];

// ==================== ASSET LOADERS ====================

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

loader.setMeshoptDecoder(MeshoptDecoder);

const timer = new THREE.Timer();
timer.connect(document);

let fireMixer = null;

// ==================== HELPER FUNCTIONS ====================

// Load a GLB model.
function loadModel(name, onLoad) {
    loader.load(
        `/models/${name}.glb`,
        onLoad,
        undefined,
        error => console.error(`Error loading ${name}:`, error)
    );
}

// Create and position a mesh.
function createMesh(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    scene.add(mesh);

    return mesh;
}

// Create a rectangular box.
function createBox(width, height, depth, material, x, y, z) {
    return createMesh(
        new THREE.BoxGeometry(width, height, depth),
        material,
        x, y, z
    );
}

// Calculate model dimensions and center.
function getBounds(object) {
    const box = new THREE.Box3().setFromObject(object);

    return {
        box,
        size: box.getSize(new THREE.Vector3()),
        center: box.getCenter(new THREE.Vector3())
    };
}

// Scale a model proportionally.
function scaleToHeight(model, height) {
    const { size } = getBounds(model);

    model.scale.multiplyScalar(height / size.y);
}

// Adjust model dimensions independently.
function scaleToSize(model, width, height, depth) {
    const { size } = getBounds(model);

    model.scale.multiply(
        new THREE.Vector3(
            width / size.x,
            height / size.y,
            depth / size.z
        )
    );
}

// Center a model horizontally and align its base.
function placeModel(model, x, y, z) {
    const { box, center } = getBounds(model);

    model.position.x += x - center.x;
    model.position.y += y - box.min.y;
    model.position.z += z - center.z;
}

// Clone materials before modifying them.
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

// Create a point light.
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

// ==================== LIGHTING ====================

// Soft ambient lighting.
const ambientLight = new THREE.AmbientLight('#ffffff', 0.85);

scene.add(ambientLight);

// Cool moonlight entering through the windows.
const directionalLight = new THREE.DirectionalLight('#dce4f0', 0.8);

directionalLight.position.set(8, 7, -2);
scene.add(directionalLight);

// Additional soft lighting for the furniture.
const fillLight = new THREE.DirectionalLight('#ffffff', 0.65);

fillLight.position.set(0, 5, 8);
scene.add(fillLight);

// Living area lighting.
createPointLight(
    '#fff1e5',
    14,
    9,
    -4.5,
    3.2,
    sofaCenterZ
);

// Dining area lighting.
createPointLight(
    '#fff1e5',
    16,
    8,
    tableX,
    3.5,
    tableZ
);

// Warm fireplace lighting.
const fireplaceLight = createPointLight(
    '#ff993d',
    10,
    7,
    0,
    1.5,
    fireplaceBackZ + 1.5
);

// ==================== TEXTURES ====================

// Load diffuse, normal and roughness maps.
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

// Wooden floor and ceiling.
const floorTextures = loadTextures('wooden_floor', 'wood', 6, 3);
const ceilingTextures = loadTextures('wooden_floor', 'wood', 2.5, 5);

// Wooden beams, mantel and logs.
const beamTextures = loadTextures('wooden_beams', 'wood', 1, 2);

// Fireplace stone.
const stoneTextures = loadTextures('fireplace_stone', 'stone', 1, 1);

// Plastered interior walls.
const wallTextures = loadTextures('plastered_wall', 'wall', 3, 2);

// Rotate the floor textures.
Object.values(floorTextures).forEach(texture => {
    texture.center.set(0.5, 0.5);
    texture.rotation = 0;
});

// Rotate the ceiling textures.
Object.values(ceilingTextures).forEach(texture => {
    texture.center.set(0.5, 0.5);
    texture.rotation = Math.PI / 2;
});

// ==================== MATERIALS ====================

// Create a PBR material with adjustable brightness.
function createMaterial(
    textures,
    color,
    roughness,
    normalStrength,
    brightness = 1
) {
    return new THREE.MeshStandardMaterial({
        ...textures,

        color: new THREE.Color(color).multiplyScalar(brightness),

        normalScale: new THREE.Vector2(
            normalStrength,
            normalStrength
        ),

        roughness,
        metalness: 0
    });
}

const floorMaterial = createMaterial(
    floorTextures, '#a8a8a8', 0.85, 0.45, 1.4
);

const ceilingMaterial = createMaterial(
    ceilingTextures, '#a8a8a8', 0.85, 0.45, 1.4
);

// Charcoal wooden beams.
const beamMaterial = new THREE.MeshStandardMaterial({
    color: '#2c2929',
    normalMap: beamTextures.normalMap,
    roughnessMap: beamTextures.roughnessMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.9,
    metalness: 0
});

// Matte metal window frames.
const frameMaterial = new THREE.MeshStandardMaterial({
    color: '#2c2929',
    roughness: 0.65,
    metalness: 0.35
});

// Plastered walls.
const wallMaterial = createMaterial(
    wallTextures, '#595959', 1, 1, 4.0
);

const backWallMaterial = createMaterial(
    wallTextures, '#595959', 1, 0.65, 1.0
);

// Fireplace materials.
const stoneMaterial = createMaterial(
    stoneTextures, '#ded2c4', 1, 0.8, 1.8
);

const fireboxMaterial = createMaterial(
    stoneTextures, '#51443a', 1, 0.65
);

const mantelMaterial = createMaterial(
    beamTextures, '#b5a08a', 0.85, 0.4, 1.4
);

const logMaterial = createMaterial(
    beamTextures, '#665044', 1, 0.6
);

// Transparent window glass.
const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#aaccee',
    transparent: true,
    opacity: 0.08,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false
});

// Wooden picture frames.
const pictureFrameMaterial = new THREE.MeshStandardMaterial({
    color: '#594335',
    roughness: 0.9,
    metalness: 0
});

// ==================== FLOOR ====================

createBox(
    roomWidth, 0.2, roomDepth,
    floorMaterial,
    0, -0.1, 0
);

// ==================== BACK WALL ====================

// Leave space for the window behind the Christmas tree.
createBox(
    roomWidth - backWindowWidth,
    wallHeight,
    wallThickness,
    backWallMaterial,
    -backWindowWidth / 2,
    wallHeight / 2,
    backWallZ
);

// ==================== LEFT WALL ====================

// Create the wall outline including the roof section.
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

// Remove the exterior face for viewing from outside.
const wallPositions = leftWallGeometry.attributes.position;
const wallNormals = leftWallGeometry.attributes.normal;

const wallIndices = [];

for (let i = 0; i < wallPositions.count; i += 3) {
    if (wallNormals.getZ(i) > -0.99) {
        wallIndices.push(i, i + 1, i + 2);
    }
}

leftWallGeometry.setIndex(wallIndices);

// Normalize the wall UV coordinates.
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
    leftWallX, 0, 0
);

leftWall.rotation.y = Math.PI / 2;

// ==================== RIGHT PANORAMIC WINDOWS ====================

// Main vertical frames.
for (let i = 0; i <= windowCount; i++) {
    createBox(
        0.25, wallHeight, 0.22,
        frameMaterial,
        rightWallX,
        wallHeight / 2,
        windowStartZ + i * windowWidth
    );
}

// Bottom, top and middle horizontal frames.
createBox(
    0.25, 0.2, roomDepth,
    frameMaterial,
    rightWallX, 0.1, 0
);

createBox(
    0.25, 0.25, roomDepth,
    frameMaterial,
    rightWallX, wallHeight - 0.125, 0
);

createBox(
    0.12, 0.065, roomDepth,
    frameMaterial,
    rightWallX, wallHeight / 2 - 0.1, 0
);

// Thin vertical bars and glass panels.
for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;

    createBox(
        0.12, wallHeight - 0.2, 0.065,
        frameMaterial,
        rightWallX, wallHeight / 2, z
    );

    const glass = createMesh(
        new THREE.PlaneGeometry(windowWidth, wallHeight - 0.2),
        glassMaterial,
        rightWallX, wallHeight / 2, z
    );

    glass.rotation.y = Math.PI / 2;
}

// ==================== BACK WINDOW ====================

// Main vertical frames.
for (let i = 0; i < 2; i++) {
    createBox(
        0.22, wallHeight, 0.25,
        frameMaterial,
        backWindowStartX + i * (backWindowWidth - 0.1),
        wallHeight / 2,
        backWallZ
    );
}

// Bottom and top frames.
createBox(
    backWindowWidth, 0.2, 0.25,
    frameMaterial,
    backWindowCenterX, 0.1, backWallZ
);

createBox(
    backWindowWidth, 0.25, 0.25,
    frameMaterial,
    backWindowCenterX, wallHeight - 0.125, backWallZ
);

// Central vertical and horizontal bars.
createBox(
    0.065, wallHeight - 0.2, 0.12,
    frameMaterial,
    backWindowCenterX, wallHeight / 2, backWallZ
);

createBox(
    backWindowWidth, 0.065, 0.12,
    frameMaterial,
    backWindowCenterX, wallHeight / 2 - 0.1, backWallZ
);

// Back window glass.
createMesh(
    new THREE.PlaneGeometry(backWindowWidth, wallHeight - 0.2),
    glassMaterial,
    backWindowCenterX, wallHeight / 2, backWallZ
);

// ==================== UPPER PANORAMIC WINDOWS ====================

// Create triangular glass following the roof.
const triangleShape = new THREE.Shape();

triangleShape.moveTo(-halfDepth, 0);
triangleShape.lineTo(0, roofRise);
triangleShape.lineTo(halfDepth, 0);
triangleShape.closePath();

const upperGlass = createMesh(
    new THREE.ShapeGeometry(triangleShape),
    glassMaterial,
    rightWallX, wallHeight, 0
);

upperGlass.rotation.y = Math.PI / 2;

// Calculate the height of the upper window frames.
function getUpperFrameHeight(z) {
    return roofRise * (1 - Math.abs(z) / halfDepth);
}

// Main upper window frames.
for (let i = 1; i < windowCount; i++) {
    const z = windowStartZ + i * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.25, height, 0.22,
        frameMaterial,
        rightWallX,
        wallHeight + height / 2,
        z
    );
}

// Thin upper window bars.
for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.12, height, 0.065,
        frameMaterial,
        rightWallX,
        wallHeight + height / 2,
        z
    );
}

// Sloped window borders.
for (const side of [-1, 1]) {
    const roofFrame = createBox(
        0.25, 0.22, roofLength,
        frameMaterial,
        rightWallX,
        roofMiddleHeight,
        side * halfDepth / 2
    );

    roofFrame.rotation.x = side * roofAngle;
}

// ==================== CEILING AND BEAMS ====================

// Keep the front half open to view the interior.
const backCeiling = createBox(
    roomWidth, 0.2, roofLength,
    ceilingMaterial,
    0,
    roofMiddleHeight,
    -halfDepth / 2
);

backCeiling.rotation.x = -roofAngle;

// Main horizontal beam.
createBox(
    roomWidth, 0.45, 0.4,
    beamMaterial,
    0, roofHeight - 0.25, 0
);

// Distribute six beams across the ceiling.
const beamCount = 6;

for (let i = 0; i < beamCount; i++) {
    const x =
        -halfWidth + 0.2 +
        i * (roomWidth - 0.4) / (beamCount - 1);

    const beam = createBox(
        0.38, 0.45, roofLength,
        beamMaterial,
        x,
        roofMiddleHeight - 0.25,
        -halfDepth / 2
    );

    beam.rotation.x = -roofAngle;
}

// ==================== FIREPLACE ====================

const fireplaceWidth = 3.5;
const fireplaceDepth = 1.25;
const hearthHeight = 0.35;

const openingWidth = 2.2;
const openingHeight = 1.65;

const openingBottom = hearthHeight + 0.12;
const openingTop = openingBottom + openingHeight;

const pillarWidth = (fireplaceWidth - openingWidth) / 2;
const fireplaceZ = fireplaceBackZ + fireplaceDepth / 2;

// Create stone boxes with adjusted UV coordinates.
function stoneBox(width, height, depth, x, y, z) {
    const geometry = new THREE.BoxGeometry(
        width, height, depth
    );

    adjustBoxUV(geometry, width, height, depth);

    return createMesh(
        geometry,
        stoneMaterial,
        x, y, z
    );
}

// Stone hearth.
stoneBox(
    3.85, hearthHeight, 1.8,
    0,
    hearthHeight / 2,
    fireplaceBackZ + 0.9
);

// Projecting stone slab.
stoneBox(
    3.95, 0.12, 1.85,
    0,
    hearthHeight + 0.06,
    fireplaceBackZ + 0.925
);

// Two stone pillars.
for (const side of [-1, 1]) {
    stoneBox(
        pillarWidth,
        openingHeight,
        fireplaceDepth,
        side * (openingWidth + pillarWidth) / 2,
        openingBottom + openingHeight / 2,
        fireplaceZ
    );
}

// Back wall of the firebox.
createBox(
    openingWidth, openingHeight, 0.16,
    fireboxMaterial,
    0,
    openingBottom + openingHeight / 2,
    fireplaceBackZ + 0.12
);

// ==================== CHIMNEY ====================

const chimneyHeight = wallHeight + 0.5 - openingTop;

const chimneyGeometry = new THREE.BoxGeometry(
    fireplaceWidth,
    chimneyHeight,
    fireplaceDepth
);

const chimneyVertices = chimneyGeometry.attributes.position;

// Adjust the upper vertices to follow the ceiling.
for (let i = 0; i < chimneyVertices.count; i++) {
    if (chimneyVertices.getY(i) > 0) {
        const z = fireplaceZ + chimneyVertices.getZ(i);

        const ceilingY =
            wallHeight +
            (z + halfDepth) * roofRise / halfDepth;

        chimneyVertices.setY(
            i,
            ceilingY - 0.12 -
            (openingTop + chimneyHeight / 2)
        );
    }
}

chimneyVertices.needsUpdate = true;
chimneyGeometry.computeVertexNormals();

adjustBoxUV(
    chimneyGeometry,
    fireplaceWidth,
    chimneyHeight,
    fireplaceDepth
);

createMesh(
    chimneyGeometry,
    stoneMaterial,
    0,
    openingTop + chimneyHeight / 2,
    fireplaceZ
);

// ==================== WOODEN MANTEL ====================

createBox(
    3.75, 0.28, 0.55,
    mantelMaterial,
    0,
    openingTop + 0.48,
    fireplaceBackZ + fireplaceDepth + 0.12
);

// ==================== FIREPLACE LOGS ====================

// Create three wooden logs inside the fireplace.
for (let i = 0; i < 3; i++) {
    const log = createMesh(
        new THREE.CylinderGeometry(0.095, 0.12, 1.35, 12),
        logMaterial,
        0,
        openingBottom + 0.12 + i * 0.045,
        fireplaceBackZ + 0.65 + i * 0.14
    );

    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i - 1) * 0.22;
}

// ==================== ANIMATED FIRE ====================

loadModel('fire', gltf => {
    const fire = gltf.scene;
    const unwantedMeshes = [];

    // Keep only the flame meshes.
    fire.traverse(child => {
        if (!child.isMesh) return;

        if (child.material.name === 'fire') {
            child.material = new THREE.MeshBasicMaterial({
                color: new THREE.Color('#ff8c25').multiplyScalar(1.8),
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

    // Resize the fire using a group.
    const { size: fireSize } = getBounds(fire);

    const fireGroup = new THREE.Group();
    fireGroup.add(fire);

    fireGroup.scale.set(
        1.8 / fireSize.x,
        1.35 / fireSize.y,
        0.75 / fireSize.z
    );

    const fireX = 0;
    const fireY = openingBottom + 0.12;
    const fireZ = fireplaceBackZ + 0.72;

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

// ==================== CHRISTMAS TREE ====================

loadModel('christmas_tree', gltf => {
    const christmasTree = gltf.scene;

    scaleToHeight(christmasTree, 4.6);

    const { size } = getBounds(christmasTree);

    christmasTree.rotation.y = Math.PI / 4;

    placeModel(christmasTree, treeX, 0, treeZ);

    scene.add(christmasTree);

    const { box, center } = getBounds(christmasTree);

    // Small golden Christmas lights.
    const lightGeometry = new THREE.SphereGeometry(0.016, 8, 8);

    const lightMaterial = new THREE.MeshStandardMaterial({
        color: '#ffe0ad',
        emissive: '#ffbd65',
        emissiveIntensity: 3.5,
        roughness: 0.3
    });

    // Distribute the lights around the tree.
    for (let level = 0; level < 18; level++) {
        const heightRatio = 0.08 + level * 0.047;

        const radius =
            size.x / 2 *
            (1 - heightRatio) * 0.90;

        const count = Math.max(
            5,
            Math.round(24 * (1 - heightRatio))
        );

        for (let i = 0; i < count; i++) {
            const angle =
                i / count * Math.PI * 2 +
                level * 0.7;

            createMesh(
                lightGeometry,
                lightMaterial,
                center.x + Math.cos(angle) * radius,
                box.min.y + size.y * heightRatio,
                center.z + Math.sin(angle) * radius
            );
        }
    }

    // Illuminate nearby branches.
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

    // Load and clone the dining chair.
    loadModel('dining_chair', gltf => {
        const chairModel = gltf.scene;

        modifyMaterials(chairModel, material => {
            material.color?.set('#928276');
            material.roughness = 0.9;
            material.metalness = 0;
        });

        scaleToHeight(chairModel, 1.5);

        const tableRadius =
            Math.max(tableSize.x, tableSize.z) / 2;

        const chairDistance = tableRadius + 0.45;

        // Arrange four chairs around the table.
        for (let i = 0; i < 4; i++) {
            const chair = chairModel.clone();

            const angle = i * Math.PI / 2 + Math.PI / 4;

            const x =
                tableX + Math.cos(angle) * chairDistance;

            const z =
                tableZ + Math.sin(angle) * chairDistance;

            // Rotate each chair towards the table.
            chair.rotation.y = -angle - Math.PI / 2;

            placeModel(chair, x, 0, z);

            scene.add(chair);
        }
    });
});

// ==================== SOFA ====================

loadModel('sofa', gltf => {
    const sofa = gltf.scene;

    const { size } = getBounds(sofa);

    // Scale the sofa proportionally.
    sofa.scale.multiplyScalar(sofaWidth / size.x);

    // Rotate the sofa towards the living area.
    sofa.rotation.y = Math.PI / 2;

    const { box, center } = getBounds(sofa);

    // Align the sofa with the wall decorations.
    sofa.position.x += -halfWidth + 0.35 - box.min.x;
    sofa.position.y += -box.min.y;
    sofa.position.z += sofaCenterZ - center.z;

    // Preserve the original fabric textures.
    modifyMaterials(sofa, material => {
        material.color?.set('#b0b0b0');
        material.roughness = 1;
        material.metalness = 0;
    });

    scene.add(sofa);
});

// ==================== CARPET ====================

loadModel('carpet', gltf => {
    const carpet = gltf.scene;

    scaleToSize(carpet, 8.5, 0.045, 8.5);

    // Warm beige and taupe carpet.
    modifyMaterials(carpet, material => {
        material.color?.set('#d8c6af');
        material.roughness = 0.85;
        material.metalness = 0;
        material.aoMapIntensity = 0.5;
        material.emissiveIntensity = 0;
    });

    placeModel(carpet, carpetX, 0.005, carpetZ);

    scene.add(carpet);
});

// ==================== COFFEE TABLE ====================

loadModel('coffee_table', gltf => {
    const coffeeTable = gltf.scene;

    scaleToSize(coffeeTable, 2.0, 0.55, 1.75);

    // Natural walnut color.
    modifyMaterials(coffeeTable, material => {
        material.color?.set('#e8d2ba');
        material.roughness = 0.85;
        material.metalness = 0;
    });

    placeModel(
        coffeeTable,
        coffeeTableX,
        0.05,
        coffeeTableZ
    );

    scene.add(coffeeTable);
});

// ==================== WALL LAMPS ====================

loadModel('wall_lamp', gltf => {
    const lampModel = gltf.scene;

    // Adjust the material finish.
    modifyMaterials(lampModel, material => {
        material.roughness = 0.85;
        material.metalness = 0.1;
    });

    // Scale and rotate the cylindrical lamp.
    scaleToHeight(lampModel, wallLampHeight);

    lampModel.rotation.y = Math.PI / 2;

    const { size } = getBounds(lampModel);

    const lampX =
        leftWallSurfaceX + size.x / 2 + 0.01;

    // Place two lamps symmetrically above the sofa.
    wallLampPositions.forEach(z => {
        const lamp = lampModel.clone();

        placeModel(lamp, lampX, wallLampY, z);

        scene.add(lamp);

        // Create upward and downward wall lighting.
        for (const direction of [-1, 1]) {
            const light = new THREE.SpotLight(
                '#ffe2c4',
                4,
                3.5,
                Math.PI / 5,
                0.8,
                2
            );

            light.position.set(
                lampX + 0.15,
                wallLampY +
                    wallLampHeight / 2 +
                    direction * 0.3,
                z
            );

            light.target.position.set(
                leftWallSurfaceX,
                wallLampY +
                    wallLampHeight / 2 +
                    direction * 1.1,
                z
            );

            scene.add(light);
            scene.add(light.target);
        }
    });
});

// ==================== WALL ART ====================

// Create a framed photograph.
function createWallPicture(imagePath, z) {
    const pictureWidth = 1.65;
    const pictureHeight = 2.35;

    const frameThickness = 0.045;
    const frameDepth = 0.06;

    const pictureY = 3.0;

    const pictureGroup = new THREE.Group();

    // Load the photograph as a texture.
    const pictureTexture = textureLoader.load(imagePath);

    pictureTexture.colorSpace = THREE.SRGBColorSpace;

    pictureTexture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

    const pictureMaterial = new THREE.MeshStandardMaterial({
        map: pictureTexture,
        color: '#ffffff',
        roughness: 1,
        metalness: 0
    });

    // Create the photograph surface.
    const picture = new THREE.Mesh(
        new THREE.PlaneGeometry(
            pictureWidth,
            pictureHeight
        ),
        pictureMaterial
    );

    picture.position.z = frameDepth / 2;

    pictureGroup.add(picture);

    // Create an individual wooden frame piece.
    function addFramePart(width, height, x, y) {
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(
                width,
                height,
                frameDepth
            ),
            pictureFrameMaterial
        );

        frame.position.set(x, y, 0.02);

        pictureGroup.add(frame);
    }

    // Top and bottom frame pieces.
    for (const side of [-1, 1]) {
        addFramePart(
            pictureWidth + frameThickness * 2,
            frameThickness,
            0,
            side * (pictureHeight + frameThickness) / 2
        );
    }

    // Left and right frame pieces.
    for (const side of [-1, 1]) {
        addFramePart(
            frameThickness,
            pictureHeight,
            side * (pictureWidth + frameThickness) / 2,
            0
        );
    }

    // Rotate the photograph towards the room.
    pictureGroup.rotation.y = Math.PI / 2;

    pictureGroup.position.set(
        leftWallSurfaceX + 0.035,
        pictureY,
        z
    );

    scene.add(pictureGroup);
}

// Place the photographs between the lamps.
createWallPicture(
    '/textures/wall_art/picture_01.jpg',
    picturePositions[0]
);

createWallPicture(
    '/textures/wall_art/picture_02.jpg',
    picturePositions[1]
);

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

    // Simulate natural flickering firelight.
    fireplaceLight.intensity =
        10 +
        Math.sin(time * 7) * 0.4 +
        Math.sin(time * 13) * 0.2;

    controls.update();

    composer.render();
}

requestAnimationFrame(animate);

// ==================== WINDOW RESIZE ====================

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