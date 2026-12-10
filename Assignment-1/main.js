import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';


// ==================== SCENE ====================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb8c5d1);


// ==================== CAMERA ====================

const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(1, 3.5, 16);


// ==================== RENDERER ====================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);


// ==================== POST-PROCESSING ====================

const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

// Add a soft glow around bright objects.
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(
        window.innerWidth,
        window.innerHeight
    ),
    0.7,
    0.25,
    1.2
);

composer.addPass(bloomPass);

bloomPass.enabled = true;
bloomPass.strength = 0.3;
bloomPass.radius = 0.4;
bloomPass.threshold = 1.2;

const outputPass = new OutputPass();
composer.addPass(outputPass);


// ==================== CAMERA CONTROLS ====================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.target.set(0, 3, 0);
controls.update();


// ==================== ROOM DIMENSIONS ====================

// Change the room dimensions here.
const roomWidth = 14;
const roomDepth = 10.5;
const wallHeight = 5;
const wallThickness = 0.2;

const halfWidth = roomWidth / 2;
const halfDepth = roomDepth / 2;

const roofRise = 2.5;

// Calculate the angle and length of the sloped roof.
const roofAngle = Math.atan(roofRise / halfDepth);

const roofLength = Math.sqrt(
    halfDepth * halfDepth + roofRise * roofRise
);

const roofHeight = wallHeight + roofRise;
const roofMiddleHeight = wallHeight + roofRise / 2;

// Calculate the wall and window positions.
const leftWallX = -halfWidth;
const rightWallX = halfWidth - 0.1;
const backWallZ = -halfDepth + 0.1;

const windowStartZ = -halfDepth + 0.1;
const windowEndZ = halfDepth - 0.1;

const windowCount = 4;

const windowWidth =
    (windowEndZ - windowStartZ) / windowCount;

// Back wall window dimensions.
const backWindowWidth = 2.5;
const backWindowStartX = halfWidth - backWindowWidth;
const backWindowCenterX =
    backWindowStartX + backWindowWidth / 2;

// Fireplace position.
const fireplaceBackZ = backWallZ + 0.1;

// Dining table position.
const tableX = 4.0;
const tableZ = 2.3;


// ==================== LIGHTING ====================

// Soft ambient lighting for the entire room.
const ambientLight = new THREE.AmbientLight(
    0xffe4c4,
    0.85
);

scene.add(ambientLight);


// ==================== MOONLIGHT ====================

// Cool light entering through the panoramic windows.
const directionalLight = new THREE.DirectionalLight(
    0x9bb8e8,
    0.8
);

directionalLight.position.set(8, 7, -2);
scene.add(directionalLight);


// ==================== WARM INTERIOR LIGHT ====================

const livingRoomLight = new THREE.PointLight(
    0xffd2a0,
    12,
    12,
    2
);

livingRoomLight.position.set(-4, 4, 1.9);
scene.add(livingRoomLight);


// ==================== FIREPLACE LIGHT ====================

// Warm orange light coming from the fireplace.
const fireplaceLight = new THREE.PointLight(
    0xffa34d,
    6,
    6,
    2
);

fireplaceLight.position.set(
    0,
    1.5,
    fireplaceBackZ + 1.5
);

scene.add(fireplaceLight);


// ==================== DINING AREA LIGHT ====================

const diningLight = new THREE.PointLight(
    0xffd6a0,
    10,
    10,
    2
);

diningLight.position.set(
    tableX,
    4.2,
    tableZ
);

scene.add(diningLight);


// ==================== ASSET LOADERS ====================

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();


// ==================== ANIMATION VARIABLES ====================

const clock = new THREE.Clock();

let fireMixer = null;


// ==================== FLOOR TEXTURES ====================

// Use the same wooden plank texture as the ceiling.
const floorDiffuse = textureLoader.load(
    '/textures/wooden_ceiling/wood_diff.jpg'
);

const floorNormal = textureLoader.load(
    '/textures/wooden_ceiling/wood_nor_gl.jpg'
);

const floorRoughness = textureLoader.load(
    '/textures/wooden_ceiling/wood_rough.jpg'
);

floorDiffuse.colorSpace = THREE.SRGBColorSpace;

