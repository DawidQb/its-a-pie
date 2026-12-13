import { Music, levelBackground } from '../../assets/keys';
import type { LevelDef } from './types';

const [sky, far, mid, near] = levelBackground(1);

/**
 * Level 1 — Countryside (PRD §8): about 3 minutes of waves that introduce the basic roster one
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
    { at: 8, spawns: [{ type: 'apple', y: 0.25, formation: { kind: 'train', count: 4 } }] },
    { at: 12, spawns: [{ type: 'apple', y: 0.75, formation: { kind: 'train', count: 4 } }] },
    { at: 17, spawns: [{ type: 'apple', y: 0.5, formation: { kind: 'v', count: 5 } }] },
    {
      at: 23,
      spawns: [
        { type: 'apple', y: 0.1, path: { kind: 'swoop', rise: 260 }, drop: 'triple' },
        { type: 'apple', y: 0.9, path: { kind: 'swoop', rise: -260 } },
        { type: 'apple', y: 0.5, delay: 1, formation: { kind: 'column', count: 2, spacing: 120 } },
      ],
    },
    // Blueberry Pie: sine waves.
    { at: 30, spawns: [{ type: 'blueberry', y: 0.3, formation: { kind: 'train', count: 4 } }] },
    { at: 36, spawns: [{ type: 'blueberry', y: 0.7, formation: { kind: 'train', count: 4 } }] },
    {
      at: 42,
      spawns: [
        { type: 'blueberry', y: 0.5, formation: { kind: 'column', count: 3, spacing: 120 } },
        { type: 'apple', y: 0.15, delay: 1.5, formation: { kind: 'train', count: 3 } },
      ],
    },
    {
      at: 49,
      spawns: [
        { type: 'blueberry', y: 0.25, formation: { kind: 'train', count: 4 } },
        { type: 'blueberry', y: 0.75, delay: 1, formation: { kind: 'train', count: 4 } },
        { type: 'apple', y: 0.5, delay: 3, drop: 'random' },
      ],
    },
    // Pumpkin Pie: slow and sturdy.
    { at: 57, spawns: [{ type: 'pumpkin', y: 0.5, drop: 'rush' }] },
    {
      at: 64,
      spawns: [
        { type: 'pumpkin', y: 0.3 },
        { type: 'apple', y: 0.8, delay: 1, formation: { kind: 'train', count: 3 } },
      ],
    },
    {
      at: 72,
      spawns: [
        { type: 'pumpkin', y: 0.7 },
        { type: 'blueberry', y: 0.3, delay: 1, formation: { kind: 'train', count: 3 } },
      ],
    },
    // Cream Pie: stops and throws telegraphed splats.
    { at: 80, spawns: [{ type: 'cream', y: 0.3, drop: 'shield' }] },
    {
      at: 88,
      spawns: [
        { type: 'cream', y: 0.7, path: { kind: 'stop', stopX: 900, hold: 4.5 } },
        { type: 'apple', y: 0.3, delay: 2, formation: { kind: 'column', count: 3 } },
      ],
    },
    {
      at: 97,
      spawns: [
        { type: 'cream', y: 0.2 },
        { type: 'cream', y: 0.8, delay: 0.8, path: { kind: 'stop', stopX: 880, hold: 4.5 } },
        { type: 'blueberry', y: 0.5, delay: 2, formation: { kind: 'train', count: 3 } },
      ],
    },
    // Mini Tarts: swarms.
    { at: 106, spawns: [{ type: 'tart', y: 0.5 }] },
    {
      at: 112,
      spawns: [
        { type: 'tart', y: 0.25 },
        { type: 'tart', y: 0.75, delay: 2 },
        { type: 'apple', y: 0.5, delay: 3, drop: 'heart' },
      ],
    },
    {
      at: 120,
      spawns: [
        { type: 'tart', y: 0.5, formation: { kind: 'v', count: 7, spacing: 50 } },
        { type: 'apple', y: 0.1, delay: 1.5, path: { kind: 'swoop', rise: 250 } },
        { type: 'apple', y: 0.9, delay: 1.5, path: { kind: 'swoop', rise: -250 } },
      ],
    },
    // Everything mixed, slightly denser.
    {
      at: 128,
      spawns: [
        { type: 'pumpkin', y: 0.5 },
        { type: 'blueberry', y: 0.2, delay: 1, formation: { kind: 'train', count: 4 } },
        { type: 'apple', y: 0.8, delay: 2, formation: { kind: 'train', count: 4 } },
      ],
    },
    {
      at: 137,
      spawns: [
        { type: 'cream', y: 0.25 },
        { type: 'tart', y: 0.7, delay: 1 },
        { type: 'apple', y: 0.5, delay: 3, formation: { kind: 'column', count: 3 }, drop: 'bomb' },
      ],
    },
    {
      at: 146,
      spawns: [
        { type: 'blueberry', y: 0.4, formation: { kind: 'v', count: 5 } },
        { type: 'pumpkin', y: 0.8, delay: 1.5 },
      ],
    },
    {
      at: 154,
      spawns: [
        { type: 'tart', y: 0.3 },
        { type: 'tart', y: 0.7, delay: 1.5 },
        { type: 'cream', y: 0.5, delay: 3 },
      ],
    },
    {
      at: 163,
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
    {
      at: 172,
      spawns: [
        { type: 'pumpkin', y: 0.3 },
        { type: 'pumpkin', y: 0.7, delay: 0.5 },
        { type: 'cream', y: 0.5, delay: 2 },
        { type: 'tart', y: 0.5, delay: 5 },
      ],
    },
  ],
};
