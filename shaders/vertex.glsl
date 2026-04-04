precision highp float;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

uniform vec2 uFrequency;
uniform float uTime;

uniform float bass;
uniform float vibrate;

attribute vec3 position;
attribute vec2 uv;

varying vec2 vUv;

void main() {
  vec4 setPosition = vec4(position, 1.0);

  vec4 modelPosition = modelMatrix * setPosition;

  // Wave effect
  modelPosition.z += sin(modelPosition.x * 6.4 * 9.0+9.0 * uFrequency.x + uTime * 4.0)*bass;
  modelPosition.z += sin(modelPosition.x * 1. * 9.0+9.0 * uFrequency.y + uTime * 8.0)*vibrate;

  vec4 viewPosition = viewMatrix * modelPosition;
  vec4 projectionPosition = projectionMatrix * viewPosition;

  gl_Position = projectionPosition;

  vUv = uv; // ✅ Correct way
}


//  precision mediump float;
//     attribute vec3 position;

//     uniform mat4 modelViewMatrix;
//     uniform mat4 projectionMatrix;

//     void main() {
//       gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
//     }




