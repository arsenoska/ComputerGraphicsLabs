import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';


// ============================================================
// 01. SCENE, CAMERA AND RENDERER
// ============================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color('#27292d');

const camera = new THREE.PerspectiveCamera(
    60, window.innerWidth / window.innerHeight, 0.1, 100
);

camera.position.set(0, 2.7, 11.5);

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

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.target.set(0, 2.6, -1.5);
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

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

loader.setMeshoptDecoder(MeshoptDecoder);

const timer = new THREE.Timer();
timer.connect(document);

let fireMixer = null;

const animatedCandles = [];

// Transparent objects should not cast solid shadows.
function enableMeshShadows(mesh) {
    if (!mesh.isMesh) return;

    const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];

    const opaque = materials.every(
        material => material && !material.transparent
    );

    mesh.castShadow = opaque;
    mesh.receiveShadow = opaque;
}

function loadModel(name, onLoad) {
    loader.load(
        `/models/${name}.glb`,
        gltf => {
            gltf.scene.traverse(enableMeshShadows);
            onLoad(gltf);
        },
        undefined,
        error => console.error(`Error loading ${name}:`, error)
    );
}

// Geometry helpers accept an optional parent for grouped objects.
function createMesh(
    geometry, material, x = 0, y = 0, z = 0, parent = scene
) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    enableMeshShadows(mesh);
    parent.add(mesh);

    return mesh;
}

function createBox(
    width, height, depth, material,
    x = 0, y = 0, z = 0, parent = scene
) {
    return createMesh(
        new THREE.BoxGeometry(width, height, depth),
        material, x, y, z, parent
    );
}

function createCylinder(
    radiusTop, radiusBottom, height, material,
    x, y, z, parent = scene, segments = 24
) {
    return createMesh(
        new THREE.CylinderGeometry(
            radiusTop, radiusBottom, height, segments
        ),
        material, x, y, z, parent
    );
}

function getBounds(object) {
    object.updateWorldMatrix(true, true);

    const box = new THREE.Box3().setFromObject(object);

    return {
        box,
        size: box.getSize(new THREE.Vector3()),
        center: box.getCenter(new THREE.Vector3())
    };
}

function scaleToHeight(model, height) {
    const { size } = getBounds(model);

    if (size.y > 0) {
        model.scale.multiplyScalar(height / size.y);
    }
}

function scaleToSize(model, width, height, depth) {
    const { size } = getBounds(model);

    model.scale.multiply(new THREE.Vector3(
        width / size.x,
        height / size.y,
        depth / size.z
    ));
}

// Align the model's base with y and center it horizontally.
function placeModel(model, x, y, z) {
    const { box, center } = getBounds(model);

    model.position.x += x - center.x;
    model.position.y += y - box.min.y;
    model.position.z += z - center.z;

    model.updateWorldMatrix(true, true);
}

// Clone materials to avoid modifying other model instances.
function modifyMaterials(model, callback) {
    model.traverse(child => {
        if (!child.isMesh || !child.material) return;

        const modify = material => {
            const copy = material.clone();
            callback(copy);
            return copy;
        };

        child.material = Array.isArray(child.material)
            ? child.material.map(modify)
            : modify(child.material);
    });
}

function adjustBoxUV(
    geometry, width, height, depth, textureSize = 2.5
) {
    const uv = geometry.attributes.uv;

    const faceSizes = [
        [depth, height], [depth, height],
        [width, depth], [width, depth],
        [width, height], [width, height]
    ];

    faceSizes.forEach(([w, h], face) => {
        for (let i = 0; i < 4; i++) {
            const index = face * 4 + i;

            uv.setXY(
                index,
                uv.getX(index) * w / textureSize,
                uv.getY(index) * h / textureSize
            );
        }
    });

    uv.needsUpdate = true;
}

function ceilingUnderside(z) {
    return roofHeight
        - Math.abs(z) * roofRise / halfDepth
        - 0.1 / Math.cos(roofAngle);
}

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function solidMaterial(color, roughness = 0.85, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color, roughness, metalness
    });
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

