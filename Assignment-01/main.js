import * as THREE from 'three';
import { createHelpers } from './helpers.js';
import { createDecorations } from './decorations.js';
import { createSnowfall } from './snowfall.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';


// ============================================================
// 01. SCENE, CAMERA AND RENDERER
// ============================================================

// The scene contains all objects, lights and groups in the cabin.
const scene = new THREE.Scene();
// Objects that disappear when viewing the cabin from the left.
const leftWallGroup = new THREE.Group();
scene.add(leftWallGroup);

scene.background = new THREE.Color('#27292d');

// Perspective projection makes distant objects appear smaller.
const camera = new THREE.PerspectiveCamera(
    60, window.innerWidth / window.innerHeight, 0.1, 100
);

camera.position.set(0, 4.8, 14.5);

// The renderer draws the scene from the camera viewpoint.
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// Bloom adds a soft glow to flames and illuminated bulbs.
const composer = new EffectComposer(renderer);

composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.22, 0.35, 1.2
);

composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// OrbitControls lets the user rotate, zoom and pan around the cabin.
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.target.set(0, 2.8, -1.2);
controls.update();


// ============================================================
// 02. ROOM DIMENSIONS AND FURNITURE POSITIONS
// ============================================================

const roomWidth = 14;
const roomDepth = 10.5;
const wallHeight = 5;
const wallThickness = 0.2;

const halfWidth = roomWidth / 2;
const halfDepth = roomDepth / 2;

const roofRise = 2.5;
const roofAngle = Math.atan(roofRise / halfDepth);
const roofLength = Math.hypot(halfDepth, roofRise);
const roofHeight = wallHeight + roofRise;
const roofMiddleHeight = wallHeight + roofRise / 2;

const leftWallX = -halfWidth;
const rightWallX = halfWidth - 0.1;
const backWallZ = -halfDepth + 0.1;
const leftWallSurfaceX = leftWallX + wallThickness;
const backWallSurfaceZ = backWallZ + wallThickness / 2;

// Windows
const windowStartZ = backWallZ;
const windowCount = 5;
const windowWidth = (roomDepth - 0.2) / windowCount;

const backWindowWidth = 2.5;
const backWindowStartX = halfWidth - backWindowWidth;
const backWindowCenterX = backWindowStartX + backWindowWidth / 2;

// Fireplace
const fireplaceBackZ = backWallZ + 0.1;
const fireplaceWidth = 3.5;
const fireplaceDepth = 1.25;
const fireplaceZ = fireplaceBackZ + fireplaceDepth / 2;

const hearthHeight = 0.35;
const openingWidth = 2.2;
const openingHeight = 1.65;
const openingBottom = hearthHeight + 0.12;
const openingTop = openingBottom + openingHeight;
const pillarWidth = (fireplaceWidth - openingWidth) / 2;

// Mantel surface used by Christmas decorations.
const mantelWidth = 3.75;
const mantelHeight = 0.28;
const mantelDepth = 0.55;
const mantelCenterY = openingTop + 0.48;
const mantelY = mantelCenterY + mantelHeight / 2;
const mantelZ = fireplaceBackZ + fireplaceDepth + 0.12;

// Dining area
const tableX = halfWidth - 2.95;
const tableZ = 1.7;
const diningTableHeight = 1.55;

// Christmas tree
const treeX = halfWidth - 2.4;
const treeZ = -halfDepth + 2.1;

// Living area
const sofaCenterZ = 0.7;
const sofaWidth = 6;

const carpetX = -2.45;
const carpetZ = sofaCenterZ + 0.35;

const coffeeTableX = -2;
const coffeeTableZ = sofaCenterZ;

// Wall fixtures
const wallLampHeight = 0.55;
const wallLampY = 3.5;

const wallLampPositions = [
    sofaCenterZ - 2.5,
    sofaCenterZ + 2.5
];

const picturePositions = [
    sofaCenterZ - 0.95,
    sofaCenterZ + 0.95
];


// ============================================================
// 03. LOADERS AND REUSABLE HELPERS
// ============================================================

const helpers = createHelpers(scene, renderer);
const {
    textureLoader,
    loadModel,
    createMesh,
    createBox,
    createCylinder,
    getBounds,
    scaleToHeight,
    scaleToSize,
    placeModel,
    modifyMaterials,
    adjustBoxUV,
    randomBetween,
    solidMaterial,
    createPointLight,
    addDownlight,
    loadTextures,
    createMaterial
} = helpers;

const timer = new THREE.Timer();
timer.connect(document);

let fireMixer = null;

function ceilingUnderside(z) {
    return roofHeight
        - Math.abs(z) * roofRise / halfDepth
        - 0.1 / Math.cos(roofAngle);
}


// ============================================================
// 04. LIGHTING
// ============================================================

// Cool ambient lighting for a winter evening atmosphere.
const ambientLight = new THREE.AmbientLight(
    '#b8cfea', 0.55
);

// Soft blue-gray illumination and neutral ground reflection.
const hemisphereLight = new THREE.HemisphereLight(
    '#c2d5ed', '#9b9690', 0.80
);

// Subtle moonlight entering from the panoramic windows.
const softFillLight = new THREE.DirectionalLight(
    '#b9d0ed', 0.65
);

softFillLight.position.set(3, 6, 8);
softFillLight.target.position.set(0, 1.5, -2);
softFillLight.castShadow = false;

scene.add(
    ambientLight,
    hemisphereLight,
    softFillLight,
    softFillLight.target
);

const fireplaceLight = createPointLight(
    '#ff993d', 10, 7,
    0, 1.5, fireplaceBackZ + 1.5
);


