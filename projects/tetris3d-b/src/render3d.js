/**
 * render3d.js - 3D rendering using Canvas 2D with pseudo-3D projection
 */

class Renderer3D {
    constructor(canvas, width, height) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = width;
        this.height = height;
        
        // Camera settings
        this.fov = 400;
        this.cameraZ = -15; // Distance from origin
        this.rotationX = 0.5;
        this.rotationY = 0.5;
    }

    // Simple isometric-like projection: (x, y, z) -> (screenX, screenY)
    project(x, y, z) {
        // 1. Translate to origin
        let px = x - 5; // Center X (width/2)
        let py = y - 10; // Center Y (height/2)
        let pz = z;

        // 2. Apply rotation (simplified)
        // Rotate around X axis
        let tempY = py * Math.cos(this.rotationX) - pz * Math.sin(this.rotationX);
        let tempZ = py * Math.sin(this.rotationX) + pz * Math.cos(this.rotationX);
        py = tempY;
        pz = tempZ;

        // Rotate around Y axis
        let tempX = px * Math.cos(this.rotationY) + pz * Math.sin(this.rotationY);
        pz = -px * Math.sin(this.rotationY) + pz * Math.cos(this.rotationY);
        px = tempX;

        // 3. Perspective projection
        let scale = this.fov / (this.fov + pz);
        let screenX = this.width / 2 + px * scale;
        let screenY = this.height / 2 + py * scale;

        return {
            x: screenX,
            y: screenY,
            scale: scale
        };
    }

    drawCube(x, y, z, color, size = 1) {
        const ctx = this.ctx;
        // Draw the cube faces
        // For simplicity, we draw a single colored square at (x,y) with size
        // In a real 3D renderer, we'd draw all 6 faces with different shades.
        
        const proj = this.project(x, y, z);
        const drawSize = size * 20 * proj.scale;

        ctx.fillStyle = color;
        // Draw a simple square to represent the block in 3D space
        ctx.fillRect(proj.x - drawSize/2, proj.y - drawSize/2, drawSize, drawSize);
        
        // Add a slight border to see individual blocks
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.strokeRect(proj.x - drawSize/2, proj.y - drawSize/2, drawSize, drawSize);
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    render(board, activePiece) {
        this.clear();

        // 1. Draw the board (static blocks)
        for (let z = 0; z < board.depth; z++) {
            for (let y = 0; y < board.height; y++) {
                for (let x = 0; x < board.width; x++) {
                    const color = board.getCell(x, y, z);
                    if (color) {
                        this.drawCube(x, y, z, color);
                    }
                }
            }
        }

        // 2. Draw the active piece
        if (activePiece) {
            for (let r = 0; r < activePiece.currentShape.length; r++) {
                for (let c = 0; c < activePiece.currentShape[r].length; c++) {
                    if (activePiece.currentShape[r][c] !== 0) {
                        // Calculate position based on piece's current state
                        const px = activePiece.position.x + c;
                        const py = activePiece.position.y + r;
                        const pz = activePiece.position.z;
                        this.drawCube(px, py, pz, activePiece.color);
                    }
                }
            }
        }
    }
}

window.__tetris_renderer = Renderer3D;