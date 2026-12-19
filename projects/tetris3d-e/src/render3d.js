import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class Renderer3D {
  constructor(container, board) {
    this.container = container;
    this.board = board;
    
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111111);

    this.camera = new THREE.PerspectiveCamera(
      75, 
      window.innerWidth / window.innerHeight, 
      0.1, 
      1000
    );
    // Set camera to a slightly tilted perspective view
    this.camera.position.set(5, 10, 15);
    this.camera.lookAt(5, 10, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    this.scene.add(directionalLight);

    // Create the board visual representation (a container for blocks)
    this.blockGroup = new THREE.Group();
    this.scene.add(this.blockGroup);

    // Create a visual grid/floor for the board
    this.createBoardVisual();
  }

  createBoardVisual() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshPhongMaterial({ color: 0x333333, transparent: true, opacity: 0.2 });
    
    for (let y = 0; y < this.board.height; y++) {
      for (let x = 0; x < this.board.width; x++) {
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(x, this.board.height - 1 - y, 0);
        this.scene.add(cube);
      }
    }
  }

  render(game) {
    // Clear previous piece visuals (not the board grid)
    this.clearCurrentPiece();

    // Draw current piece
    this.drawPiece(game.currentPiece, game.currentX, game.currentY);

    // Draw board blocks
    this.drawBoard();

    this.renderer.render(this.scene, this.camera);
  }

  clearCurrentPiece() {
    // We'll use a separate group for the active piece to clear it easily
    if (this.activePieceGroup) {
      this.scene.remove(this.activePieceGroup);
    }
    this.activePieceGroup = new THREE.Group();
    this.scene.add(this.activePieceGroup);
  }

  drawPiece(piece, x, y) {
    const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const material = new THREE.MeshPhongMaterial({ color: piece.color });

    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c] !== 0) {
          const cube = new THREE.Mesh(geometry, material);
          // Adjust position to match board coordinates
          cube.position.set(x + c, this.board.height - 1 - (y + r), 0);
          this.activePieceGroup.add(cube);
        }
      }
    }
  }

  drawBoard() {
    // Clear existing board blocks group if it exists
    if (this.boardGroup) {
      this.scene.remove(this.boardGroup);
    }
    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);

    const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);

    for (let y = 0; y < this.board.height; y++) {
      for (let x = 0; x < this.board.width; x++) {
        const color = this.board.grid[y][x];
        if (color !== null) {
          const material = new THREE.MeshPhongMaterial({ color: color });
          const cube = new THREE.Mesh(geometry, material);
          cube.position.set(x, this.board.height - 1 - y, 0);
          this.boardGroup.add(cube);
        }
      }
    }
  }
}
