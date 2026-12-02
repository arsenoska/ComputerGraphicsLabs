import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();

const width = innerWidth / 2;

const camera = new THREE.PerspectiveCamera(55, width / window.innerHeight, 0.1, 100);
camera.position.set(7, 6, 10);


document.body.style.margin = '0';
document.body.style.display = 'flex';


const SRGBrenderer = new THREE.WebGLRenderer({ antialias: true });
SRGBrenderer.setSize(width, innerHeight);
SRGBrenderer.shadowMap.enabled = true;
SRGBrenderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(SRGBrenderer.domElement);


const LinearRenderer = new THREE.WebGLRenderer({ antialias: true });
LinearRenderer.setSize(width, innerHeight);
LinearRenderer.shadowMap.enabled = true;
LinearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(LinearRenderer.domElement);


SRGBrenderer.toneMapping = THREE.ReinhardToneMapping;
SRGBrenderer.toneMappingExposure = 0.3;

LinearRenderer.toneMapping = THREE.ACESFilmicToneMapping;
LinearRenderer.toneMappingExposure = 1.0;


const control = new OrbitControls(camera, SRGBrenderer.domElement);


const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);


const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x4dbbc7, roughness: 0.35 })
);
sphere.castShadow = true;
sphere.position.set(-3, 1.3, 0);
scene.add(sphere);


const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0xe067d4, roughness: 0.5 })
);
cube.castShadow = true;
cube.position.set(0, 1.3, 1);
scene.add(cube);


const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xdce067, roughness: 0.4 })
);
torus.castShadow = true;
torus.position.set(3, 1.5, 0);
scene.add(torus);


const point1 = new THREE.PointLight(0xffffff, 50);
point1.position.set(-2, 4, 4);

const point2 = new THREE.PointLight(0xffffff, 50);
point2.position.set(2, 4, 4);

scene.add(point1, point2);


function animate() {
    requestAnimationFrame(animate);
    control.update();
    SRGBrenderer.render(scene, camera);
    LinearRenderer.render(scene, camera);
}
animate();