function createPointLight(
    color, intensity, distance, x, y, z, parent = scene
) {
    const light = new THREE.PointLight(
        color, intensity, distance, 2
    );

    light.position.set(x, y, z);
    parent.add(light);

    return light;
}

function addDownlight(
    x, y, z, targetX, targetY, targetZ, intensity, angle
) {
    const light = new THREE.SpotLight(
        '#ffd6a0', intensity, 15, angle, 0.85, 2
    );

    light.position.set(x, y, z);
    light.target.position.set(targetX, targetY, targetZ);
    light.castShadow = false;

    scene.add(light, light.target);

    return light;
}

const fireplaceLight = createPointLight(
    '#ff993d', 10, 7,
    0, 1.5, fireplaceBackZ + 1.5
);


// ============================================================
// 05. TEXTURES AND MATERIALS
// ============================================================

function loadTextures(folder, prefix, repeatX, repeatY) {
    const path = `/textures/${folder}/${prefix}`;

    const diffuse = textureLoader.load(`${path}_diff.jpg`);
    const normal = textureLoader.load(`${path}_nor_gl.jpg`);
    const roughness = textureLoader.load(`${path}_rough.jpg`);

    diffuse.colorSpace = THREE.SRGBColorSpace;

    [diffuse, normal, roughness].forEach(texture => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    });

    return {
        map: diffuse,
        normalMap: normal,
        roughnessMap: roughness
    };
}

const floorTextures = loadTextures('wooden_floor', 'wood', 6, 3);
const ceilingTextures = loadTextures('wooden_floor', 'wood', 2.5, 5);
const beamTextures = loadTextures('wooden_beams', 'wood', 1, 2);
const stoneTextures = loadTextures('fireplace_stone', 'stone', 1, 1);
const wallTextures = loadTextures('plastered_wall', 'wall', 3, 2);

Object.values(ceilingTextures).forEach(texture => {
    texture.center.set(0.5, 0.5);
    texture.rotation = Math.PI / 2;
});

function createMaterial(
    textures, color, roughness, normalStrength, brightness = 1
) {
    return new THREE.MeshStandardMaterial({
        ...textures,
        color: new THREE.Color(color).multiplyScalar(brightness),
        normalScale: new THREE.Vector2(normalStrength, normalStrength),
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

        scaleToHeight(chairModel, 1.75);

        const chairDistance = Math.max(size.x, size.z) / 2 + 0.15;

        for (let i = 0; i < 4; i++) {
            const chair = chairModel.clone(true);
            const angle = i * Math.PI / 2 + Math.PI / 4;

            chair.rotation.y = -angle - Math.PI / 2;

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
        scene.add(lamp);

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

    scene.add(group);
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
// 13. CHRISTMAS DECORATION MATERIALS
// ============================================================

const decorMetal = solidMaterial('#201e1c', 0.65, 0.4);

const barkMaterial = solidMaterial('#493326', 1);
const woodEndMaterial = solidMaterial('#b58c60', 0.95);
const woodRingMaterial = solidMaterial('#896342', 0.95);

const candleMaterial = solidMaterial('#e8d8bd', 0.8);
const ribbonMaterial = solidMaterial('#b49a68', 0.5, 0.25);

const foliageMaterials = [
    solidMaterial('#263c29'),
    solidMaterial('#344a30'),
    solidMaterial('#435539')
];

const candleFlameMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffb65c').multiplyScalar(2.5)
});

const flameCoreMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fff0bd').multiplyScalar(2)
});


// ============================================================
// 14. FIREWOOD RACK AND STACKED LOGS
// ============================================================