// Repeat the textures across the floor.
[floorDiffuse, floorNormal, floorRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(4.67, 3.5);

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== WALL TEXTURES ====================

// Use the same stone texture as the fireplace.
const wallDiffuse = textureLoader.load(
    '/textures/fireplace_stone/stone_diff.jpg'
);

const wallNormal = textureLoader.load(
    '/textures/fireplace_stone/stone_nor_gl.jpg'
);

const wallRoughness = textureLoader.load(
    '/textures/fireplace_stone/stone_rough.jpg'
);

wallDiffuse.colorSpace = THREE.SRGBColorSpace;

[wallDiffuse, wallNormal, wallRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(4.67, 2);

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== CEILING TEXTURES ====================

const woodDiffuse = textureLoader.load(
    '/textures/wooden_ceiling/wood_diff.jpg'
);

const woodNormal = textureLoader.load(
    '/textures/wooden_ceiling/wood_nor_gl.jpg'
);

const woodRoughness = textureLoader.load(
    '/textures/wooden_ceiling/wood_rough.jpg'
);

woodDiffuse.colorSpace = THREE.SRGBColorSpace;

[woodDiffuse, woodNormal, woodRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(5.83, 2.25);

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== BEAM TEXTURES ====================

const beamDiffuse = textureLoader.load(
    '/textures/wooden_ceiling/wood_diff.jpg'
);

const beamNormal = textureLoader.load(
    '/textures/wooden_ceiling/wood_nor_gl.jpg'
);

const beamRoughness = textureLoader.load(
    '/textures/wooden_ceiling/wood_rough.jpg'
);

beamDiffuse.colorSpace = THREE.SRGBColorSpace;

[beamDiffuse, beamNormal, beamRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(1, 2);

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== WINDOW FRAME TEXTURES ====================

const frameDiffuse = textureLoader.load(
    '/textures/wooden_ceiling/wood_diff.jpg'
);

const frameNormal = textureLoader.load(
    '/textures/wooden_ceiling/wood_nor_gl.jpg'
);

const frameRoughness = textureLoader.load(
    '/textures/wooden_ceiling/wood_rough.jpg'
);

frameDiffuse.colorSpace = THREE.SRGBColorSpace;

[frameDiffuse, frameNormal, frameRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(1, 2);

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== FIREPLACE STONE TEXTURES ====================

const stoneDiffuse = textureLoader.load(
    '/textures/fireplace_stone/stone_diff.jpg'
);

const stoneNormal = textureLoader.load(
    '/textures/fireplace_stone/stone_nor_gl.jpg'
);

const stoneRoughness = textureLoader.load(
    '/textures/fireplace_stone/stone_rough.jpg'
);

stoneDiffuse.colorSpace = THREE.SRGBColorSpace;

[stoneDiffuse, stoneNormal, stoneRoughness].forEach((texture) => {

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

});


// ==================== FLOOR MATERIAL ====================

const floorMaterial = new THREE.MeshStandardMaterial({

    map: floorDiffuse,
    normalMap: floorNormal,
    roughnessMap: floorRoughness,

    // Change the floor color here.
    color: '#b08c68',

    normalScale: new THREE.Vector2(0.5, 0.5),

    roughness: 0.85,
    metalness: 0.0

});


// ==================== WALL MATERIAL ====================

const wallMaterial = new THREE.MeshStandardMaterial({

    map: wallDiffuse,
    normalMap: wallNormal,
    roughnessMap: wallRoughness,

    // Change the wall color here.
    color: new THREE.Color(2.5, 2.5, 2.5),

    normalScale: new THREE.Vector2(0.8, 0.8),

    roughness: 1.0,
    metalness: 0.0,

    side: THREE.FrontSide

});


// ==================== WINDOW FRAME MATERIAL ====================

const frameMaterial = new THREE.MeshStandardMaterial({

    map: frameDiffuse,
    normalMap: frameNormal,
    roughnessMap: frameRoughness,

    // Change the window frame color here.
    color: '#80634c',

    normalScale: new THREE.Vector2(0.4, 0.4),

    roughness: 0.85,
    metalness: 0.0

});


// ==================== GLASS MATERIAL ====================

const glassMaterial = new THREE.MeshStandardMaterial({

    // Change the window glass color here.
    color: '#aaccee',

    transparent: true,
    opacity: 0.08,
    roughness: 0.1,

    side: THREE.DoubleSide,
    depthWrite: false

});


// ==================== CEILING MATERIAL ====================

const ceilingMaterial = new THREE.MeshStandardMaterial({

    map: woodDiffuse,
    normalMap: woodNormal,
    roughnessMap: woodRoughness,

    // Change the ceiling color here.
    color: '#d8b99a',

    normalScale: new THREE.Vector2(0.5, 0.5),

    roughness: 0.85,
    metalness: 0.0

});


// ==================== BEAM MATERIAL ====================

const beamMaterial = new THREE.MeshStandardMaterial({

    map: beamDiffuse,
    normalMap: beamNormal,
    roughnessMap: beamRoughness,

    // Change the wooden beam color here.
    color: '#80634c',

    normalScale: new THREE.Vector2(0.5, 0.5),

    roughness: 0.9,
    metalness: 0.0

});


// ==================== FIREPLACE STONE MATERIAL ====================

const stoneMaterial = new THREE.MeshStandardMaterial({

    map: stoneDiffuse,
    normalMap: stoneNormal,
    roughnessMap: stoneRoughness,

    // Change the fireplace stone color here.
    color: new THREE.Color(2.2, 2.2, 2.2),

    normalScale: new THREE.Vector2(1, 1),

    roughness: 1.0,
    metalness: 0.0

});


// ==================== FLOOR ====================

const floor = new THREE.Mesh(
    new THREE.BoxGeometry(roomWidth, 0.2, roomDepth),
    floorMaterial
);

// The top surface of the floor is at y = 0.
floor.position.set(0, -0.1, 0);

scene.add(floor);


// ==================== BACK WALL ====================

// Leave space for the window on the right.
const backWallWidth = roomWidth - backWindowWidth;

const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(
        backWallWidth,
        wallHeight,
        wallThickness
    ),
    wallMaterial
);

backWall.position.set(
    -backWindowWidth / 2,
    wallHeight / 2,
    backWallZ
);

scene.add(backWall);


// ==================== LEFT WALL ====================

// Create the complete wall, including the roof triangle.
const leftWallShape = new THREE.Shape();

leftWallShape.moveTo(-halfDepth, 0);
leftWallShape.lineTo(halfDepth, 0);
leftWallShape.lineTo(halfDepth, wallHeight);
leftWallShape.lineTo(0, roofHeight);
leftWallShape.lineTo(-halfDepth, wallHeight);
leftWallShape.closePath();

// Create a wall with thickness.
const leftWallGeometry = new THREE.ExtrudeGeometry(
    leftWallShape,
    {
        depth: wallThickness,
        bevelEnabled: false
    }
);

// Remove the exterior face of the wall.
const positions = leftWallGeometry.attributes.position;
const normals = leftWallGeometry.attributes.normal;
const indices = [];

for (let i = 0; i < positions.count; i += 3) {

    if (normals.getZ(i) > -0.99) {

        indices.push(i, i + 1, i + 2);

    }
}

leftWallGeometry.setIndex(indices);

// Adjust the UV coordinates of the wall.
const wallUV = leftWallGeometry.attributes.uv;

for (let i = 0; i < wallUV.count; i++) {

    wallUV.setXY(
        i,
        wallUV.getX(i) / roomDepth,
        wallUV.getY(i) / wallHeight
    );

}

wallUV.needsUpdate = true;

const leftWall = new THREE.Mesh(
    leftWallGeometry,
    wallMaterial
);

leftWall.rotation.y = Math.PI / 2;

leftWall.position.set(leftWallX, 0, 0);

scene.add(leftWall);


// ==================== TRIANGULAR WINDOW SHAPE ====================

const triangleShape = new THREE.Shape();

triangleShape.moveTo(-halfDepth, 0);
triangleShape.lineTo(0, roofRise);
triangleShape.lineTo(halfDepth, 0);
triangleShape.closePath();

const triangleGeometry = new THREE.ShapeGeometry(
    triangleShape
);


// ==================== RIGHT PANORAMIC WINDOWS ====================

// Create five main vertical frames.
for (let i = 0; i <= windowCount; i++) {

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, wallHeight, 0.22),
        frameMaterial
    );

    frame.position.set(
        rightWallX,
        wallHeight / 2,
        windowStartZ + i * windowWidth
    );

    scene.add(frame);
}

// Bottom horizontal frame.
const bottomFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.2, roomDepth),
    frameMaterial
);