// ============================================================
// 05. TEXTURES AND MATERIALS
// ============================================================

const floorTextures = loadTextures('wooden_floor', 'wood', 6, 3);
const ceilingTextures = loadTextures('wooden_floor', 'wood', 2.5, 5);
const beamTextures = loadTextures('wooden_beams', 'wood', 1, 2);
const stoneTextures = loadTextures('fireplace_stone', 'stone', 1, 1);
const wallTextures = loadTextures('plastered_wall', 'wall', 3, 2);

Object.values(ceilingTextures).forEach(texture => {
    texture.center.set(0.5, 0.5);
    texture.rotation = Math.PI / 2;
});

const floorMaterial = createMaterial(
    floorTextures, '#a8a8a8', 0.85, 0.45, 1.4
);

const ceilingMaterial = createMaterial(
    ceilingTextures, '#a8a8a8', 0.85, 0.45, 1.4
);

const beamMaterial = new THREE.MeshStandardMaterial({
    color: '#2c2929',
    normalMap: beamTextures.normalMap,
    roughnessMap: beamTextures.roughnessMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.9,
    metalness: 0
});

const frameMaterial = solidMaterial('#2c2929', 0.65, 0.35);

const wallMaterial = createMaterial(
    wallTextures, '#595959', 1, 1, 4
);

const backWallMaterial = createMaterial(
    wallTextures, '#595959', 1, 0.65
);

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

const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#aaccee',
    transparent: true,
    opacity: 0.08,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false
});

const pictureFrameMaterial = solidMaterial('#594335', 0.9);
const fixtureBlack = solidMaterial('#1c1b19', 0.65, 0.35);


// ============================================================
// 06. ROOM ARCHITECTURE
// ============================================================

// Floor and solid back wall.
createBox(
    roomWidth, 0.2, roomDepth,
    floorMaterial, 0, -0.1, 0
);

createBox(
    roomWidth - backWindowWidth,
    wallHeight,
    wallThickness,
    backWallMaterial,
    -backWindowWidth / 2,
    wallHeight / 2,
    backWallZ
);

// Left wall follows the shape of the pitched roof.
const leftWallShape = new THREE.Shape();

leftWallShape.moveTo(-halfDepth, 0);
leftWallShape.lineTo(halfDepth, 0);
leftWallShape.lineTo(halfDepth, wallHeight);
leftWallShape.lineTo(0, roofHeight);
leftWallShape.lineTo(-halfDepth, wallHeight);
leftWallShape.closePath();

const leftWallGeometry = new THREE.ExtrudeGeometry(
    leftWallShape,
    { depth: wallThickness, bevelEnabled: false }
);

// Remove the exterior face for the open architectural view.
const wallPositions = leftWallGeometry.attributes.position;
const wallNormals = leftWallGeometry.attributes.normal;
const wallIndices = [];

for (let i = 0; i < wallPositions.count; i += 3) {
    if (wallNormals.getZ(i) > -0.99) {
        wallIndices.push(i, i + 1, i + 2);
    }
}

leftWallGeometry.setIndex(wallIndices);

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
    leftWallGeometry, wallMaterial, leftWallX, 0, 0
);

leftWall.rotation.y = Math.PI / 2;
leftWallGroup.add(leftWall);


// Right panoramic windows

for (let i = 0; i <= windowCount; i++) {
    createBox(
        0.25, wallHeight, 0.22,
        frameMaterial,
        rightWallX, wallHeight / 2,
        windowStartZ + i * windowWidth
    );
}

createBox(
    0.25, 0.2, roomDepth,
    frameMaterial, rightWallX, 0.1, 0
);

createBox(
    0.25, 0.25, roomDepth,
    frameMaterial, rightWallX, wallHeight - 0.125, 0
);

createBox(
    0.12, 0.065, roomDepth,
    frameMaterial, rightWallX, wallHeight / 2 - 0.1, 0
);

for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;

    createBox(
        0.12, wallHeight - 0.2, 0.065,
        frameMaterial, rightWallX, wallHeight / 2, z
    );

    const glass = createMesh(
        new THREE.PlaneGeometry(windowWidth, wallHeight - 0.2),
        glassMaterial, rightWallX, wallHeight / 2, z
    );

    glass.rotation.y = Math.PI / 2;
}


// Back window behind the Christmas tree

for (let i = 0; i < 2; i++) {
    createBox(
        0.22, wallHeight, 0.25,
        frameMaterial,
        backWindowStartX + i * (backWindowWidth - 0.1),
        wallHeight / 2, backWallZ
    );
}

createBox(
    backWindowWidth, 0.2, 0.25,
    frameMaterial, backWindowCenterX, 0.1, backWallZ
);

createBox(
    backWindowWidth, 0.25, 0.25,
    frameMaterial, backWindowCenterX,
    wallHeight - 0.125, backWallZ
);

createBox(
    0.065, wallHeight - 0.2, 0.12,
    frameMaterial, backWindowCenterX,
    wallHeight / 2, backWallZ
);

createBox(
    backWindowWidth, 0.065, 0.12,
    frameMaterial, backWindowCenterX,
    wallHeight / 2 - 0.1, backWallZ
);

createMesh(
    new THREE.PlaneGeometry(backWindowWidth, wallHeight - 0.2),
    glassMaterial, backWindowCenterX,
    wallHeight / 2, backWallZ
);


// Upper triangular windows

const triangleShape = new THREE.Shape();

triangleShape.moveTo(-halfDepth, 0);
triangleShape.lineTo(0, roofRise);
triangleShape.lineTo(halfDepth, 0);
triangleShape.closePath();

