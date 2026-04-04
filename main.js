import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Shaders (thanks to vite-plugin-glsl)
import vertex from "./shaders/vertex.glsl";
import fragment from "./shaders/fragment.glsl";

const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
// camera.position.set(-50, -10, 120);

// Renderer
const renderer = new THREE.WebGLRenderer(
  { canvas: document.getElementById("canvas") },
  { antialias: true }
);
renderer.setSize(window.innerWidth, window.innerHeight);

// // OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.update();
controls.enableDamping = true;

// HDRI Backgroun

// pehla HDR load
// loader.load(
//   "./high_resoluntion.hdr",
//   (texture) => {
//     texture.mapping = THREE.EquirectangularReflectionMapping;
//     scene.background = texture;
//     scene.environment = texture;
//     renderer.toneMapping = THREE.ACESFilmicToneMapping;
// renderer.toneMappingExposure = 0.6; // adjust brightness
// renderer.outputEncoding = THREE.sRGBEncoding;
//   }
// );

// const rgbeLoader = new RGBELoader();
// rgbeLoader.load(
//   "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/8k/winter_evening_8k.hdr",
//   (texture) => {
//     texture.mapping = THREE.EquirectangularReflectionMapping; // Map for reflections
//     scene.environment = texture; // Apply as environment
//     scene.background = texture; // Apply as background
//     renderer.toneMapping = THREE.ACESFilmicToneMapping;
//   }
// );

// id se button select (yaha '#' nahi aayega)
// const nextHdr = document.getElementById("next");

// // button click par dusra HDR load
// nextHdr.addEventListener("click", function () {
//   loader.load(
//     "WhatsApp-Image-2025-09-20-at-18.56.25_b31ae86c.hdr",
//     (texture) => {
//       texture.mapping = THREE.EquirectangularReflectionMapping;
//       scene.background = texture;
//       scene.environment = texture;
//     }
//   );
// });

// Texture
// const textureLoader = new THREE.TextureLoader();
// const texture = textureLoader.load("https://i.pinimg.com/originals/4f/3d/73/4f3d73b14466f9074597c9ddddab5fb8.jpg");

const textureLoader = new THREE.TextureLoader();
const texture = textureLoader.load("./image.png");
// 🎥 Create HTML video element
const video = document.createElement("video");
video.src = "./bg-video.mp4"; // ✅ your video path here
video.loop = true;
video.muted = true;
video.autoplay = true;
video.playsInline = true;
video.play();

// 🎥 Create THREE.VideoTexture
const videoTexture = new THREE.VideoTexture(video);
videoTexture.colorSpace = THREE.SRGBColorSpace;

// ✅ Set as background
scene.background = videoTexture;
// Sphere + Shader Material./
const geometry = new THREE.SphereGeometry(50, 64, 64); // smoother sphere

const material = new THREE.RawShaderMaterial({
  vertexShader: vertex,
  fragmentShader: fragment,
  side: THREE.DoubleSide,
  transparent: true,
  uniforms: {
    uFrequency: { value: new THREE.Vector2(2.0, 2.0) }, // ✅ proper vec2
    uTime: { value: 0.0 }, // ✅ will update in animate loop
    uTexture: { value: texture }, // optional
    bass: { value: 0.5 },
    vibrate: { value: 0.3 },
  },
});
console.log(geometry.attributes);

const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

sphere.position.set(0, 10, -130);

const ambient = new THREE.AmbientLight(0x222222);
scene.add(ambient);
scene.fog = new THREE.Fog(0x000000, 9, 25);

// OrbitControls

// Resize handling
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// // File input trigger
// let sFile = document.getElementById("fileInput");
// let fileButton = document.getElementById("fileBtn");

// fileButton.addEventListener("click", function () {
//   sFile.click();
// });

let audioCtx;
let audioElement;
let sourceNode;
let analyser;
let frequencyData;
let isPlaying = false;

document.getElementById("fileBtn").addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

document
  .getElementById("fileInput")
  .addEventListener("change", function (event) {
    const file = event.target.files[0];
    if (file) {
      if (audioElement) audioElement.pause();

      audioElement = new Audio();
      audioElement.src = URL.createObjectURL(file);
      audioElement.crossOrigin = "anonymous";

      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      sourceNode = audioCtx.createMediaElementSource(audioElement);

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;

      frequencyData = new Uint8Array(analyser.frequencyBinCount);

      sourceNode.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
  });

document.getElementById("playBtn").addEventListener("click", () => {
  if (audioElement && !isPlaying) {
    audioElement.play();
    isPlaying = true;
    analyzeAudio();
    document.querySelector(".menu").style.display = "none";
  }
});

document.getElementById("pauseBtn").addEventListener("click", () => {
  if (audioElement && isPlaying) {
    audioElement.pause();
    isPlaying = false;
  }
  material.uniforms.bass.value = 0;
  material.uniforms.vibrate.value = 0;
});

function analyzeAudio() {
  if (!isPlaying) return;

  analyser.getByteFrequencyData(frequencyData);

  // Bass = low bins (0–10)
  let bass = frequencyData.slice(0, 10).reduce((a, b) => a + b, 0) / 10;

  // Vibrate = mid-high bins (30–60)
  let vibrate =
    frequencyData.slice(30, 60).reduce((a, b) => a + b, 0) / (60 - 30);

  // Normalize 0–255 → 1–10
  bass = Math.max(1, Math.round((bass / 255) * 10));
  vibrate = Math.max(1, Math.round((vibrate / 255) * 10));

  console.log("Bass:", bass, "Vibrate:", vibrate);

  material.uniforms.bass.value = bass;
  material.uniforms.vibrate.value = vibrate;
  requestAnimationFrame(analyzeAudio);
}

document.getElementById("resetBtn").addEventListener("click", () => {
  location.reload(); // page reload kar dega
});

const clock = new THREE.Clock();
// Animate
function animate(time) {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();
  material.uniforms.uTime.value = elapsedTime;
  // shader time

  sphere.rotation.x -= 0.002;
  // sphere.rotation.z += 0.01;
  // sphere.rotation.y += 0.001;
  camera.lookAt(scene.position);
  renderer.render(scene, camera);
}

animate();



