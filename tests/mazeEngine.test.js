import test from 'node:test';
import assert from 'node:assert/strict';
import { gamesConfig } from '../config/games.js';
import {
  isPointInStart,
  isPointInFinish,
  isPointWalkable,
  evaluateMazeStep,
} from '../src/games/mazeEngine.js';

const { canvasWidth: W, canvasHeight: H, levels } = gamesConfig.maze;

test('mazeEngine: detects start and finish zones on all 3 levels', () => {
  for (const level of levels) {
    const sx = level.start.x + level.start.w / 2;
    const sy = level.start.y + level.start.h / 2;
    const fx = level.finish.x + level.finish.w / 2;
    const fy = level.finish.y + level.finish.h / 2;
    assert.equal(isPointInStart(sx, sy, level), true, `${level.name} start`);
    assert.equal(isPointInFinish(fx, fy, level), true, `${level.name} finish`);
    assert.equal(isPointWalkable(sx, sy, level, W, H), true);
    assert.equal(isPointWalkable(fx, fy, level, W, H), true);
  }
});

test('mazeEngine: out-of-bounds triggers out_of_bounds reset', () => {
  const level = levels[0];
  assert.equal(
    evaluateMazeStep({ prevPos: { x: 40, y: 180 }, nextPos: { x: -5, y: 180 }, level, width: W, height: H }).status,
    'out_of_bounds'
  );
  assert.equal(
    evaluateMazeStep({ prevPos: { x: 600, y: 180 }, nextPos: { x: W + 2, y: 180 }, level, width: W, height: H }).status,
    'out_of_bounds'
  );
});

test('mazeEngine: wall collision and fast-sweep tunneling are both caught', () => {
  const level = levels[1];
  // Clearly outside any corridor
  assert.equal(
    evaluateMazeStep({ prevPos: { x: 40, y: 320 }, nextPos: { x: 40, y: 10 }, level, width: W, height: H }).status,
    'hit_wall'
  );
  // Fast horizontal sweep straight across wall gap in level 2 (from start to finish)
  assert.equal(
    evaluateMazeStep({ prevPos: { x: 40, y: 320 }, nextPos: { x: 580, y: 40 }, level, width: W, height: H }).status,
    'hit_wall'
  );
});

test('mazeEngine: valid corridor traversal on Level 1 wins cleanly', () => {
  const level = levels[0];
  const waypoints = [
    { x: 50, y: 190 },
    { x: 215, y: 190 },
    { x: 215, y: 95 },
    { x: 395, y: 95 },
    { x: 395, y: 190 },
    { x: 575, y: 190 },
  ];
  let status = 'ok';
  for (let i = 1; i < waypoints.length; i++) {
    status = evaluateMazeStep({
      prevPos: waypoints[i - 1],
      nextPos: waypoints[i],
      level,
      width: W,
      height: H,
    }).status;
    if (status === 'hit_wall' || status === 'out_of_bounds') break;
  }
  assert.equal(status, 'win');
});
