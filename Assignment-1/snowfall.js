import * as THREE from 'three';

// Store all snowflake positions in one BufferGeometry instead of separate meshes.
export function createSnowfall(scene, halfWidth, halfDepth, backWindowStartX, randomBetween) {
    const snowCount = 450;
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

    // Snowfall outside the panoramic windows only.
    function resetSnowflake(i, initial = false) {
        const index = i * 3;

        let x, z;

        if (i % 5 !== 0) {
            // Outside the right panoramic windows.
            x = halfWidth + 0.6 + Math.random() * 2.5;
            z = randomBetween(-halfDepth, halfDepth);
        } else {
            // Outside the back window behind the Christmas tree.
            x = randomBetween(backWindowStartX, halfWidth);
            z = -halfDepth - 0.6 - Math.random() * 2.5;
        }

        snowPositions[index] = x;
        snowPositions[index + 1] =
            initial ? Math.random() * snowHeight : snowHeight;
        snowPositions[index + 2] = z;

        snowSpeeds[i] = randomBetween(0.25, 0.65);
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
        size: 0.035,
        map: createSnowTexture(),
        transparent: true,
        opacity: 0.55,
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

    return { snowfall, updateSnowfall };
}
