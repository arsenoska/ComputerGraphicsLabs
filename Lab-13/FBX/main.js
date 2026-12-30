import * as THREE from 'three'
import {
    FBXLoader,
    OrbitControls
} from 'three/examples/jsm/Addons.js'

// Scene and camera
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x151922)

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)

camera.position.set(0, 7, 10)

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

document.body.appendChild(renderer.domElement)

// Interactive camera navigation
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.target.set(0, 2, 0)
controls.update()

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.8))

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(5, 10, 5)
scene.add(directionalLight)

// AnimationMixer manages the imported animation
let mixer

// Load the FBX model and its embedded animation clips
const loader = new FBXLoader()

loader.load(
    'Jumping Down.fbx',

    (model) => {
        // Adjust the model's size and position
        model.scale.setScalar(0.02)
        model.position.set(0, 2, 0)

        scene.add(model)

        // Create an animation mixer for the loaded model
        mixer = new THREE.AnimationMixer(model)

        // Play the first available animation clip
        if (model.animations.length > 0) {
            const action = mixer.clipAction(model.animations[0])
            action.play()
        }
    },

    undefined,

    (error) => {
        console.error('Failed to load FBX model:', error)
    }
)

// Timer measures elapsed time between frames
const timer = new THREE.Timer()
timer.connect(document)

function animate() {
    requestAnimationFrame(animate)

    timer.update()
    const delta = timer.getDelta()

    // Advance the animation according to elapsed time
    if (mixer) {
        mixer.update(delta)
    }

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