bottomFrame.position.set(
    rightWallX,
    0.1,
    0
);

scene.add(bottomFrame);

// Top horizontal frame.
const topFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.25, roomDepth),
    frameMaterial
);

topFrame.position.set(
    rightWallX,
    wallHeight - 0.125,
    0
);

scene.add(topFrame);

// Add thinner vertical bars between the main frames.
for (let i = 0; i < windowCount; i++) {

    const verticalBar = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.12,
            wallHeight - 0.2,
            0.065
        ),
        frameMaterial
    );

    verticalBar.position.set(
        rightWallX,
        wallHeight / 2,
        windowStartZ + (i + 0.5) * windowWidth
    );

    scene.add(verticalBar);
}

// Add a thin horizontal bar across the windows.
const horizontalBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.065, roomDepth),
    frameMaterial
);

horizontalBar.position.set(
    rightWallX,
    wallHeight / 2 - 0.1,
    0
);

scene.add(horizontalBar);

// Create four transparent glass panels.
for (let i = 0; i < windowCount; i++) {

    const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(
            windowWidth,
            wallHeight - 0.2
        ),
        glassMaterial
    );

    glass.rotation.y = Math.PI / 2;

    glass.position.set(
        rightWallX,
        wallHeight / 2,
        windowStartZ + (i + 0.5) * windowWidth
    );

    scene.add(glass);
}


