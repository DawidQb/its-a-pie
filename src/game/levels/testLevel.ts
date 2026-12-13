import { Music, levelBackground } from '../../assets/keys';
import type { LevelDef } from './types';

const [sky, far, mid, near] = levelBackground(1);

/** Test wave script for the core loop: introduces each basic enemy, then mixes them. */
export const TEST_LEVEL: LevelDef = {
  number: 1,
  title: 'game.testWave',
  music: Music.Level1,
  background: [
    { key: sky, speed: 0 },
    { key: far, speed: 25 },
    { key: mid, speed: 70 },
    { key: near, speed: 160 },
  ],
  waves: [
    {
      at: 2,
      spawns: [
        { type: 'apple', y: 0.5, formation: { kind: 'column', count: 3 } },
        { type: 'apple', y: 0.2, delay: 2, drop: 'triple' },
        { type: 'apple', y: 0.8, delay: 2.5, drop: 'bomb' },
      ],
    },
    {
      at: 7,
      spawns: [
        { type: 'blueberry', y: 0.3, formation: { kind: 'train', count: 4 } },
        { type: 'blueberry', y: 0.75, delay: 1.5, formation: { kind: 'train', count: 3 } },
      ],
    },
    {
      at: 14,
      spawns: [
        { type: 'pumpkin', y: 0.5, drop: 'rush' },
        { type: 'apple', y: 0.15, delay: 1, path: { kind: 'swoop', speed: 220, rise: 200 } },
        { type: 'apple', y: 0.85, delay: 1, path: { kind: 'swoop', speed: 220, rise: -200 } },
      ],
    },
    {
      at: 22,
      spawns: [
        { type: 'cream', y: 0.25, drop: 'shield' },
        { type: 'cream', y: 0.75, delay: 1.2, path: { kind: 'stop', stopX: 880, hold: 4.5 } },
      ],
    },
    {
      at: 31,
      spawns: [
        { type: 'tart', y: 0.5 },
        { type: 'apple', y: 0.15, delay: 1, drop: 'heart' },
      ],
    },
    {
      at: 36,
      spawns: [
        { type: 'tart', y: 0.25, formation: { kind: 'v', count: 7, spacing: 50 } },
        { type: 'apple', y: 0.75, delay: 0.5, formation: { kind: 'column', count: 2 } },
        { type: 'cream', y: 0.55, delay: 2 },
        { type: 'blueberry', y: 0.4, delay: 3, formation: { kind: 'train', count: 3 } },
      ],
    },
  ],
};