const upperGlass = createMesh(
    new THREE.ShapeGeometry(triangleShape),
    glassMaterial, rightWallX, wallHeight, 0
);

upperGlass.rotation.y = Math.PI / 2;

function getUpperFrameHeight(z) {
    return roofRise * (1 - Math.abs(z) / halfDepth);
}

for (let i = 1; i < windowCount; i++) {
    const z = windowStartZ + i * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.25, height, 0.22,
        frameMaterial, rightWallX,
        wallHeight + height / 2, z
    );
}

for (let i = 0; i < windowCount; i++) {
    const z = windowStartZ + (i + 0.5) * windowWidth;
    const height = getUpperFrameHeight(z);

    createBox(
        0.12, height, 0.065,
        frameMaterial, rightWallX,
        wallHeight + height / 2, z
    );
}

for (const side of [-1, 1]) {
    const roofFrame = createBox(
        0.25, 0.22, roofLength,
        frameMaterial, rightWallX,
        roofMiddleHeight, side * halfDepth / 2
    );

    roofFrame.rotation.x = side * roofAngle;
}


// Wooden ceiling and structural beams

// The front half remains open so the room is visible.
const backCeiling = createBox(
    roomWidth, 0.2, roofLength,
    ceilingMaterial, 0,
    roofMiddleHeight, -halfDepth / 2
);

backCeiling.rotation.x = -roofAngle;

createBox(
    roomWidth, 0.45, 0.4,
    beamMaterial, 0, roofHeight - 0.25, 0
);

const beamCount = 6;

for (let i = 0; i < beamCount; i++) {
    const x = -halfWidth + 0.2
        + i * (roomWidth - 0.4) / (beamCount - 1);

    const beam = createBox(
        0.38, 0.45, roofLength,
        beamMaterial, x,
        roofMiddleHeight - 0.25, -halfDepth / 2
    );

    beam.rotation.x = -roofAngle;
}


// ============================================================
// 07. STONE FIREPLACE AND ANIMATED FIRE
// ============================================================

function stoneBox(width, height, depth, x, y, z) {
    const geometry = new THREE.BoxGeometry(width, height, depth);

    adjustBoxUV(geometry, width, height, depth);

    return createMesh(geometry, stoneMaterial, x, y, z);
}

// Hearth and projecting stone platform.
stoneBox(
    3.85, hearthHeight, 1.8,
    0, hearthHeight / 2, fireplaceBackZ + 0.9
);

stoneBox(
    3.95, 0.12, 1.85,
    0, hearthHeight + 0.06, fireplaceBackZ + 0.925
);

for (const side of [-1, 1]) {
    stoneBox(
        pillarWidth, openingHeight, fireplaceDepth,
        side * (openingWidth + pillarWidth) / 2,
        openingBottom + openingHeight / 2,
        fireplaceZ
    );
}

createBox(
    openingWidth, openingHeight, 0.16,
    fireboxMaterial,
    0, openingBottom + openingHeight / 2,
    fireplaceBackZ + 0.12
);

// Shape the chimney to meet the sloped ceiling.
const chimneyHeight = wallHeight + 0.5 - openingTop;

const chimneyGeometry = new THREE.BoxGeometry(
    fireplaceWidth, chimneyHeight, fireplaceDepth
);

const chimneyVertices = chimneyGeometry.attributes.position;

for (let i = 0; i < chimneyVertices.count; i++) {
    if (chimneyVertices.getY(i) > 0) {
        const z = fireplaceZ + chimneyVertices.getZ(i);

        const ceilingY = wallHeight
            + (z + halfDepth) * roofRise / halfDepth;

        chimneyVertices.setY(
            i,
            ceilingY - 0.12
                - (openingTop + chimneyHeight / 2)
        );
    }
}

chimneyVertices.needsUpdate = true;
chimneyGeometry.computeVertexNormals();

adjustBoxUV(
    chimneyGeometry,
    fireplaceWidth, chimneyHeight, fireplaceDepth
);

createMesh(
    chimneyGeometry, stoneMaterial,
    0, openingTop + chimneyHeight / 2, fireplaceZ
);

createBox(
    mantelWidth, mantelHeight, mantelDepth,
    mantelMaterial, 0, mantelCenterY, mantelZ
);

// Logs inside the firebox.
for (let i = 0; i < 3; i++) {
    const log = createCylinder(
        0.095, 0.12, 1.35, logMaterial,
        0,
        openingBottom + 0.12 + i * 0.045,
        fireplaceBackZ + 0.65 + i * 0.14,
        scene, 12
    );

    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i - 1) * 0.22;
}

// Preserve the animation from the existing fire GLB.
loadModel('fire', gltf => {
    const fire = gltf.scene;
    const unwantedMeshes = [];

    fire.traverse(child => {
        if (!child.isMesh) return;

        if (child.material?.name === 'fire') {
            child.material = new THREE.MeshBasicMaterial({
                color: new THREE.Color('#ff8c25').multiplyScalar(1.8),
                transparent: true,
                opacity: 0.85,
                side: THREE.DoubleSide,
                depthWrite: false,
                depthTest: true,
                blending: THREE.AdditiveBlending
            });

            child.castShadow = false;
            child.receiveShadow = false;
        } else {
            unwantedMeshes.push(child);
        }
    });

    unwantedMeshes.forEach(mesh => mesh.removeFromParent());

    const { size } = getBounds(fire);

    if (!size.x || !size.y || !size.z) return;

    const fireGroup = new THREE.Group();
    fireGroup.add(fire);

    fireGroup.scale.set(
        1.8 / size.x,
        1.35 / size.y,
        0.75 / size.z
    );

    const fireY = openingBottom + 0.12;
    const fireZ = fireplaceBackZ + 0.72;

    placeModel(fireGroup, 0, fireY, fireZ);
    scene.add(fireGroup);

    fireplaceLight.position.set(
        0, fireY + 0.5, fireZ + 0.15
    );

    if (gltf.animations.length) {
        fireMixer = new THREE.AnimationMixer(fire);

        fireMixer.clipAction(gltf.animations[0])
            .setLoop(THREE.LoopRepeat, Infinity)
            .play();
    }
});