// ==================== BACK WALL WINDOW ====================

// Create the two main vertical frames.
for (let i = 0; i < 2; i++) {

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, wallHeight, 0.25),
        frameMaterial
    );

    frame.position.set(
        backWindowStartX + i * (backWindowWidth - 0.1),
        wallHeight / 2,
        backWallZ
    );

    scene.add(frame);
}

// Bottom frame.
const backBottomFrame = new THREE.Mesh(
    new THREE.BoxGeometry(backWindowWidth, 0.2, 0.25),
    frameMaterial
);

backBottomFrame.position.set(
    backWindowCenterX,
    0.1,
    backWallZ
);

scene.add(backBottomFrame);

// Top frame.
const backTopFrame = new THREE.Mesh(
    new THREE.BoxGeometry(backWindowWidth, 0.25, 0.25),
    frameMaterial
);

backTopFrame.position.set(
    backWindowCenterX,
    wallHeight - 0.125,
    backWallZ
);

scene.add(backTopFrame);

// Thin vertical bar.
const backVerticalBar = new THREE.Mesh(
    new THREE.BoxGeometry(
        0.065,
        wallHeight - 0.2,
        0.12
    ),
    frameMaterial
);

backVerticalBar.position.set(
    backWindowCenterX,
    wallHeight / 2,
    backWallZ
);

scene.add(backVerticalBar);

// Thin horizontal bar.
const backHorizontalBar = new THREE.Mesh(
    new THREE.BoxGeometry(
        backWindowWidth,
        0.065,
        0.12
    ),
    frameMaterial
);

backHorizontalBar.position.set(
    backWindowCenterX,
    wallHeight / 2 - 0.1,
    backWallZ
);

scene.add(backHorizontalBar);

// Transparent glass panel.
const backGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(
        backWindowWidth,
        wallHeight - 0.2
    ),
    glassMaterial
);

backGlass.position.set(
    backWindowCenterX,
    wallHeight / 2,
    backWallZ
);

scene.add(backGlass);


// ==================== UPPER PANORAMIC WINDOWS ====================

// Fill the triangular space above the windows.
const upperGlass = new THREE.Mesh(
    triangleGeometry,
    glassMaterial
);

upperGlass.rotation.y = Math.PI / 2;

upperGlass.position.set(
    rightWallX,
    wallHeight,
    0
);

scene.add(upperGlass);

// Create the main vertical frames.
for (let i = 1; i < windowCount; i++) {

    const z = windowStartZ + i * windowWidth;

    // Calculate the height under the sloped roof.
    const height = roofRise * (
        1 - Math.abs(z) / halfDepth
    );

    const upperFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, height, 0.22),
        frameMaterial
    );

    upperFrame.position.set(
        rightWallX,
        wallHeight + height / 2,
        z
    );

    scene.add(upperFrame);
}

// Create thinner vertical bars.
for (let i = 0; i < windowCount; i++) {

    const z = windowStartZ + (i + 0.5) * windowWidth;

    const height = roofRise * (
        1 - Math.abs(z) / halfDepth
    );

    const upperBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, height, 0.065),
        frameMaterial
    );

    upperBar.position.set(
        rightWallX,
        wallHeight + height / 2,
        z
    );

    scene.add(upperBar);
}

// Back sloped wooden border.
const backRoofFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.22, roofLength),
    frameMaterial
);

backRoofFrame.position.set(
    rightWallX,
    roofMiddleHeight,
    -halfDepth / 2
);

backRoofFrame.rotation.x = -roofAngle;

scene.add(backRoofFrame);

// Front sloped wooden border.
const frontRoofFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.22, roofLength),
    frameMaterial
);

frontRoofFrame.position.set(
    rightWallX,
    roofMiddleHeight,
    halfDepth / 2
);

frontRoofFrame.rotation.x = roofAngle;

scene.add(frontRoofFrame);


// ==================== WOODEN CEILING ====================

// Create the back half of the sloped ceiling.
// The front half is open so the interior is visible.
const backCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(
        roomWidth,
        0.2,
        roofLength
    ),
    ceilingMaterial
);

