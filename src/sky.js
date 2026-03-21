import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';

export function createSky(scene) {
  const geo = new THREE.SphereGeometry(300, 32, 16);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTop:    { value: new THREE.Color(0x3a7bd5) },
      uBottom: { value: new THREE.Color(0x87ceeb) },
      uExp:    { value: 0.4 },
    },
    vertexShader: `
      varying vec3 vWP;
      void main() {
        vWP = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uBottom;
      uniform float uExp;
      varying vec3 vWP;
      void main() {
        float h = normalize(vWP - cameraPosition).y;
        float t = pow(max(h, 0.0), uExp);
        gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1000;
  scene.add(mesh);
  return mat;
}
