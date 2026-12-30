import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

// Scene and camera
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x151922)

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)

camera.position.set(0, 5, 9)

// Renderer with shadow support
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

document.body.appendChild(renderer.domElement)

// Interactive camera navigation
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.update()

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.6))

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(5, 10, 5)
directionalLight.castShadow = true

// Improve shadow resolution and coverage
directionalLight.shadow.mapSize.set(2048, 2048)
directionalLight.shadow.camera.left = -8
directionalLight.shadow.camera.right = 8
directionalLight.shadow.camera.top = 8
directionalLight.shadow.camera.bottom = -8

scene.add(directionalLight)

// Pink cube: rotation around multiple axes
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshLambertMaterial({ color: 0xf472b6 })
)

cube.position.set(-3, 0, 0)
cube.castShadow = true
scene.add(cube)

// Lavender sphere: vertical bouncing movement
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshLambertMaterial({ color: 0xc084fc })
)

sphere.castShadow = true
scene.add(sphere)

// Rose torus: horizontal oscillation and rotation
const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.3, 32, 100),
    new THREE.MeshLambertMaterial({ color: 0xfb7185 })
)

torus.position.set(3, 0, 0)
torus.castShadow = true
scene.add(torus)

// Ground plane receives shadows from animated objects
const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.9,
        side: THREE.DoubleSide
    })
)

plane.rotation.x = -Math.PI / 2
plane.position.y = -1
plane.receiveShadow = true
scene.add(plane)

// Frame-based animation parameters
let frameCount = 0
const animationSpeed = 0.02

function animate() {
    requestAnimationFrame(animate)

    frameCount++

    // Rotate the cube around all three axes
    cube.rotation.x += animationSpeed
    cube.rotation.y += animationSpeed * 2
    cube.rotation.z += animationSpeed * 0.5

    // Absolute sine creates repeated bouncing above the floor
    sphere.position.y =
        -0.5 + Math.abs(
            Math.sin(frameCount * animationSpeed * 2)
        ) * 2

    // Sine creates periodic movement along the Z-axis
    torus.position.z =
        Math.sin(frameCount * animationSpeed) * 2

    torus.rotation.x += animationSpeed * 0.7

    controls.update()
    renderer.render(scene, camera)
}

animate()

// Maintain correct proportions when resizing the window
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()

    renderer.setSize(window.innerWidth, window.innerHeight)
})