backCeiling.position.set(
    0,
    roofMiddleHeight,
    -halfDepth / 2
);

backCeiling.rotation.x = -roofAngle;

scene.add(backCeiling);


// ==================== EXPOSED WOODEN BEAMS ====================

// Create the main horizontal beam.
const ridgeBeam = new THREE.Mesh(
    new THREE.BoxGeometry(roomWidth, 0.35, 0.3),
    beamMaterial
);

ridgeBeam.position.set(
    0,
    roofHeight - 0.2,
    0
);

scene.add(ridgeBeam);

// Create seven wooden beams under the sloped ceiling.
const beamCount = 7;

for (let i = 0; i < beamCount; i++) {

    const x = -halfWidth + 0.2
        + i * ((roomWidth - 0.4) / (beamCount - 1));

    const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.35, roofLength),
        beamMaterial
    );

    beam.position.set(
        x,
        roofMiddleHeight - 0.15,
        -halfDepth / 2
    );

    beam.rotation.x = -roofAngle;

    scene.add(beam);
}


// ==================== FIREPLACE ====================

loader.load('/models/fireplace.glb', (gltf) => {

    const fireplace = gltf.scene;

    // Brighten the original fireplace material.
    fireplace.traverse((child) => {

        if (child.isMesh && child.material.color) {

            child.material = child.material.clone();

            // Change the original fireplace color here.
            child.material.color.setRGB(1.4, 1.4, 1.4);

        }

    });

    // Increase the size of the imported fireplace.
    fireplace.scale.set(1.8, 1.8, 1.8);

    fireplace.rotation.y = 0;

    // Calculate the model dimensions.
    const box = new THREE.Box3().setFromObject(
        fireplace
    );

    const size = box.getSize(
        new THREE.Vector3()
    );

    // ==================== FIREPLACE PLATFORM ====================

    const platformWidth = size.x + 0.7;
    const platformHeight = 0.6;
    const platformDepth = size.z + 0.55;

    // Position the fireplace above the platform.
    fireplace.position.set(
        0,
        platformHeight - box.min.y,
        fireplaceBackZ - box.min.z
    );

    scene.add(fireplace);

    const fireplaceBox = new THREE.Box3().setFromObject(
        fireplace
    );

    const center = fireplaceBox.getCenter(
        new THREE.Vector3()
    );

    // Create the stone platform.
    const platformGeometry = new THREE.BoxGeometry(
        platformWidth,
        platformHeight,
        platformDepth
    );

    // Adjust the UV coordinates to prevent texture stretching.
    const uv = platformGeometry.attributes.uv;

    const faceSizes = [
        [platformDepth, platformHeight],
        [platformDepth, platformHeight],
        [platformWidth, platformDepth],
        [platformWidth, platformDepth],
        [platformWidth, platformHeight],
        [platformWidth, platformHeight]
    ];

    const textureSize = 2.5;

    for (let face = 0; face < 6; face++) {

        for (let i = 0; i < 4; i++) {

            const index = face * 4 + i;

            uv.setXY(
                index,
                uv.getX(index)
                    * faceSizes[face][0] / textureSize,

                uv.getY(index)
                    * faceSizes[face][1] / textureSize
            );
        }
    }

    uv.needsUpdate = true;

    const platform = new THREE.Mesh(
        platformGeometry,
        stoneMaterial
    );

    platform.position.set(
        center.x,
        platformHeight / 2,
        fireplaceBackZ + platformDepth / 2
    );

    scene.add(platform);


    // ==================== FIREPLACE CHIMNEY ====================

    // Create a stone extension above the fireplace.
    const chimneyWidth = size.x * 0.85;
    const chimneyDepth = size.z * 0.85;

    const chimneyBottom =
        platformHeight + size.y * 0.65;

    const chimneyTop = wallHeight + 0.5;

    const chimneyHeight =
        chimneyTop - chimneyBottom;

    const chimneyGeometry = new THREE.BoxGeometry(
        chimneyWidth,
        chimneyHeight,
        chimneyDepth
    );

    // Modify the top vertices to follow the roof slope.
    const vertices = chimneyGeometry.attributes.position;

    for (let i = 0; i < vertices.count; i++) {

        if (vertices.getY(i) > 0) {

            const worldZ =
                fireplaceBackZ
                + chimneyDepth / 2
                + vertices.getZ(i);

            const ceilingHeight =
                wallHeight
                + (worldZ + halfDepth)
                * (roofRise / halfDepth);

            const newHeight =
                ceilingHeight - 0.1
                - (chimneyBottom + chimneyHeight / 2);

            vertices.setY(i, newHeight);
        }
    }

    vertices.needsUpdate = true;

    chimneyGeometry.computeVertexNormals();

    // Adjust the chimney UV coordinates.
    const chimneyUV = chimneyGeometry.attributes.uv;

    const chimneyFaceSizes = [
        [chimneyDepth, chimneyHeight],
        [chimneyDepth, chimneyHeight],
        [chimneyWidth, chimneyDepth],
        [chimneyWidth, chimneyDepth],
        [chimneyWidth, chimneyHeight],
        [chimneyWidth, chimneyHeight]
    ];

    for (let face = 0; face < 6; face++) {

        for (let i = 0; i < 4; i++) {

            const index = face * 4 + i;

            chimneyUV.setXY(
                index,

                chimneyUV.getX(index)
                    * chimneyFaceSizes[face][0] / textureSize,

                chimneyUV.getY(index)
                    * chimneyFaceSizes[face][1] / textureSize
            );
        }
    }

    chimneyUV.needsUpdate = true;

    const chimney = new THREE.Mesh(
        chimneyGeometry,
        stoneMaterial
    );

    chimney.position.set(
        center.x,
        chimneyBottom + chimneyHeight / 2,
        fireplaceBackZ + chimneyDepth / 2
    );

    scene.add(chimney);


    // ==================== ANIMATED FIRE ====================

    loader.load('/models/fire.glb', (gltf) => {

        const fire = gltf.scene;

        const flameMeshes = [];
        const unwantedMeshes = [];

        // Keep only the actual flame meshes.
        fire.traverse((child) => {

            if (child.isMesh) {

                if (child.material.name === 'fire') {

                    flameMeshes.push(child);

                    // Create a glowing flame material.
                    child.material = new THREE.MeshBasicMaterial({

                        color: new THREE.Color(2.0, 0.65, 0.08),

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

            }

        });

        // Remove the original walls, floor and other effects.
        unwantedMeshes.forEach((mesh) => {

            mesh.removeFromParent();

        });

        // Calculate the dimensions of the flames only.
        const fireBox = new THREE.Box3().setFromObject(fire);

        const fireSize = fireBox.getSize(
            new THREE.Vector3()
        );

        // Change the flame dimensions here.
        const targetWidth = 1.5;
        const targetHeight = 1.1;
        const targetDepth = 0.45;

        // Create a group for the animated flames.
        const fireGroup = new THREE.Group();

        fireGroup.add(fire);

        fireGroup.scale.set(
            targetWidth / Math.max(fireSize.x, 0.001),
            targetHeight / Math.max(fireSize.y, 0.001),
            targetDepth / Math.max(fireSize.z, 0.001)
        );

        fireGroup.rotation.y = 0;

        // Calculate the dimensions after scaling.
        const scaledFireBox = new THREE.Box3().setFromObject(
            fireGroup
        );

        const scaledFireCenter = scaledFireBox.getCenter(
            new THREE.Vector3()
        );

        // Change the flame position here.
        const fireX = center.x;
        const fireY = platformHeight + 0.15;
        const fireZ = fireplaceBackZ + size.z * 0.45;

        // Position the flames inside the fireplace.
        fireGroup.position.set(
            fireX - scaledFireCenter.x,
            fireY - scaledFireBox.min.y,
            fireZ - scaledFireCenter.z
        );

        scene.add(fireGroup);

        // Position the orange light inside the fireplace.
        fireplaceLight.position.set(
            fireX,
            fireY + 0.5,
            fireZ + 0.15
        );

        // Play the original flame animation.
        if (gltf.animations.length > 0) {

            fireMixer = new THREE.AnimationMixer(fire);

            const fireAction = fireMixer.clipAction(
                gltf.animations[0]
            );

            fireAction.setLoop(
                THREE.LoopRepeat,
                Infinity
            );

            fireAction.timeScale = 1.0;

            fireAction.play();

        }

        console.log('Flame meshes:', flameMeshes.length);
        console.log('Removed meshes:', unwantedMeshes.length);

    }, undefined, (error) => {

        console.error('Error loading fire:', error);

    });

}, undefined, (error) => {

    console.error('Error loading fireplace:', error);

});


// ==================== CHRISTMAS TREE ====================

loader.load('/models/christmas_tree.glb', (gltf) => {

    const christmasTree = gltf.scene;

    // Calculate the original dimensions.
    const box = new THREE.Box3().setFromObject(
        christmasTree
    );

    const size = box.getSize(
        new THREE.Vector3()
    );

    // Scale the tree proportionally.
    const targetHeight = 5;

    const scale = targetHeight / size.y;

    christmasTree.scale.set(
        scale,
        scale,
        scale
    );

    christmasTree.rotation.y = 0;

    const scaledBox = new THREE.Box3().setFromObject(
        christmasTree
    );

    const center = scaledBox.getCenter(
        new THREE.Vector3()
    );

    // Place the tree in the corner between the windows.
    christmasTree.position.set(
        5.1 - center.x,
        -scaledBox.min.y,
        -3.25 - center.z
    );

    scene.add(christmasTree);


    // ==================== RED CHRISTMAS BAUBLES ====================

    const treeBox = new THREE.Box3().setFromObject(
        christmasTree
    );

    const treeSize = treeBox.getSize(
        new THREE.Vector3()
    );

    const treeCenter = treeBox.getCenter(
        new THREE.Vector3()
    );

    // Shiny burgundy ornaments.
    const redBaubleMaterial = new THREE.MeshStandardMaterial({

        color: '#8b1426',

        metalness: 0.4,
        roughness: 0.25

    });

    // Matte red ornaments.
    const matteBaubleMaterial = new THREE.MeshStandardMaterial({

        color: '#a51c30',

        metalness: 0.1,
        roughness: 0.65

    });

    const baubleGeometry = new THREE.SphereGeometry(
        0.085 * (targetHeight / 4.2),
        24,
        24
    );

    const levels = 7;

    // Distribute the baubles across different heights.
    for (let level = 0; level < levels; level++) {

        const heightRatio =
            0.15 + level * 0.105;

        const height =
            treeSize.y * heightRatio;

        // Reduce the radius toward the top of the tree.
        const radius =
            (treeSize.x / 2)
            * (1 - heightRatio)
            * 0.95;

        const baubleCount = 9 - level;

        for (let i = 0; i < baubleCount; i++) {

            const angle =
                (i / baubleCount) * Math.PI * 2
                + level * 0.8;

            const bauble = new THREE.Mesh(
                baubleGeometry,

                i % 2 === 0
                    ? redBaubleMaterial
                    : matteBaubleMaterial
            );

            // Use sine and cosine to position the baubles.
            bauble.position.set(
                treeCenter.x + Math.cos(angle) * radius,
                treeBox.min.y + height,
                treeCenter.z + Math.sin(angle) * radius
            );

            bauble.castShadow = true;

            scene.add(bauble);
        }
    }


    // ==================== CHRISTMAS TREE LIGHTS ====================

    const lightGeometry = new THREE.SphereGeometry(
        0.016,
        8,
        8
    );

    // Emissive material makes the bulbs appear bright.
    const lightMaterial = new THREE.MeshStandardMaterial({

        color: '#ffdd99',
        emissive: '#ffb347',

        emissiveIntensity: 3,
        roughness: 0.3

    });

    const lightLevels = 18;

    for (let level = 0; level < lightLevels; level++) {

        const heightRatio =
            0.08 + level * 0.047;

        const height =
            treeSize.y * heightRatio;

        const radius =
            (treeSize.x / 2)
            * (1 - heightRatio)
            * 1.02;

        const lightCount = Math.max(
            5,
            Math.round(24 * (1 - heightRatio))
        );

        // Place the bulbs in a circle around the tree.
        for (let i = 0; i < lightCount; i++) {

            const angle =
                (i / lightCount) * Math.PI * 2
                + level * 0.7;

            const bulb = new THREE.Mesh(
                lightGeometry,
                lightMaterial
            );

            bulb.position.set(
                treeCenter.x + Math.cos(angle) * radius,
                treeBox.min.y + height,
                treeCenter.z + Math.sin(angle) * radius
            );

            scene.add(bulb);
        }
    }


    // ==================== CHRISTMAS TREE GLOW ====================

    // Add three soft point lights at different heights.
    for (let i = 0; i < 3; i++) {

        const heightRatio = 0.2 + i * 0.25;

        const treeLight = new THREE.PointLight(
            0xffc078,
            0.25,
            2.5,
            2
        );

        treeLight.position.set(
            treeCenter.x,
            treeBox.min.y + treeSize.y * heightRatio,
            treeCenter.z + 0.8
        );

        scene.add(treeLight);
    }

}, undefined, (error) => {

    console.error('Error loading Christmas tree:', error);

});


// ==================== DINING TABLE ====================

loader.load('/models/dining_table.glb', (gltf) => {

    const diningTable = gltf.scene;

    // Calculate the original dimensions.
    const box = new THREE.Box3().setFromObject(
        diningTable
    );

    const size = box.getSize(
        new THREE.Vector3()
    );

    // Scale the table to the desired height.
    const targetHeight = 1.25;

    const scale = targetHeight / size.y;

    diningTable.scale.set(
        scale,
        scale,
        scale
    );

    const scaledBox = new THREE.Box3().setFromObject(
        diningTable
    );

    const scaledSize = scaledBox.getSize(
        new THREE.Vector3()
    );

    const center = scaledBox.getCenter(
        new THREE.Vector3()
    );

    // Position the table near the panoramic windows.
    diningTable.position.set(
        tableX - center.x,
        -scaledBox.min.y,
        tableZ - center.z
    );

    scene.add(diningTable);


    // ==================== DINING CHAIRS ====================

    loader.load('/models/dining_chair.glb', (gltf) => {

        const chairModel = gltf.scene;

        // Change the color of the dining chairs.
        chairModel.traverse((child) => {

            if (child.isMesh && child.material.color) {

                child.material = child.material.clone();

                // Change the dining chair color here.
                child.material.color.set('#c8b8ab');

            }

        });

        // Calculate the original dimensions.
        const chairBox = new THREE.Box3().setFromObject(
            chairModel
        );

        const chairSize = chairBox.getSize(
            new THREE.Vector3()
        );

        // Scale the chair proportionally.
        const targetChairHeight = 1.5;

        const chairScale =
            targetChairHeight / chairSize.y;

        chairModel.scale.set(
            chairScale,
            chairScale,
            chairScale
        );

        // Calculate the distance of the chairs from the table.
        const tableRadius = Math.max(
            scaledSize.x,
            scaledSize.z
        ) / 2;

        const chairDistance = tableRadius + 0.30;

        // Create four chairs around the circular table.
        for (let i = 0; i < 4; i++) {

            const chair = chairModel.clone();

            // Distribute the chairs at equal angles.
            const angle =
                i * Math.PI / 2 + Math.PI / 4;

            const x =
                tableX + Math.cos(angle) * chairDistance;

            const z =
                tableZ + Math.sin(angle) * chairDistance;

            // Rotate each chair toward the center.
            chair.rotation.y =
                -angle - Math.PI / 2;

            const rotatedBox = new THREE.Box3().setFromObject(
                chair
            );

            const chairCenter = rotatedBox.getCenter(
                new THREE.Vector3()
            );

            // Position the chair and keep it on the floor.
            chair.position.set(
                x - chairCenter.x,
                -rotatedBox.min.y,
                z - chairCenter.z
            );

            scene.add(chair);
        }

    }, undefined, (error) => {

        console.error('Error loading dining chair:', error);

    });

}, undefined, (error) => {

    console.error('Error loading dining table:', error);

});


// ==================== SOFA ====================

loader.load('/models/sofa.glb', (gltf) => {

    const sofa = gltf.scene;

    // Calculate the original dimensions.
    const box = new THREE.Box3().setFromObject(
        sofa
    );

    const size = box.getSize(
        new THREE.Vector3()
    );

    // Keep the original sofa size.
    const targetWidth = 6.8;

    const scale = targetWidth / size.x;

    sofa.scale.set(
        scale,
        scale,
        scale
    );

    // Rotate the sofa to face the interior.
    sofa.rotation.y = Math.PI / 2;

    const scaledBox = new THREE.Box3().setFromObject(
        sofa
    );

    const center = scaledBox.getCenter(
        new THREE.Vector3()
    );

    // Move the sofa forward to leave room near the back wall.
    const sofaX = -halfWidth + 0.35;
    const sofaZ = 0.9;

    sofa.position.set(
        sofaX - scaledBox.min.x,
        -scaledBox.min.y,
        sofaZ - center.z
    );

    // Change the sofa material color.
    sofa.traverse((child) => {

        if (child.isMesh && child.material.color) {

            child.material = child.material.clone();

            // Change the sofa color here.
            child.material.color.set('#fbe9dc');

        }

    });

    scene.add(sofa);

}, undefined, (error) => {

    console.error('Error loading sofa:', error);

});


// ==================== ANIMATION LOOP ====================

function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const time = clock.elapsedTime;

    // Update the fire animation.
    if (fireMixer) {

        fireMixer.update(delta);

    }

    // Simulate natural flickering firelight.
    fireplaceLight.intensity =
        4
        + Math.sin(time * 7) * 0.4
        + Math.sin(time * 13) * 0.2;

    controls.update();

    // Render the scene using EffectComposer.
    composer.render();

}

animate();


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