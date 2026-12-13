import { Music, levelBackground } from '../../assets/keys';
import type { LevelDef } from './types';

const [sky, far, mid, near] = levelBackground(1);

/**
 * Level 1 — Countryside (PRD §8): about 70 seconds of waves that introduce the basic roster one
 * type at a time (apple → blueberry → pumpkin → cream → tarts), then mix them, then the
 * Giant Apple Pie.
 */
export const LEVEL_1: LevelDef = {
  number: 1,
  name: 'level.1',
  music: Music.Level1,
  bossMusic: Music.Boss,
  boss: 'apple',
  background: [
    { key: sky, speed: 0 },
    { key: far, speed: 25 },
    { key: mid, speed: 70 },
    { key: near, speed: 160 },
  ],
  waves: [
    // Apple Pie: straight lines.
    { at: 3, spawns: [{ type: 'apple', y: 0.5, formation: { kind: 'column', count: 3 } }] },
    { at: 7, spawns: [{ type: 'apple', y: 0.25, formation: { kind: 'train', count: 4 } }] },
    {
      at: 11,
      spawns: [
        { type: 'apple', y: 0.1, path: { kind: 'swoop', rise: 260 }, drop: 'triple' },
        { type: 'apple', y: 0.9, path: { kind: 'swoop', rise: -260 } },
        { type: 'apple', y: 0.5, delay: 1, formation: { kind: 'column', count: 2, spacing: 120 } },
      ],
    },
    // Blueberry Pie: sine waves.
    { at: 16, spawns: [{ type: 'blueberry', y: 0.3, formation: { kind: 'train', count: 4 } }] },
    {
      at: 22,
      spawns: [
        { type: 'blueberry', y: 0.25, formation: { kind: 'train', count: 4 } },
        { type: 'blueberry', y: 0.75, delay: 1, formation: { kind: 'train', count: 4 } },
        { type: 'apple', y: 0.5, delay: 3, drop: 'random' },
      ],
    },
    // Pumpkin Pie: slow and sturdy.
    { at: 28, spawns: [{ type: 'pumpkin', y: 0.5, drop: 'rush' }] },
    {
      at: 34,
      spawns: [
        { type: 'pumpkin', y: 0.7 },
        { type: 'blueberry', y: 0.3, delay: 1, formation: { kind: 'train', count: 3 } },
      ],
    },
    // Cream Pie: stops and throws telegraphed splats.
    { at: 40, spawns: [{ type: 'cream', y: 0.3, drop: 'shield' }] },
    {
      at: 46,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.8, delay: 0.8, path: { kind: 'stop', stopX: 880, hold: 4.5 } },
        { type: 'blueberry', y: 0.5, delay: 2, formation: { kind: 'train', count: 3 } },
      ],
    },
    // Mini Tarts: swarms.
    { at: 52, spawns: [{ type: 'tart', y: 0.5 }] },
    {
      at: 57,
      spawns: [
        { type: 'tart', y: 0.5, formation: { kind: 'v', count: 7, spacing: 50 } },
        { type: 'apple', y: 0.1, delay: 1.5, path: { kind: 'swoop', rise: 250 } },
        { type: 'apple', y: 0.9, delay: 1.5, path: { kind: 'swoop', rise: -250 } },
      ],
    },
    // Everything mixed, slightly denser.
    {
      at: 63,
      spawns: [
        { type: 'cream', y: 0.25 },
        { type: 'tart', y: 0.7, delay: 1 },
        {
          type: 'apple',
          y: 0.5,
          delay: 3,
          formation: { kind: 'column', count: 3 },
          drop: 'triple',
        },
      ],
    },
    {
      at: 69,
      spawns: [
        { type: 'apple', y: 0.5, formation: { kind: 'v', count: 7 } },
        { type: 'blueberry', y: 0.15, delay: 2, formation: { kind: 'train', count: 3 } },
        {
          type: 'blueberry',
          y: 0.85,
          delay: 2,
          formation: { kind: 'train', count: 3 },
          drop: 'random',
        },
      ],
    },
  ],
};
