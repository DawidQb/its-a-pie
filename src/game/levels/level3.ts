import { Music, levelBackground } from '../../assets/keys';
import type { LevelDef } from './types';

const [sky, far, mid, near] = levelBackground(3);

/**
 * Level 3 — Song contest finale (PRD §8): the full roster in sequins plus the Level-3-only
 * Meringue and Shielded pies, a scoreboard that fills as pies fall, "12 points!" wave clears,
 * then the Diva Pie. The arena doesn't scroll (only the crowd drifts by).
 */
export const LEVEL_3: LevelDef = {
  number: 3,
  name: 'level.3',
  music: Music.Level3,
  // The euro-pop keeps going into the boss; the Diva switches to the key-change track.
  bossMusic: Music.Level3,
  boss: 'diva',
  songContest: true,
  costume: { texture: 'costume-sequins', anchorX: 0, anchorY: 0.22, width: 0.72 },
  background: [
    { key: sky, speed: 0 },
    { key: far, speed: 0 },
    { key: mid, speed: 20 },
    { key: near, speed: 70 },
  ],
  waves: [
    {
      at: 3,
      spawns: [
        { type: 'apple', y: 0.3, formation: { kind: 'train', count: 4 } },
        { type: 'blueberry', y: 0.7, delay: 1, formation: { kind: 'train', count: 4 } },
      ],
    },
    { at: 10, spawns: [{ type: 'meringue', y: 0.5, drop: 'triple' }] },
    {
      at: 16,
      spawns: [
        { type: 'meringue', y: 0.3 },
        { type: 'meringue', y: 0.7, delay: 1.5 },
        { type: 'apple', y: 0.5, delay: 3, formation: { kind: 'column', count: 3 } },
      ],
    },
    { at: 24, spawns: [{ type: 'shielded', y: 0.5, drop: 'bomb' }] },
    {
      at: 31,
      spawns: [
        { type: 'shielded', y: 0.3 },
        { type: 'shielded', y: 0.7, delay: 1.5 },
        { type: 'tart', y: 0.5, delay: 3 },
      ],
    },
    {
      at: 39,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.8, delay: 0.8, path: { kind: 'stop', stopX: 900, hold: 4.5 } },
        { type: 'blueberry', y: 0.5, delay: 2, formation: { kind: 'train', count: 5 } },
      ],
    },
    {
      at: 47,
      spawns: [
        { type: 'pumpkin', y: 0.5, drop: 'rush' },
        { type: 'meringue', y: 0.2, delay: 1 },
        { type: 'meringue', y: 0.8, delay: 1 },
      ],
    },
    {
      at: 55,
      spawns: [
        { type: 'tart', y: 0.25 },
        { type: 'tart', y: 0.75, delay: 1 },
        { type: 'shielded', y: 0.5, delay: 2.5 },
      ],
    },
    {
      at: 63,
      spawns: [
        { type: 'apple', y: 0.5, formation: { kind: 'v', count: 7 } },
        {
          type: 'apple',
          y: 0.1,
          delay: 2,
          path: { kind: 'swoop', rise: 300 },
          formation: { kind: 'train', count: 3 },
        },
        {
          type: 'apple',
          y: 0.9,
          delay: 2,
          path: { kind: 'swoop', rise: -300 },
          formation: { kind: 'train', count: 3 },
        },
      ],
    },
    {
      at: 71,
      spawns: [
        { type: 'cream', y: 0.5, drop: 'shield' },
        { type: 'meringue', y: 0.2, delay: 1.5 },
        { type: 'shielded', y: 0.8, delay: 1.5 },
      ],
    },
    {
      at: 80,
      spawns: [
        { type: 'blueberry', y: 0.3, formation: { kind: 'train', count: 5 } },
        { type: 'blueberry', y: 0.7, formation: { kind: 'train', count: 5 } },
        { type: 'pumpkin', y: 0.5, delay: 2.5 },
      ],
    },
    {
      at: 89,
      spawns: [
        { type: 'tart', y: 0.5, formation: { kind: 'v', count: 8, spacing: 46 } },
        { type: 'meringue', y: 0.25, delay: 2 },
        { type: 'meringue', y: 0.75, delay: 2.5, drop: 'heart' },
      ],
    },
    {
      at: 98,
      spawns: [
        { type: 'shielded', y: 0.2 },
        { type: 'shielded', y: 0.5, delay: 1 },
        { type: 'shielded', y: 0.8, delay: 2 },
      ],
    },
    {
      at: 107,
      spawns: [
        { type: 'cream', y: 0.25 },
        { type: 'cream', y: 0.75, delay: 0.6 },
        {
          type: 'apple',
          y: 0.5,
          delay: 1.5,
          formation: { kind: 'column', count: 4, spacing: 100 },
        },
        { type: 'tart', y: 0.5, delay: 4 },
      ],
    },
    {
      at: 116,
      spawns: [
        { type: 'pumpkin', y: 0.3 },
        { type: 'pumpkin', y: 0.7, delay: 0.5 },
        { type: 'meringue', y: 0.5, delay: 2, drop: 'random' },
      ],
    },
    {
      at: 124,
      spawns: [
        { type: 'blueberry', y: 0.5, formation: { kind: 'v', count: 7 } },
        { type: 'shielded', y: 0.2, delay: 2 },
        { type: 'tart', y: 0.8, delay: 3 },
      ],
    },
    {
      at: 133,
      spawns: [
        { type: 'meringue', y: 0.2 },
        { type: 'meringue', y: 0.5, delay: 1 },
        { type: 'meringue', y: 0.8, delay: 2 },
        { type: 'apple', y: 0.35, delay: 3, formation: { kind: 'train', count: 4 } },
      ],
    },
    {
      at: 142,
      spawns: [
        { type: 'cream', y: 0.5 },
        { type: 'shielded', y: 0.25, delay: 1 },
        { type: 'shielded', y: 0.75, delay: 1.5 },
        { type: 'tart', y: 0.5, delay: 4, drop: 'bomb' },
      ],
    },
    {
      at: 151,
      spawns: [
        { type: 'apple', y: 0.2, formation: { kind: 'train', count: 5 } },
        { type: 'apple', y: 0.8, formation: { kind: 'train', count: 5 } },
        { type: 'blueberry', y: 0.5, delay: 1, formation: { kind: 'train', count: 5 } },
      ],
    },
    {
      at: 160,
      spawns: [
        { type: 'pumpkin', y: 0.5 },
        { type: 'meringue', y: 0.2, delay: 1 },
        { type: 'shielded', y: 0.8, delay: 1 },
        { type: 'tart', y: 0.3, delay: 3 },
      ],
    },
    {
      at: 170,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.8, delay: 0.5, path: { kind: 'stop', stopX: 900, hold: 4.5 } },
        { type: 'meringue', y: 0.5, delay: 1.5 },
        { type: 'tart', y: 0.5, delay: 4, formation: { kind: 'v', count: 8, spacing: 46 } },
        { type: 'apple', y: 0.15, delay: 6, drop: 'random' },
      ],
    },
  ],
};
