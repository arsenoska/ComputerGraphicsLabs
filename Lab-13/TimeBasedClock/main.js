import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

// Scene and camera
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x080d18)

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)

camera.position.set(0, 9, 12)

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

document.body.appendChild(renderer.domElement)

// Interactive camera navigation
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.update()

// Ambient light keeps the darker sides of planets visible
scene.add(new THREE.AmbientLight(0xffffff, 0.5))

// Point light simulates illumination originating from the Sun
const sunLight = new THREE.PointLight(0xffe4b5, 80, 30)
sunLight.position.set(0, 0, 0)
scene.add(sunLight)

// Emissive material makes the Sun appear self-illuminated
const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xff9900,
        emissiveIntensity: 1.5
    })
)

scene.add(sun)

// Create a planet and its corresponding orbital path
function createPlanet(size, distance, speed, color) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(size, 32, 32),
        new THREE.MeshLambertMaterial({ color })
    )

    scene.add(mesh)

    // Ring geometry visualizes the circular orbital path
    const orbit = new THREE.Mesh(
        new THREE.RingGeometry(
            distance - 0.015,
            distance + 0.015,
            128
        ),
        new THREE.MeshBasicMaterial({
            color: 0x475569,
            side: THREE.DoubleSide
        })
    )

    orbit.rotation.x = -Math.PI / 2
    scene.add(orbit)

    return {
        mesh,
        distance,
        speed,
        angle: 0
    }
}

// Pink and lavender planets with different orbital speeds
const planets = [
    createPlanet(0.35, 3, 2, 0xf472b6),
    createPlanet(0.5, 5, 1.2, 0xc084fc)
]

// Timer enables frame-rate-independent animation
const timer = new THREE.Timer()
timer.connect(document)

function animate() {
    requestAnimationFrame(animate)

    timer.update()
    const delta = timer.getDelta()

    planets.forEach(planet => {
        // Calculate angular movement using elapsed time
        planet.angle += delta * planet.speed

        // Sine and cosine determine the circular orbital position
        planet.mesh.position.x =
            Math.cos(planet.angle) * planet.distance

        planet.mesh.position.z =
            Math.sin(planet.angle) * planet.distance
    })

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