function createFirewoodRack(x, z) {
    const group = new THREE.Group();

    const width = 3.4;
    const height = 1.45;
    const depth = 0.65;
    const thickness = 0.045;

    // Open rectangular metal frame.
    for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
            createBox(
                thickness, height, thickness,
                decorMetal,
                sx * width / 2,
                height / 2,
                sz * depth / 2,
                group
            );
        }

        for (const y of [0.08, height]) {
            createBox(
                thickness, thickness, depth,
                decorMetal,
                sx * width / 2, y, 0, group
            );

            createBox(
                width, thickness, thickness,
                decorMetal,
                0, y, sx * depth / 2, group
            );
        }
    }

    createBox(
        width, 0.08, depth,
        decorMetal, 0, 0.12, 0, group
    );

    // Staggered rows of logs with visible cut ends.
    for (let row = 0; row < 5; row++) {
        const count = row % 2 === 0 ? 13 : 12;

        for (let i = 0; i < count; i++) {
            const radius = randomBetween(0.105, 0.118);
            const length = randomBetween(0.52, 0.60);

            const logX = (i - (count - 1) / 2) * 0.245;
            const logY = 0.28 + row * 0.225;
            const logZ = randomBetween(-0.02, 0.02);

            const log = createMesh(
                new THREE.CylinderGeometry(
                    radius, radius * 0.95, length, 10
                ),
                [
                    barkMaterial,
                    woodEndMaterial,
                    woodEndMaterial
                ],
                logX, logY, logZ, group
            );

            log.rotation.x = Math.PI / 2;

            // Growth rings give the cut surfaces additional detail.
            for (const ratio of [0.35, 0.60, 0.83]) {
                const ring = createMesh(
                    new THREE.TorusGeometry(
                        radius * ratio, 0.003, 4, 20
                    ),
                    woodRingMaterial,
                    logX, logY,
                    logZ + length / 2 + 0.002,
                    group
                );

                ring.castShadow = false;
            }
        }
    }

    group.position.set(x, 0, z);
    scene.add(group);

    return group;
}

// Low rack on the left side of the fireplace.
const firewoodRack = createFirewoodRack(
    (leftWallSurfaceX - fireplaceWidth / 2) / 2,
    backWallZ + 0.65
);


// ============================================================
// 15. DECORATIVE CANDLES
// ============================================================

function createCandle(
    x, y, z, height, radius,
    intensity = 0.15, parent = scene
) {
    const group = new THREE.Group();

    group.position.set(x, y, z);
    parent.add(group);

    // Ivory wax body and slightly recessed top.
    createCylinder(
        radius, radius, height,
        candleMaterial,
        0, height / 2, 0, group, 32
    );

    createCylinder(
        radius * 0.82,
        radius * 0.82,
        0.008,
        candleMaterial,
        0, height + 0.001, 0, group
    );

    createCylinder(
        0.004, 0.004, 0.025,
        decorMetal,
        0, height + 0.012, 0, group, 8
    );

    const flame = createMesh(
        new THREE.SphereGeometry(0.025, 10, 12),
        candleFlameMaterial,
        0, height + 0.055, 0, group
    );

    flame.scale.set(0.65, 1.65, 0.65);
    flame.castShadow = false;
    flame.receiveShadow = false;

    const core = createMesh(
        new THREE.SphereGeometry(0.014, 8, 10),
        flameCoreMaterial,
        0, height + 0.043, 0, group
    );

    core.scale.set(0.6, 1.3, 0.6);
    core.castShadow = false;
    core.receiveShadow = false;

    const light = createPointLight(
        '#ffb568', intensity, 1.5,
        0, height + 0.065, 0, group
    );

    // Store references for inexpensive flame animation.
    animatedCandles.push({
        flame,
        core,
        light,
        intensity,
        phase: Math.random() * Math.PI * 2
    });

    return group;
}


// ============================================================
// 16. BLACK METAL DECORATIVE LANTERNS
// ============================================================

const lanternGlassMaterial = new THREE.MeshStandardMaterial({
    color: '#fff2d6',
    transparent: true,
    opacity: 0.065,
    roughness: 0.1,
    metalness: 0,
    depthWrite: false,
    side: THREE.DoubleSide
});