// ============================================================
// 08. CHRISTMAS TREE
// ============================================================

const fairyLightMaterial = new THREE.MeshStandardMaterial({
    color: '#ffe0ad',
    emissive: '#ffbd65',
    emissiveIntensity: 2.8,
    roughness: 0.3
});

const fairyLightGeometry = new THREE.SphereGeometry(
    0.016, 8, 8
);

function createFairyLight(x, y, z, parent = scene) {
    const bulb = createMesh(
        fairyLightGeometry, fairyLightMaterial,
        x, y, z, parent
    );

    bulb.castShadow = false;
    bulb.receiveShadow = false;

    return bulb;
}

loadModel('christmas_tree', gltf => {
    const tree = gltf.scene;

    scaleToHeight(tree, 4.8);

    tree.scale.x *= 1.3;
    tree.scale.z *= 1.3;
    tree.rotation.y = Math.PI / 4;

    placeModel(tree, treeX, 0, treeZ);
    scene.add(tree);

    const { box, size, center } = getBounds(tree);

    // Follow the tapered shape of the tree.
    for (let level = 0; level < 18; level++) {
        const heightRatio = 0.08 + level * 0.047;

        const radiusX = size.x / 2
            * (1 - heightRatio) * 0.6;

        const radiusZ = size.z / 2
            * (1 - heightRatio) * 0.6;

        const count = Math.max(
            5, Math.round(24 * (1 - heightRatio))
        );

        for (let i = 0; i < count; i++) {
            const angle = i / count * Math.PI * 2 + level * 0.7;

            createFairyLight(
                center.x + Math.cos(angle) * radiusX,
                box.min.y + size.y * heightRatio,
                center.z + Math.sin(angle) * radiusZ
            );
        }
    }

    // A few subtle lights instead of hundreds of point lights.
    for (let i = 0; i < 3; i++) {
        createPointLight(
            '#ffc078', 0.25, 2.5,
            center.x,
            box.min.y + size.y * (0.2 + i * 0.25),
            center.z + 0.8
        );
    }
});


// ============================================================
// 09. FURNITURE
// ============================================================

// Dining table and four chairs

loadModel('dining_table', gltf => {
    const table = gltf.scene;

    modifyMaterials(table, material => {
        material.color?.set('#ffffff');
        material.roughness = 0.85;
        material.metalness = 0;
    });

    scaleToSize(table, 3.1, diningTableHeight, 3.1);
    placeModel(table, tableX, 0, tableZ);
    scene.add(table);

    const { size } = getBounds(table);

    loadModel('dining_chair', gltf => {
        const chairModel = gltf.scene;

        modifyMaterials(chairModel, material => {
            material.color?.set('#5b5b5b');
            material.roughness = 0.9;
            material.metalness = 0;
        });

        // Scale the original chair proportionally before cloning it.
        scaleToHeight(chairModel, 1.75);

        const chairDistance = Math.max(size.x, size.z) / 2 + 0.15;

        for (let i = 0; i < 4; i++) {
            const chair = chairModel.clone(true);
            // Four equally spaced angles, starting at 45 degrees.
            const angle = i * Math.PI / 2 + Math.PI / 4;

            // Rotate the chair to face the table center.
            chair.rotation.y = -angle - Math.PI / 2;

            // Sine and cosine calculate its position on the circle.

            placeModel(
                chair,
                tableX + Math.cos(angle) * chairDistance,
                0,
                tableZ + Math.sin(angle) * chairDistance
            );

            scene.add(chair);
        }
    });
});



// Sofa and pillow recoloring

// Tint brighter texture pixels while preserving fabric details.
function tintPillowTexture(texture) {
    const image = texture.image;

    if (!image?.width || !image?.height) return texture;

    const canvas = document.createElement('canvas');

    canvas.width = image.width;
    canvas.height = image.height;

    const ctx = canvas.getContext('2d');

    if (!ctx) return texture;

    ctx.drawImage(image, 0, 0);

    const imageData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    const pixels = imageData.data;

    // Warm beige pillow color: #D3AC8D
    const tint = [211 / 255, 172 / 255, 141 / 255];

    for (let i = 0; i < pixels.length; i += 4) {
        const brightness = (
            pixels[i] + pixels[i + 1] + pixels[i + 2]
        ) / 3;

        const strength = THREE.MathUtils.smoothstep(
            brightness, 110, 175
        );

        for (let channel = 0; channel < 3; channel++) {
            pixels[i + channel] *=
                1 - strength * (1 - tint[channel]);
        }
    }

    ctx.putImageData(imageData, 0, 0);

    const result = texture.clone();

    result.image = canvas;
    result.needsUpdate = true;

    return result;
}

