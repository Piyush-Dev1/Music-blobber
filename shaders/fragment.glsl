// precision mediump float;

// // Uniforms
// uniform sampler2D uTexture;

// // Varyings
// varying vec2 vUv;

// void main() {
//     //pattern 8
//     // float shader = step(0.9,mod(vUv.y * 10.0,1.0));
//     //pattern 9
//     // float shader = step(0.9,mod(vUv.x * 10.0,1.0));
//     //pattern 10
//     // float shader = step(0.5,mod(vUv.y * 2.0,1.0));
//     // float shader = step(0.5,mod(vUv.y * 2.0,1.0));
//     //pattern 11
//     // float shader2 = step(0.9,mod(vUv.x * 10.0,1.0));
//     // if(shader>=0.5){
//     //     shader = 1.0;
//     // }else{
//     //     shader = 0.1;
//     // }
//     // pattern 12
//     // gl_FragColor = vec4(vec3(shader+shader2),1.);
//     // float mask = shader + shader2;
//     // gl_FragColor = vec4(vec3(shader*shader2),mask);
    
//     // gl_FragColor = vec4(vec3(shader),1.);

//     // uv coordinate
// vec2 uv = vUv * 30.0;   // repeat 30x
// vec2 gv = fract(uv) - 0.5;  // local grid coordinate (-0.5..0.5)

// // circle radius
// float r = 0.3;

// // distance from center
// float d = length(gv);

// // smooth circle mask (edge soft ho jaye)
// float mask = smoothstep(r, r - 0.05, d);

// // gradient color (center → edge)
// vec3 colorA = vec3(6.0, 0.2, 2.6);  // pink
// vec3 colorB = vec3(.0, .6, 7.0);  // blue

// vec3 gradient = mix(colorA, colorB, d / r);

// // final output with transparency
// gl_FragColor = vec4(gradient, mask);

//     // Agar custom color chahiye, is line ko uncomment karo:
//     // gl_FragColor = vec4(0.6, 0.9, 1.0, 1.0);
// }

// **************************************************************
// precision mediump float;

// // Uniforms
// uniform float uFreq; // frequency input, can come from audio or procedural
// varying vec2 vUv;

// void main() {
//     vec2 uv = vUv * 3.0; // repeat pattern

//     // --- Side-by-side circles ---
//     vec2 grid = fract(uv); // create repeated unit cells
//     float d = length(grid - 0.5); // distance from center of each cell
//     float circleMask = smoothstep(0.25, 0.24, d); // soft circle edge

//     // --- Center cloth/fabric effect ---
//     vec2 centerUV = vUv - 0.5;
//     float warp = sin(centerUV.x * 10.0 + uFreq*5.0) * cos(centerUV.y * 10.0 + uFreq*5.0);
//     float centerMask = smoothstep(0.3, 0.0, length(centerUV)) * warp;

//     // --- Color setup ---
//     vec3 colorA = vec3(0.95, 0.2, 0.6);
//     vec3 colorB = vec3(0.2, 0.6, 1.0);
//     vec3 colorC = vec3(0.1, 1.0, 0.7);

//     // Combine patterns
//     vec3 color = mix(colorA, colorB, circleMask);
//     color = mix(color, colorC, centerMask);

//     gl_FragColor = vec4(color, 1.0);
// }

// **************************************************************

precision mediump float;
precision highp float;

// Uniforms
uniform float uTime; // animated time for wave motion
varying vec2 vUv;

void main() {
    vec2 uv = vUv * 100.0; // repeat pattern

    // --- Side-by-side particles (dots) ---
    vec2 grid = fract(uv);
    float d = length(grid - 0.9);
    float dotMask = smoothstep(0.3, 0.0, d);

    // --- Center blob (cloth-like warp) ---
    vec2 centerUV = vUv - 0.5;
    float warp = sin(centerUV.x * 15.0 + uTime * 1.0) 
               * cos(centerUV.y * 15.0 + uTime * 1.5);
    float blobMask = smoothstep(0.5, 0.3, length(centerUV)) * (0.5 + 0.5 * warp);

    // --- Dynamic multi-color (RGB shifting) ---
    vec3 rgbColor = vec3(
        0.2 + 0.03 * sin(uTime + uv.x * 1.0),   // Red channel
        0.02 + 0.5 * sin(uTime + uv.y * 8.0 + 0.0), // Green channel
        0.3 + 19. * sin(uTime + uv.x * 1.0 + 8.0)  // Blue channel
    );

    // Combine particle dots and blob center
    float finalMask = max(dotMask, blobMask);

    gl_FragColor = vec4(rgbColor, finalMask);
}