function createLantern(x, y, z, height, width) {
    const group = new THREE.Group();

    const frame = width * 0.065;
    const bodyHeight = height * 0.78;
    const roofHeight = height * 0.17;

    // Metal base and top plate.
    for (const plateY of [frame / 2, bodyHeight]) {
        createBox(
            width, frame, width,
            decorMetal, 0, plateY, 0, group
        );
    }

    // Four vertical corner supports.
    for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
            createBox(
                frame, bodyHeight, frame,
                decorMetal,
                sx * (width - frame) / 2,
                bodyHeight / 2,
                sz * (width - frame) / 2,
                group
            );
        }
    }

    // Thin glass panes rather than solid transparent boxes.
    for (const side of [-1, 1]) {
        createMesh(
            new THREE.PlaneGeometry(
                width - frame, bodyHeight - frame
            ),
            lanternGlassMaterial,
            0, bodyHeight / 2,
            side * (width - frame) / 2,
            group
        );

        const sideGlass = createMesh(
            new THREE.PlaneGeometry(
                width - frame, bodyHeight - frame
            ),
            lanternGlassMaterial,
            side * (width - frame) / 2,
            bodyHeight / 2, 0, group
        );

        sideGlass.rotation.y = Math.PI / 2;
    }

    // Pyramidal roof and circular carrying handle.
    const roof = createMesh(
        new THREE.ConeGeometry(
            width * 0.72, roofHeight, 4
        ),
        decorMetal,
        0, bodyHeight + roofHeight / 2, 0,
        group
    );

    roof.rotation.y = Math.PI / 4;

    createMesh(
        new THREE.TorusGeometry(
            width * 0.13, frame * 0.35, 8, 20
        ),
        decorMetal,
        0,
        bodyHeight + roofHeight + width * 0.1,
        0, group
    );

    // The candle and its light remain inside the lantern.
    createCandle(
        0, frame, 0,
        height * 0.42,
        width * 0.20,
        0.25,
        group
    );

    group.position.set(x, y, z);
    scene.add(group);

    return group;
}

// Floor lantern beside the firewood rack.
const floorLantern = createLantern(
    -2.15,
    0,
    backWallZ + 1.35,
    1.05,
    0.42
);

// Small lantern on the left side of the fireplace mantel.
const mantelLantern = createLantern(
    -1.40,
    mantelY,
    mantelZ,
    0.78,
    0.32
);


// ============================================================
// 17. CHRISTMAS GARLAND AND GOLDEN FAIRY LIGHTS
// ============================================================

// Instanced pine needles reduce draw calls while creating
// more natural foliage than a collection of green spheres.

