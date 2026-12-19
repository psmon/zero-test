// render.js - Three.js 3D rendering logic
import * as THREE from 'https://cdn.skypack.dev/three@0.170.0';

export class Renderer {
  constructor(container, width, height) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111111);

    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.set(5, 15, 20);
    this.camera.lookAt(5, 10, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 20, 10);
    this.scene.add(directionalLight);

    // Grid helper for the floor
    const gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
    gridHelper.position.set(4.5, -0.5, 4.5);
    this.scene.add(gridHelper);

    this.cubes = []; // To track mesh objects for the board and pieces
  }

  clearCubes() {
    this.cubes.forEach(cube => this.scene.remove(cube));
    this.cubes = [];
  }

  drawBoard(grid) {
    this.clearCubes();
    const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);

    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] !== 0) {
          const material = new THREE.MeshPhongMaterial({ color: grid[y][x] });
          const cube = new THREE.Mesh(geometry, material);
          cube.position.set(x, y, 0);
          this.scene.add(cube);
          this.cubes.push(cube);
        }
      }
    }
  }

  drawPiece(cells, xOffset, yOffset, color) {
    const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const material = new THREE.MeshPhongMaterial({ color: color, transparent: true, opacity: 0.7 });
    
    cells.forEach(([x, y]) => {
      const cube = new THREE.Mesh(geometry, material);
      cube.position.set(x + xOffset, y + yOffset, 0);
      this.scene.add(cube);
      this.cubes.push(cube);
    });
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  resize(width, height) {
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