loadModel('sofa', gltf => {
    const sofa = gltf.scene;
    const { size } = getBounds(sofa);

    sofa.scale.multiplyScalar(sofaWidth / size.x);
    sofa.rotation.y = Math.PI / 2;

    const { box, center } = getBounds(sofa);

    sofa.position.x += -halfWidth + 0.35 - box.min.x;
    sofa.position.y -= box.min.y;
    sofa.position.z += sofaCenterZ - center.z;

    const textureCache = new Map();

    modifyMaterials(sofa, material => {
        material.color?.set('#b0b0b0');
        material.roughness = 1;
        material.metalness = 0;

        if (material.map) {
            const original = material.map;

            if (!textureCache.has(original)) {
                textureCache.set(
                    original,
                    tintPillowTexture(original)
                );
            }

            material.map = textureCache.get(original);
            material.needsUpdate = true;
        }
    });

    scene.add(sofa);
});


// Sofa blanket

loadModel('blanket', gltf => {
    const blanket = gltf.scene;
    const unwantedMeshes = [];

    blanket.traverse(child => {
        if (
            child.isMesh &&
            child.name !== 'blanket_01_blanket_0'
        ) {
            unwantedMeshes.push(child);
        }
    });

    unwantedMeshes.forEach(mesh => mesh.removeFromParent());

    modifyMaterials(blanket, material => {
        material.color?.set('#d3ac8d');
        material.roughness = 1;
        material.metalness = 0;
        material.side = THREE.DoubleSide;
    });

    blanket.rotation.y = Math.PI / 2;

    const group = new THREE.Group();
    group.add(blanket);

    scaleToSize(group, 1.40, 1.55, 1.25);
    placeModel(group, -4.6, -0.15, sofaCenterZ + 1.85);

    scene.add(group);
});


// Carpet