function createChristmasGarland(circular = false) {
    const group = new THREE.Group();

    const startX = -0.95;
    const endX = 1.65;
    const branchCount = 110;
    const needlesPerBranch = 28;

    const needleGeometry = new THREE.ConeGeometry(
        0.018, 0.18, 4
    );

    const needles = foliageMaterials.map(material =>
        new THREE.InstancedMesh(
            needleGeometry,
            material,
            branchCount * needlesPerBranch
        )
    );

    const counters = [0, 0, 0];

    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);

    function garlandPosition(t) {

        // Circular wreath for the dining table.
        if (circular) {
            const angle = t * Math.PI * 2;
            const radius = 0.72;

            return new THREE.Vector3(
                Math.cos(angle) * radius,
                0.09,
                Math.sin(angle) * radius
            );
        }

        // Original fireplace garland.
        const droop = Math.max(0, (t - 0.85) / 0.15);

        return new THREE.Vector3(
            THREE.MathUtils.lerp(startX, endX, t),
            mantelY + 0.08 - droop * 0.32,
            mantelZ + droop * 0.22
        );
    }

    for (let i = 0; i < branchCount; i++) {
        const t = i / (branchCount - 1);
        const center = garlandPosition(t);

        const angle = t * Math.PI * 2;
        const side = i % 2 === 0 ? 1 : -1;

        const direction = circular
            ? new THREE.Vector3(
                Math.cos(angle) * side,
                randomBetween(0.15, 0.55),
                Math.sin(angle) * side
            ).normalize()
            : new THREE.Vector3(
                randomBetween(-0.7, 0.7),
                randomBetween(0.1, 0.65),
                side
            ).normalize();

        const branchLength = randomBetween(0.20, 0.32);

        for (let j = 0; j < needlesPerBranch; j++) {
            const ratio = j / needlesPerBranch;

            const position = center.clone().addScaledVector(
                direction, ratio * branchLength
            );

            position.x += randomBetween(-0.055, 0.055);
            position.y += randomBetween(-0.025, 0.12);
            position.z += randomBetween(-0.065, 0.065);

            const needleDirection = direction.clone().add(
                new THREE.Vector3(
                    randomBetween(-0.9, 0.9),
                    randomBetween(-0.4, 0.8),
                    randomBetween(-0.8, 0.8)
                )
            ).normalize();

            dummy.position.copy(position);

            dummy.quaternion.setFromUnitVectors(
                up, needleDirection
            );

            dummy.scale.setScalar(
                randomBetween(0.75, 1.35)
            );

            dummy.updateMatrix();

            const index = (i + j) % foliageMaterials.length;

            needles[index].setMatrixAt(
                counters[index]++, dummy.matrix
            );
        }
    }

    needles.forEach((mesh, i) => {
        mesh.count = counters[i];
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        mesh.castShadow = false;
        mesh.receiveShadow = true;

        group.add(mesh);
    });

    // Small golden bulbs distributed along the foliage.
    for (let i = 0; i < 38; i++) {
        const t = i / 37;
        const position = garlandPosition(t);

        createFairyLight(
            position.x,
            position.y + 0.15 + Math.sin(i * 1.5) * 0.055,
            position.z + 0.10 + Math.cos(i) * 0.06,
            group
        );
    }

    if (circular) {
        // Gentle illumination inside the table wreath.
        createPointLight(
            '#ffbd75', 0.15, 1.2,
            0, 0.25, 0, group
        );
    } else {
        // Original fireplace garland lighting.
        for (const x of [-0.35, 1.0]) {
            createPointLight(
                '#ffbd75', 0.30, 1.2,
                x, mantelY + 0.18, mantelZ + 0.15,
                group
            );
        }
    }

    scene.add(group);

    return group;
}

const christmasGarland = createChristmasGarland();


// ============================================================
// 18. MANTEL CANDLES
// ============================================================

createCandle(
    -1.08, mantelY, mantelZ + 0.09,
    0.26, 0.055, 0.10
);

createCandle(
    -0.94, mantelY, mantelZ + 0.14,
    0.18, 0.045, 0.08
);


// ============================================================
// 19. CHRISTMAS PRESENTS
// ============================================================

function createPresent(
    x, z, width, height, depth, color, rotation = 0
) {
    const group = new THREE.Group();

    const wrapping = solidMaterial(color, 0.85);
    const ribbonWidth = Math.min(width, depth) * 0.12;

    // Gift box and intersecting ribbon strips.
    createBox(
        width, height, depth,
        wrapping,
        0, height / 2, 0, group
    );

    createBox(
        ribbonWidth, height + 0.006, depth + 0.006,
        ribbonMaterial,
        0, height / 2, 0, group
    );

    createBox(
        width + 0.006, height + 0.009, ribbonWidth,
        ribbonMaterial,
        0, height / 2, 0, group
    );

    // Two ribbon loops create a small decorative bow.
    for (const side of [-1, 1]) {
        const bow = createMesh(
            new THREE.TorusGeometry(
                width * 0.11, 0.012, 8, 20
            ),
            ribbonMaterial,
            side * width * 0.10,
            height + 0.045,
            0, group
        );

        bow.scale.set(1.4, 0.65, 1);
        bow.rotation.y = side * 0.25;
    }

    createMesh(
        new THREE.SphereGeometry(width * 0.035, 8, 8),
        ribbonMaterial,
        0, height + 0.025, 0, group
    );

    group.position.set(x, 0, z);
    group.rotation.y = rotation;

    scene.add(group);

    return group;
}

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
// ANIMATED OUTDOOR SNOWFALL
// ============================================================

const snowCount = 3200;
const snowHeight = 10;

const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = new Float32Array(snowCount);

