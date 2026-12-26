const fs = require('fs');

/**
 * Jev Client for Tetris 3D.
 * This script interacts with the WebMCP tools via a browser automation tool (e.g., Playwright)
 * and uses Jev to decide the next move based on the game state.
 */

async function callJev(state) {
  const key = fs.readFileSync('.secrets/jev.env', 'utf8').match(/^TYPESAFE_API_KEY=(.+)$/m)[1].trim();
  
  const response = await fetch('https://api.typesafe.ai/v1/systemone', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${key}`, 
      'Content-Type': 'application/json' 
    },
    body: JSON.stringify({
      model: 'jev-latest',
      state: `Current Tetris game state: ${JSON.stringify(state)}`,
      questions: {
        move: {
          type: 'choice',
          instructions: 'What is the best next move?',
          criteria: {
            'move_left': 'Move piece left',
            'move_right': 'Move piece right',
            'rotate_cw': 'Rotate clockwise',
            'soft_drop': 'Drop piece down',
            'hard_drop': 'Hard drop to bottom',
            'wait': 'Do nothing (let it fall)'
          }
        }
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Jev API error: ${response.status} - ${errorText}`);
  }

  const body = await response.json();
  return body.answers.move; // returns { choice: '...', confidence: ..., probabilities: ... }
}

module.exports = { callJev };
