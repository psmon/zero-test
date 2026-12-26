const fs = require('fs');
const path = require('path');

/**
 * Fetches the number of games to play from Jev.
 * Uses the environment variable for the API key.
 */
async function getGamesToPlay() {
  try {
    const envPath = path.join(process.cwd(), '.secrets', 'jev.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/^TYPESAFE_API_KEY=(.+)$/m);
    if (!match) {
      console.warn('Could not find TYPESAFE_API_KEY in .secrets/jev.env');
      return 3;
    }
    const key = match[1].trim();

    const response = await fetch('https://api.typesafe.ai/v1/systemone', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'jev-latest',
        state: 'We are about to start an automated E2E test for a 3D Tetris game. How many rounds of play should the agent attempt? Please provide an integer between 1 and 5.',
        questions: {
          count: {
            type: 'choice',
            instructions: 'How many games?',
            criteria: {
              one: '1 game',
              two: '2 games',
              three: '3 games',
              four: '4 games',
              five: '5 games'
            }
          }
        }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Jev API error: ${response.status} - ${errorBody}`);
      return 3;
    }

    const body = await response.json();
    const choice = body.answers?.count?.choice;

    const mapping = {
      'one': 1,
      'two': 2,
      'three': 3,
      'four': 4,
      'five': 5
    };

    return mapping[choice] || 3;
  } catch (err) {
    console.error('Error in getGamesToPlay:', err.message);
    return 3;
  }
}

module.exports = { getGamesToPlay };
