import * as THREE from 'three';

// Build decorations from meshes and groups, keeping their shared animation state here.
export function createDecorations(scene, helpers, createFairyLight, mantelY, mantelZ) {
    const { createMesh, createBox, createCylinder, solidMaterial, randomBetween, createPointLight } = helpers;
    const animatedCandles = [];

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

    function createChristmasGarland(circular = false) {
        const group = new THREE.Group();

        const startX = -0.95;
        const endX = 1.65;
        const branchCount = circular ? 160 : 190;
        const needlesPerBranch = 36;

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

            // Use a circular path for the wreath.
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
            // Add gentle illumination inside the circular wreath.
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


    function createTrailingPlant(x, y, z) {
        const plant = new THREE.Group();

        const potMaterial = solidMaterial('#80705c', 0.95);
        const soilMaterial = solidMaterial('#30271f', 1);
        const stemMaterial = solidMaterial('#465331', 1);

        const leafMaterials = [
            solidMaterial('#34482b'),
            solidMaterial('#4c6035'),
            solidMaterial('#637342'),
            solidMaterial('#78834b')
        ];

        leafMaterials.forEach(material => {
            material.side = THREE.DoubleSide;
        });

        // Small rustic ceramic pot.
        createCylinder(
            0.17, 0.125, 0.25,
            potMaterial, 0, 0.125, 0, plant
        );

        createCylinder(
            0.175, 0.175, 0.035,
            potMaterial, 0, 0.245, 0, plant
        );

        createCylinder(
            0.153, 0.153, 0.012,
            soilMaterial, 0, 0.25, 0, plant
        );

        // Curved, pointed leaf geometry.
        const leafShape = new THREE.Shape();

        leafShape.moveTo(0, 0);

        leafShape.bezierCurveTo(
            -0.11, 0.025,
            -0.10, 0.14,
            0, 0.23
        );

        leafShape.bezierCurveTo(
            0.10, 0.14,
            0.11, 0.025,
            0, 0
        );

        const leafGeometry = new THREE.ShapeGeometry(leafShape, 8);

        const positions = leafGeometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {
            const leafY = positions.getY(i);

            positions.setZ(
                i, Math.sin(leafY / 0.23 * Math.PI) * 0.035
            );
        }

        leafGeometry.computeVertexNormals();

        // Multiple irregular vines cascading over the shelf edge.
        for (let vine = 0; vine < 9; vine++) {
            const angle = vine * Math.PI * 2 / 9;
            const length = randomBetween(0.65, 1.35);
            const offset = Math.cos(angle) * 0.16;

            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(
                    offset, 0.25, 0.04
                ),
                new THREE.Vector3(
                    offset * 1.5, 0.22, 0.22
                ),
                new THREE.Vector3(
                    offset * 1.8, -0.05, 0.32
                ),
                new THREE.Vector3(
                    offset + Math.sin(angle) * 0.12,
                    -length * 0.55, 0.36
                ),
                new THREE.Vector3(
                    offset + Math.cos(angle) * 0.18,
                    -length, 0.33
                )
            ]);

            createMesh(
                new THREE.TubeGeometry(
                    curve, 24, 0.006, 5, false
                ),
                stemMaterial,
                0, 0, 0, plant
            );

            // Alternating leaves along each vine.
            const leafCount = Math.round(length * 15);

            for (let i = 0; i < leafCount; i++) {
                const t = i / leafCount;
                const point = curve.getPoint(t);
                const side = i % 2 === 0 ? 1 : -1;

                const material = leafMaterials[
                    (i + vine) % leafMaterials.length
                ];

                const leaf = createMesh(
                    leafGeometry, material,
                    point.x, point.y, point.z, plant
                );

                leaf.rotation.set(
                    randomBetween(-0.6, 0.6),
                    randomBetween(-0.8, 0.8),
                    Math.PI + side * randomBetween(0.45, 1.15)
                );

                leaf.scale.setScalar(
                    randomBetween(0.55, 1.05)
                );

                leaf.castShadow = false;
            }
        }

        // Place the complete plant group at the requested shelf position.
        plant.position.set(
            x,
            y,
            z
        );

        scene.add(plant);
    }

    function updateCandles(time) {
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

    }

    return {

        createFirewoodRack,

        createCandle,

        createLantern,

        createChristmasGarland,

        createPresent,

        createTrailingPlant,

        updateCandles

    };
}