loadModel('carpet', gltf => {
    const carpet = gltf.scene;

    scaleToSize(carpet, 8.5, 0.045, 7.2);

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


// Two natural wooden coffee tables

loadModel('coffee_table', gltf => {
    const model = gltf.scene;

    modifyMaterials(model, material => {
        material.color?.set('#d1d1d1');
        material.roughness = 0.85;
        material.metalness = 0;
    });

    const tables = [
        {
            size: [3.3, 0.78, 3],
            x: coffeeTableX,
            z: coffeeTableZ - 0.65,
            rotation: Math.PI / 8
        },
        {
            size: [2.5, 0.60, 2.3],
            x: coffeeTableX + 0.95,
            z: coffeeTableZ + 0.85,
            rotation: -Math.PI / 6
        }
    ];

    tables.forEach(config => {
        const table = model.clone(true);

        scaleToSize(table, ...config.size);
        table.rotation.y = config.rotation;

        placeModel(table, config.x, 0.05, config.z);
        scene.add(table);
    });
});


// ============================================================
// 10. WALL LAMPS AND ARTWORK
// ============================================================

loadModel('wall_lamp', gltf => {
    const model = gltf.scene;

    modifyMaterials(model, material => {
        material.roughness = 0.85;
        material.metalness = 0.1;
    });

    scaleToHeight(model, wallLampHeight);
    model.rotation.y = Math.PI / 2;

    const { size } = getBounds(model);

    const lampX = leftWallSurfaceX + size.x / 2 + 0.01;

    wallLampPositions.forEach(z => {
        const lamp = model.clone(true);

        placeModel(lamp, lampX, wallLampY, z);
        leftWallGroup.add(lamp);

        // Each sconce illuminates the wall above and below.
        for (const direction of [-1, 1]) {
            const light = new THREE.SpotLight(
                '#ffe2c4', 4, 3.5, Math.PI / 5, 0.8, 2
            );

            light.position.set(
                lampX + 0.15,
                wallLampY + wallLampHeight / 2 + direction * 0.3,
                z
            );

            light.target.position.set(
                leftWallSurfaceX,
                wallLampY + wallLampHeight / 2 + direction * 1.1,
                z
            );

            scene.add(light, light.target);
        }
    });
});

function createWallPicture(imagePath, z) {
    const width = 1.65;
    const height = 2.35;
    const thickness = 0.045;
    const depth = 0.06;

    const group = new THREE.Group();

    const texture = textureLoader.load(imagePath);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const material = new THREE.MeshStandardMaterial({
        map: texture,
        color: '#998b7c',
        roughness: 1,
        metalness: 0
    });

    createMesh(
        new THREE.PlaneGeometry(width, height),
        material, 0, 0, depth / 2, group
    );

    for (const side of [-1, 1]) {
        createBox(
            width + thickness * 2, thickness, depth,
            pictureFrameMaterial,
            0, side * (height + thickness) / 2,
            0.02, group
        );

        createBox(
            thickness, height, depth,
            pictureFrameMaterial,
            side * (width + thickness) / 2,
            0, 0.02, group
        );
    }

    group.rotation.y = Math.PI / 2;
    group.position.set(leftWallSurfaceX + 0.035, 3.45, z);

    leftWallGroup.add(group);
}

picturePositions.forEach((z, i) => {
    createWallPicture(
        `/textures/wall_art/picture_0${i + 1}.jpg`, z
    );
});


// ============================================================
// 11. CEILING AND DINING LIGHTS
// ============================================================

// Three compact spotlights mounted on a horizontal track.
const trackZ = -2;
const trackX = 0;
const trackLength = 7.2;
const trackHeight = 0.045;
const trackDepth = 0.075;

const spotlightRadius = 0.115;
const spotlightHeight = 0.32;
const connectorHeight = 0.06;

const trackY = ceilingUnderside(trackZ) - 0.46;

const trackMaterial = solidMaterial('#191919', 0.8, 0.2);

const lensMaterial = new THREE.MeshStandardMaterial({
    color: '#ffe0b5',
    emissive: '#ffd6a0',
    emissiveIntensity: 1.8,
    roughness: 0.5
});

createBox(
    trackLength, trackHeight, trackDepth,
    trackMaterial, trackX, trackY, trackZ
);

[-2.8, 0, 2.8].forEach(offset => {
    const x = trackX + offset;

    createCylinder(
        0.035, 0.035, connectorHeight,
        trackMaterial, x,
        trackY - trackHeight / 2 - connectorHeight / 2,
        trackZ
    );

    const bodyY = trackY
        - trackHeight / 2
        - connectorHeight
        - spotlightHeight / 2;

    createCylinder(
        spotlightRadius, spotlightRadius, spotlightHeight,
        trackMaterial, x, bodyY, trackZ
    );

    const lensY = bodyY - spotlightHeight / 2;

    const lens = createCylinder(
        spotlightRadius * 0.78,
        spotlightRadius * 0.78,
        0.012,
        lensMaterial, x, lensY - 0.006, trackZ
    );

    lens.castShadow = false;

    addDownlight(
        x, lensY - 0.025, trackZ,
        x, 0.5, trackZ + 1,
        65, Math.PI / 3
    );
});


// Single dining pendant, centered above the table.

loadModel('dining_lamp', gltf => {
    const lamp = gltf.scene;
    const group = new THREE.Group();

    group.add(lamp);

    const lampBottom = 3.55;
    const ceilingY = ceilingUnderside(tableZ);

    const { size } = getBounds(group);

    group.scale.multiplyScalar(
        1.25 / Math.max(size.x, size.z)
    );

    const height = getBounds(group).size.y;

    if (height > ceilingY - lampBottom) {
        group.scale.y *= (ceilingY - lampBottom) / height;
    }

    modifyMaterials(lamp, material => {
        const name = material.name || '';

        material.emissiveIntensity = 0;

        if (/bulb|emissive|diffuser|luminous/i.test(name)) {
            material.color?.set('#ffe2b0');
            material.emissive?.set('#ffbf70');
            material.emissiveIntensity = 0.8;
        } else if (/interior|inner|brass|gold|bronze/i.test(name)) {
            material.color?.set('#c9a36b');
            material.metalness = 0.3;
            material.roughness = 0.6;
        } else {
            material.color?.set('#1c1b19');
            material.roughness = 0.85;
            material.metalness = 0.1;
        }
    });

    placeModel(group, tableX, lampBottom, tableZ);
    scene.add(group);

    const top = getBounds(group).box.max.y;
    const cableLength = ceilingY - top;

    if (cableLength > 0.02) {
        createCylinder(
            0.012, 0.012, cableLength,
            fixtureBlack, tableX,
            top + cableLength / 2, tableZ,
            scene, 12
        );
    }

    // Softer dining illumination preserves the evening atmosphere.
    addDownlight(
        tableX, lampBottom - 0.02, tableZ,
        tableX, diningTableHeight, tableZ,
        14, Math.PI / 3
    );
});


// ============================================================
// 12. CHARCOAL SLATTED WALL AND CONCEALED LED LIGHTING
// ============================================================

const slatMaterial = solidMaterial('#201d1d', 0.9);
const slatBackgroundMaterial = solidMaterial('#1c1c1c', 1);

const slatWidth = 0.14;
const slatGap = 0.035;
const slatDepth = 0.045;
const slatHeight = wallHeight - 0.15;

const slatZ = backWallSurfaceZ + 0.025 + slatDepth / 2;

const ledCoverMaterial = solidMaterial('#252525', 0.95);

const ledStripMaterial = new THREE.MeshStandardMaterial({
    color: '#ffd6a0',
    emissive: '#ffbd75',
    emissiveIntensity: 2.2,
    roughness: 0.5
});

const ledY = wallHeight - 0.18;
const ledZ = backWallSurfaceZ + 0.22;

function createSlatPanel(startX, endX) {
    const width = endX - startX;
    const centerX = (startX + endX) / 2;

    createBox(
        width, wallHeight, 0.025,
        slatBackgroundMaterial,
        centerX, wallHeight / 2,
        backWallSurfaceZ + 0.013
    );

    const count = Math.floor(
        (width + slatGap) / (slatWidth + slatGap)
    );

    const totalWidth = count * slatWidth
        + (count - 1) * slatGap;

    const firstX = centerX - totalWidth / 2 + slatWidth / 2;

    const geometry = new THREE.BoxGeometry(
        slatWidth, slatHeight, slatDepth
    );

    for (let i = 0; i < count; i++) {
        const slat = createMesh(
            geometry, slatMaterial,
            firstX + i * (slatWidth + slatGap),
            slatHeight / 2, slatZ
        );

        slat.castShadow = false;
    }

    createPanelLighting(startX, endX);
}

function createPanelLighting(startX, endX) {
    const width = endX - startX;
    const centerX = (startX + endX) / 2;

    // Hide the LED strip behind a charcoal cover.
    const cover = createBox(
        width, 0.15, 0.30,
        ledCoverMaterial,
        centerX, ledY + 0.075,
        backWallSurfaceZ + 0.16
    );

    const lip = createBox(
        width, 0.10, 0.035,
        ledCoverMaterial,
        centerX, ledY - 0.025,
        backWallSurfaceZ + 0.30
    );

    const strip = createBox(
        width - 0.06, 0.018, 0.045,
        ledStripMaterial,
        centerX, ledY - 0.015, ledZ
    );

    [cover, lip, strip].forEach(mesh => {
        mesh.castShadow = false;
    });

    strip.receiveShadow = false;

    // Overlapping spotlights approximate continuous wall washing.
    const lightCount = Math.ceil(width / 0.45);

    for (let i = 0; i < lightCount; i++) {
        const x = startX + (i + 0.5) * width / lightCount;

        const light = new THREE.SpotLight(
            '#ffd6a0', 2.8, 6, Math.PI / 2.5, 1, 2
        );

        light.position.set(
            x, ledY - 0.08, backWallSurfaceZ + 0.50
        );

        light.target.position.set(
            x, 1.6, backWallSurfaceZ + 0.09
        );

        light.castShadow = false;

        scene.add(light, light.target);
    }
}

createSlatPanel(
    leftWallSurfaceX + 0.02,
    -fireplaceWidth / 2
);

createSlatPanel(
    fireplaceWidth / 2,
    backWindowStartX - 0.12
);


// ============================================================
// 13. DECORATION HELPERS, SHELVES AND FIREWOOD
// ============================================================

const {

    createFirewoodRack,

    createCandle,

    createLantern,

    createChristmasGarland,

    createPresent,

    createTrailingPlant,

    updateCandles

} = createDecorations(scene, helpers, createFairyLight, mantelY, mantelZ);

// ============================================================
// FLOATING WALNUT SHELVES AND DECORATIONS
// ============================================================

{
    const width = 3.4;
    const depth = 0.48;
    const thickness = 0.19;

    const x = (leftWallSurfaceX - fireplaceWidth / 2) / 2;
    const z = backWallSurfaceZ + 0.075 + depth / 2;

    const lowerY = 2.15;
    const upperY = 3.35;

    const shelfMaterial = createMaterial(
        beamTextures, '#503422', 0.88, 0.25
    );

    const ledMaterial = new THREE.MeshStandardMaterial({
        color: '#ffcf91',
        emissive: '#ffbd75',
        emissiveIntensity: 1.5,
        roughness: 0.5
    });

    // Walnut shelves with concealed warm lighting.
    for (const y of [lowerY, upperY]) {
        createBox(
            width, thickness, depth,
            shelfMaterial, x, y, z
        );

        createBox(
            width - 0.16, 0.015, 0.035,
            ledMaterial,
            x, y - thickness / 2, z - 0.12
        );

        for (const offset of [-1, 0, 1]) {
            const light = new THREE.SpotLight(
                '#ffd09a', 1.8, 2,
                Math.PI / 3, 0.9, 2
            );

            light.position.set(
                x + offset,
                y - thickness / 2 - 0.025,
                z + 0.02
            );

            light.target.position.set(
                x + offset,
                y - 0.85,
                backWallSurfaceZ + 0.08
            );

            scene.add(light, light.target);
        }
    }

    // --------------------------------------------------------
    // Standing books on the upper shelf
    // --------------------------------------------------------

    const bookColors = [
        '#b5a18a',
        '#776352',
        '#c5b9a5',
        '#8b806d',
        '#52473c'
    ];

    const bookHeights = [
        0.63, 0.72, 0.55, 0.67, 0.60
    ];

    const pageMaterial = solidMaterial('#c7bba6', 1);

    bookColors.forEach((color, i) => {
        const book = new THREE.Group();

        const bookWidth = 0.14;
        const bookHeight = bookHeights[i];
        const bookDepth = 0.34;

        const coverMaterial = solidMaterial(color, 0.95);

        // Book covers.
        for (const side of [-1, 1]) {
            createBox(
                0.014, bookHeight, bookDepth,
                coverMaterial,
                side * bookWidth / 2,
                bookHeight / 2, 0, book
            );
        }

        // Paper pages.
        createBox(
            bookWidth - 0.015,
            bookHeight - 0.025,
            bookDepth - 0.025,
            pageMaterial,
            0, bookHeight / 2, -0.008, book
        );

        // Visible book spine.
        createBox(
            bookWidth + 0.014,
            bookHeight, 0.025,
            coverMaterial,
            0, bookHeight / 2,
            bookDepth / 2, book
        );

        book.position.set(
            x + 0.65 + i * 0.16,
            upperY + thickness / 2,
            z
        );

        scene.add(book);
    });

    // --------------------------------------------------------
    // Reindeer figurine on the lower shelf
    // --------------------------------------------------------

    loadModel('reindeer', gltf => {
        const reindeer = gltf.scene;

        scaleToHeight(reindeer, 0.72);
        reindeer.rotation.y = Math.PI;

        reindeer.traverse(child => {
            if (!child.isMesh) return;

            child.material = new THREE.MeshStandardMaterial({
                color: '#ac977e',
                roughness: 0.75,
                metalness: 0.25
            });
        });

        placeModel(
            reindeer,
            x + 0.85,
            lowerY + thickness / 2,
            z
        );

        scene.add(reindeer);
    });

    // --------------------------------------------------------
    // Trailing plant on the upper shelf
    // --------------------------------------------------------

    createTrailingPlant(x - 1.05, upperY + thickness / 2, z);
}

// Low rack on the left side of the fireplace.
const firewoodRack = createFirewoodRack(
    (leftWallSurfaceX - fireplaceWidth / 2) / 2,
    backWallZ + 0.65
);


// ============================================================
// 14. MANTEL LANTERN
// ============================================================

// Small lantern on the left side of the fireplace mantel.
const mantelLantern = createLantern(
    -1.52, mantelY, mantelZ,
    1.0, 0.35
);


// ============================================================
// 15. CHRISTMAS WREATH
// ============================================================

// Instanced pine needles reduce draw calls while creating
// more natural foliage than a collection of green spheres.

// Vertical Christmas wreath on the stone chimney.
{
    const chimneyWreath = createChristmasGarland(true);

    chimneyWreath.rotation.x = Math.PI / 2;
    chimneyWreath.scale.set(1.05, 0.75, 1.05);

    chimneyWreath.position.set(
        0,
        mantelY + 1.25,
        fireplaceBackZ + fireplaceDepth + 0.06
    );
}


// ============================================================
// 16. MANTEL CANDLES
// ============================================================
createCandle(
    -1.08, mantelY, mantelZ + 0.09,
    0.34, 0.055, 0.10
);

createCandle(
    -0.94, mantelY, mantelZ + 0.14,
    0.24, 0.045, 0.08
);

// Decorative velvet bow on the fireplace wreath.
loadModel('bow', gltf => {
    const bow = gltf.scene;

    bow.traverse(child => {
        if (!child.isMesh) return;

        child.material = new THREE.MeshStandardMaterial({
            color: '#A68B6A',
            roughness: 0.95,
            metalness: 0.5,
            side: THREE.DoubleSide
        });
    });

    scaleToHeight(bow, 1.55);

    placeModel(
        bow,
        0,
        mantelY + 0.65,
        fireplaceBackZ + fireplaceDepth + 0.39
    );

    scene.add(bow);
});


// ============================================================
// 17. CHRISTMAS PRESENTS
// ============================================================

// Neutral wrapping colors match the rustic interior.
const presentConfigs = [
    [-0.95, 1.45, 0.68, 0.60, 0.65, '#bca58b', 0.15],
    [-0.15, 1.65, 0.75, 0.45, 0.60, '#6b5140', -0.18],
    [0.65, 1.40, 0.60, 0.75, 0.58, '#d2c2a7', 0.12],
    [-1.30, 0.85, 0.50, 0.40, 0.50, '#77745a', -0.20],
    [1.15, 0.80, 0.50, 0.45, 0.52, '#8a6551', 0.30]
];

presentConfigs.forEach(config => {
    const [dx, dz, w, h, d, color, rotation] = config;

    createPresent(
        treeX + dx,
        treeZ + dz,
        w, h, d, color, rotation
    );
});

// ============================================================
// DECORATIVE BOOKS
// ============================================================

loadModel('books', gltf => {
    const books = gltf.scene;

    scaleToSize(books, 1.05, 0.32, 0.75);

    books.rotation.y = Math.PI / 8;

    modifyMaterials(books, material => {
        material.color?.set('#C9B59A');
        material.roughness = 0.95;
        material.metalness = 0;
        material.emissiveIntensity = 0;
    });

    placeModel(
        books,
        coffeeTableX + 0.65,
        0.83,
        coffeeTableZ - 0.65
    );

    scene.add(books);
});


// ============================================================
// DECORATIVE CERAMIC MUGS
// ============================================================

loadModel('mug', gltf => {
    const mugConfigs = [
        {
            x: coffeeTableX - 0.65,
            z: coffeeTableZ - 0.65,
            color: '#593B2B',
            rotation: Math.PI / 4
        },
        {
            x: coffeeTableX - 0.15,
            z: coffeeTableZ - 0.15,
            color: '#454544',
            rotation: -Math.PI / 3
        }
    ];

    mugConfigs.forEach(config => {
        const mug = gltf.scene.clone(true);

        scaleToHeight(mug, 0.32);

        mug.rotation.y = config.rotation;

        // Warm matte ceramic finish.
        modifyMaterials(mug, material => {
            material.map = null;
            material.color?.set(config.color);
            material.roughness = 0.8;
            material.metalness = 0;
            material.needsUpdate = true;
        });

        placeModel(
            mug,
            config.x,
            0.83,
            config.z
        );

        scene.add(mug);
    });
});

// ============================================================
// 18. ANIMATED OUTDOOR SNOWFALL
// ============================================================

const { updateSnowfall } = createSnowfall(
    scene, halfWidth, halfDepth, backWindowStartX, randomBetween
);

// ============================================================
// 19. DINING TABLE CHRISTMAS CENTERPIECE
// ============================================================

{
    const centerpiece = new THREE.Group();

    // Tall black lantern in the center.
    const lantern = createLantern(
        -0.17, 0, -0.10,
        0.85, 0.34
    );

    centerpiece.add(lantern);

    // Ivory candles at different heights.
    createCandle(
        0.24, 0, 0.04,
        0.48, 0.095, 0.10,
        centerpiece
    );

    createCandle(
        0.10, 0, 0.32,
        0.30, 0.075, 0.07,
        centerpiece
    );

    centerpiece.position.set(
        tableX,
        diningTableHeight + 0.015,
        tableZ
    );

    centerpiece.rotation.y = Math.PI / 8;

    scene.add(centerpiece);
}

// ============================================================
// 20. ANIMATION AND WINDOW RESIZE
// ============================================================

// Update animation using elapsed time and render every frame.
function animate(timestamp) {
    requestAnimationFrame(animate);

    timer.update(timestamp);

    const delta = timer.getDelta();
    const time = timer.getElapsed();

    // Update the GLB fireplace animation.
    fireMixer?.update(delta);

    // Gentle fireplace flickering.
    fireplaceLight.intensity =
        10
        + Math.sin(time * 7) * 0.4
        + Math.sin(time * 13) * 0.2;

    // Animate candle flames and their local illumination.
    updateCandles(time);

    // Animate outdoor snowfall.
    updateSnowfall(delta, time);

    // Hide the left wall and its decorations from outside.
    leftWallGroup.visible = camera.position.x > leftWallSurfaceX;

    controls.update();
    composer.render();
}

requestAnimationFrame(animate);

// Keep the camera aspect ratio and render targets in sync with the window.
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});