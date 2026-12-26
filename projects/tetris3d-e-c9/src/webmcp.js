/**
 * WebMCP implementation for Tetris 3D
 * Provides tools to the agent via window.navigator.modelContext (if available) 
 * or a fallback window.__tetrisTools.
 */

export function initWebMCP(game) {
  const tools = {
    getState: () => {
      return {
        score: game.score