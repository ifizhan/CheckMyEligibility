import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function mountOpportunityScene(stage, onResize) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 40);
  const sculpture = new THREE.Group();
  scene.add(sculpture, new THREE.HemisphereLight(0xe3edff, 0x495467, 2));

  const key = new THREE.DirectionalLight(0xfff2db, 3);
  key.position.set(-3, 6, 5);
  const rim = new THREE.DirectionalLight(0xa8c5f1, 2.1);
  rim.position.set(3, 3, -4);
  scene.add(key, rim);

  const material = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: .06 });
  const ivory = material(0xcfc7b7, .38);
  const paper = material(0xe6e0d1, .7);
  const edge = material(0xb2a996, .63);
  const slate = material(0x253142, .4);
  const backing = material(0x394e65, .44);

  function box(parent, w, h, d, surface, x, y, z, radius = .055) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), surface);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  box(sculpture, 4.7, .23, 2.9, slate, 0, -1.5, 0);
  box(sculpture, 4.2, .16, 2.65, backing, 0, -1.32, -.05);
  box(sculpture, 2.45, .42, 1.4, slate, .32, -1.04, -.62);
  box(sculpture, 1.95, .26, 1.15, backing, .55, -.71, -.7);

  const certificate = new THREE.Group();
  certificate.position.set(.5, .59, -.57);
  certificate.rotation.set(-.14, -.13, -.11);
  sculpture.add(certificate);
  box(certificate, 1.88, 2.28, .13, ivory, 0, 0, 0, .08);
  for (const [y, width] of [[.72, 1.32], [.45, 1.21], [.19, .88]]) {
    box(certificate, width, .055, .05, edge, -.67 + width / 2, y, .088, .022);
  }
  const seal = new THREE.Group();
  seal.position.set(.37, -.5, .09);
  certificate.add(seal);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .05, 32), backing);
  disc.rotation.x = Math.PI / 2;
  seal.add(disc);
  seal.add(new THREE.Mesh(new THREE.TorusGeometry(.36, .025, 8, 40), ivory));
  const check = new THREE.CurvePath();
  const points = [[-.157, .012, .045], [-.044, -.087, .045], [.16, .118, .045]].map(item => new THREE.Vector3(...item));
  check.add(new THREE.LineCurve3(points[0], points[1]));
  check.add(new THREE.LineCurve3(points[1], points[2]));
  seal.add(new THREE.Mesh(new THREE.TubeGeometry(check, 20, .032, 8, false), paper));

  const book = new THREE.Group();
  book.position.set(-.42, -.93, .69);
  book.rotation.set(.1, -.17, -.02);
  sculpture.add(book);
  for (const sign of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.rotation.z = sign * .19;
    book.add(leaf);
    box(leaf, 1.43, .11, 1.73, backing, sign * .71, 0, 0);
    for (let layer = 0; layer < 5; layer++) {
      box(leaf, 1.37 - layer * .009, .035, 1.64 - layer * .005, layer % 2 ? paper : edge,
        sign * (.68 - layer * .008), .043 + layer * .033, -.01, .012);
    }
    for (let line = 0; line < 4; line++) {
      box(leaf, 1.02 - line * .09, .012, .023, edge, sign * .69, .196, -.48 + line * .17, .005);
    }
  }

  const grain = new THREE.Group();
  grain.position.set(1.77, -1.15, -.34);
  grain.rotation.z = -.31;
  sculpture.add(grain);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.018, .025, 1.63, 10), edge);
  stem.position.y = .815;
  grain.add(stem);
  const seedGeometry = new THREE.SphereGeometry(1, 14, 10);
  for (let index = 0; index < 6; index++) {
    const direction = index % 2 ? -1 : 1;
    const seed = new THREE.Mesh(seedGeometry, ivory);
    seed.scale.set(.07, .21 - index * .009, .065);
    seed.position.set(direction * .115, .86 + index * .13, 0);
    seed.rotation.z = -direction * .64;
    grain.add(seed);
  }

  let lost = false;
  let lastWidth;
  let lastHeight;
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height || (width === lastWidth && height === lastHeight)) return;
    lastWidth = width;
    lastHeight = height;
    camera.aspect = width / height;
    camera.position.set(.0, 2.4, Math.max(8.8, 8.8 / camera.aspect));
    camera.lookAt(0, -.13, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  stage.append(renderer.domElement);
  const observer = new ResizeObserver(onResize);
  observer.observe(stage);
  renderer.domElement.addEventListener('webglcontextlost', () => {
    lost = true;
    if (renderer.domElement.isConnected) stage.classList.remove('is-webgl-ready');
  });

  return {
    render(yaw, pitch, lift) {
      if (lost) return;
      resize();
      sculpture.rotation.set(pitch, yaw, 0);
      sculpture.position.y = lift;
      renderer.render(scene, camera);
      stage.classList.add('is-webgl-ready');
    },
    dispose() {
      observer.disconnect();
      const used = new Set();
      sculpture.traverse(node => {
        if (node.geometry) used.add(node.geometry);
        if (node.material) used.add(node.material);
      });
      for (const resource of used) resource.dispose();
      stage.classList.remove('is-webgl-ready');
      renderer.dispose();
      renderer.domElement.remove();
      renderer.forceContextLoss();
    }
  };
}