// Generate a soft, circular snowflake texture.
function createSnowTexture() {
    const canvas = document.createElement('canvas');

    canvas.width = 64;
    canvas.height = 64;

    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(
        32, 32, 0,
        32, 32, 32
    );

    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(0.7, 'rgba(255,255,255,0.3)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
}

// Distribute snow outside the right and back windows.
// Distribute snow around all four sides of the cabin.
function resetSnowflake(i, initial = false) {
    const index = i * 3;
    const side = i % 4;
    const spread = 8;

    let x, z;

    if (side === 0) {
        // Right side
        x = halfWidth + 0.5 + Math.random() * spread;
        z = (Math.random() - 0.5) * (roomDepth + 16);

    } else if (side === 1) {
        // Left side
        x = -halfWidth - 0.5 - Math.random() * spread;
        z = (Math.random() - 0.5) * (roomDepth + 16);

    } else if (side === 2) {
        // Behind the cabin
        x = (Math.random() - 0.5) * (halfWidth * 2 + 16);
        z = -halfDepth - 0.5 - Math.random() * spread;

    } else {
        // In front of the cabin
        x = (Math.random() - 0.5) * (halfWidth * 2 + 16);
        z = halfDepth + 0.5 + Math.random() * spread;
    }

    snowPositions[index] = x;
    snowPositions[index + 1] =
        initial ? Math.random() * snowHeight : snowHeight;
    snowPositions[index + 2] = z;

    snowSpeeds[i] = 0.45 + Math.random() * 0.85;
}

for (let i = 0; i < snowCount; i++) {
    resetSnowflake(i, true);
}

const snowGeometry = new THREE.BufferGeometry();

snowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(snowPositions, 3)
        .setUsage(THREE.DynamicDrawUsage)
);

const snowMaterial = new THREE.PointsMaterial({
    color: '#E2ECFF',
    size: 0.075,
    map: createSnowTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false
});

const snowfall = new THREE.Points(
    snowGeometry,
    snowMaterial
);

snowfall.frustumCulled = false;

scene.add(snowfall);

// Animate falling snow and gentle winter wind.
function updateSnowfall(delta, time) {
    for (let i = 0; i < snowCount; i++) {
        const index = i * 3;

        snowPositions[index + 1] -= snowSpeeds[i] * delta;

        snowPositions[index] +=
            Math.sin(time * 0.5 + i) * 0.12 * delta;

        snowPositions[index + 2] +=
            Math.cos(time * 0.4 + i) * 0.08 * delta;

        const insideRoom =
            Math.abs(snowPositions[index]) < halfWidth + 0.3 &&
            Math.abs(snowPositions[index + 2]) < halfDepth + 0.3;

        if (snowPositions[index + 1] < 0 || insideRoom) {
            resetSnowflake(i);
        }
    }

    snowGeometry.attributes.position.needsUpdate = true;
}

// ============================================================
// DINING TABLE CHRISTMAS WREATH
// ============================================================

{
    const centerpiece = new THREE.Group();

    // Reuse the natural fireplace greenery and fairy lights.
    const wreath = createChristmasGarland(true);

    centerpiece.add(wreath);

    // Black decorative lantern.
    const lantern = createLantern(
        -0.17, 0, -0.10,
        0.65, 0.30
    );

    centerpiece.add(lantern);

    // Taller ivory candle.
    createCandle(
        0.24, 0, 0.04,
        0.34, 0.095,
        0.12, centerpiece
    );

    // Smaller ivory candle.
    createCandle(
        0.10, 0, 0.32,
        0.20, 0.075,
        0.08, centerpiece
    );

    // Center the entire arrangement on the dining table.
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
    animatedCandles.forEach(candle => {
        const flicker =
            Math.sin(time * 8 + candle.phase) * 0.06
            + Math.sin(time * 13 + candle.phase) * 0.04;

        candle.flame.scale.y = 1.65 + flicker;

        candle.flame.rotation.z =
            Math.sin(time * 4 + candle.phase) * 0.08;

        candle.core.scale.y = 1.3 + flicker * 0.5;

        candle.light.intensity =
            candle.intensity * (1 + flicker);
    });

    // Animate outdoor snowfall.
    updateSnowfall(delta, time);

    controls.update();
    composer.render();
}

requestAnimationFrame(animate);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});