import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Share the scene and renderer with reusable geometry, material and loading functions.
export function createHelpers(scene, renderer) {
    const loader = new GLTFLoader();
    const textureLoader = new THREE.TextureLoader();

    loader.setMeshoptDecoder(MeshoptDecoder);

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

    // A bounding box measures the model in world coordinates.
    function getBounds(object) {
        object.updateWorldMatrix(true, true);

        const box = new THREE.Box3().setFromObject(object);

        return {
            box,
            size: box.getSize(new THREE.Vector3()),
            center: box.getCenter(new THREE.Vector3())
        };
    }

    // Divide the target height by the current height to preserve proportions.
    function scaleToHeight(model, height) {
        const { size } = getBounds(model);

        if (size.y > 0) {
            model.scale.multiplyScalar(height / size.y);
        }
    }

    // Scale each axis separately when specific dimensions are required.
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

    // UV coordinates control how a texture repeats across each face.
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

    function randomBetween(min, max) {
        return min + Math.random() * (max - min);
    }

    function solidMaterial(color, roughness = 0.85, metalness = 0) {
        return new THREE.MeshStandardMaterial({
            color, roughness, metalness
        });
    }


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

    // Load color, surface normal and roughness maps for realistic materials.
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


    return {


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


    };
}
