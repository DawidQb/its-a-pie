import { Music, levelBackground } from '../../assets/keys';
import type { LevelDef } from './types';

const [sky, far, mid, near] = levelBackground(2);

/**
 * Level 2 — Berlin at sunset (PRD §8): the full basic roster in denser, mixed waves, every pie
 * in a little black hat, then the Currywurst Pie.
 */
export const LEVEL_2: LevelDef = {
  number: 2,
  name: 'level.2',
  music: Music.Level2,
  bossMusic: Music.Boss,
  boss: 'currywurst',
  costume: { texture: 'costume-berlin', anchorX: 0.05, anchorY: -0.48, width: 0.5 },
  background: [
    { key: sky, speed: 0 },
    { key: far, speed: 30 },
    { key: mid, speed: 85 },
    { key: near, speed: 190 },
  ],
  waves: [
    {
      at: 3,
      spawns: [
        { type: 'apple', y: 0.3, formation: { kind: 'train', count: 4 } },
        { type: 'apple', y: 0.7, delay: 1, formation: { kind: 'train', count: 4 } },
      ],
    },
    {
      at: 9,
      spawns: [
        { type: 'blueberry', y: 0.5, formation: { kind: 'train', count: 5 } },
        { type: 'apple', y: 0.15, delay: 2, path: { kind: 'swoop', rise: 280 }, drop: 'triple' },
      ],
    },
    {
      at: 15,
      spawns: [
        { type: 'tart', y: 0.3 },
        { type: 'tart', y: 0.7, delay: 1.5 },
      ],
    },
    {
      at: 21,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.8, path: { kind: 'stop', stopX: 900, hold: 4.5 } },
        { type: 'apple', y: 0.5, delay: 1, formation: { kind: 'v', count: 5 } },
      ],
    },
    {
      at: 27,
      spawns: [
        { type: 'pumpkin', y: 0.35, drop: 'rush' },
        { type: 'pumpkin', y: 0.65, delay: 1 },
        { type: 'blueberry', y: 0.15, delay: 2, formation: { kind: 'train', count: 3 } },
      ],
    },
    {
      at: 33,
      spawns: [
        { type: 'blueberry', y: 0.3, formation: { kind: 'train', count: 4 } },
        { type: 'blueberry', y: 0.7, formation: { kind: 'train', count: 4 } },
        { type: 'cream', y: 0.5, delay: 2, drop: 'shield' },
      ],
    },
    {
      at: 39,
      spawns: [
        { type: 'tart', y: 0.5, formation: { kind: 'v', count: 8, spacing: 46 } },
        { type: 'cream', y: 0.2, delay: 2.5 },
      ],
    },
    {
      at: 45,
      spawns: [
        { type: 'blueberry', y: 0.5, formation: { kind: 'v', count: 5 } },
        { type: 'apple', y: 0.2, delay: 1.5, formation: { kind: 'train', count: 4 } },
        {
          type: 'apple',
          y: 0.8,
          delay: 1.5,
          formation: { kind: 'train', count: 4 },
          drop: 'random',
        },
      ],
    },
    {
      at: 51,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.5, delay: 0.8, path: { kind: 'stop', stopX: 880, hold: 4.5 } },
        { type: 'cream', y: 0.8, delay: 1.6 },
        { type: 'apple', y: 0.35, delay: 3, drop: 'heart' },
      ],
    },
    {
      at: 57,
      spawns: [
        { type: 'apple', y: 0.5, formation: { kind: 'v', count: 7 } },
        { type: 'pumpkin', y: 0.2, delay: 1.5 },
        { type: 'pumpkin', y: 0.8, delay: 1.5, drop: 'bomb' },
      ],
    },
    {
      at: 63,
      spawns: [
        { type: 'tart', y: 0.3, formation: { kind: 'cluster', count: 8, spread: 32 } },
        { type: 'blueberry', y: 0.75, delay: 1, formation: { kind: 'v', count: 5 } },
      ],
    },
    {
      at: 70,
      spawns: [
        { type: 'pumpkin', y: 0.25 },
        { type: 'pumpkin', y: 0.5, delay: 0.5 },
        { type: 'pumpkin', y: 0.75, delay: 1 },
        { type: 'tart', y: 0.5, delay: 3, formation: { kind: 'v', count: 8, spacing: 46 } },
        { type: 'apple', y: 0.15, delay: 5, drop: 'random' },
      ],
    },
  ],
};
