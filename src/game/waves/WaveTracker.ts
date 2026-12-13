/**
 * Tracks groups of enemies (a whole wave, or a swarm) and pays a bonus when every member of
 * a group is destroyed. A member that leaves the screen breaks the group's bonus.
 */
export interface GroupResult {
  id: string;
  kind: 'wave' | 'swarm';
  bonus: number;
  /** True when every member was destroyed. */
  cleared: boolean;
}

interface Group {
  kind: 'wave' | 'swarm';
  total: number;
  killed: number;
  resolved: number;
  bonus: number;
}

export class WaveTracker {
  private groups = new Map<string, Group>();

  reset(): void {
    this.groups.clear();
  }

  add(id: string, kind: 'wave' | 'swarm', total: number, bonus: number): void {
    this.groups.set(id, { kind, total, killed: 0, resolved: 0, bonus });
  }

  /** For enemies that split into more members (e.g. Meringue Pie). */
  addMembers(id: string, n: number): void {
    const g = this.groups.get(id);
    if (g) g.total += n;
  }

  /** Records a kill; returns groups that just finished. */
  kill(ids: readonly string[]): GroupResult[] {
    return this.resolve(ids, true);
  }

  /** Records an enemy that escaped; returns groups that just finished. */
  escape(ids: readonly string[]): GroupResult[] {
    return this.resolve(ids, false);
  }

  get pending(): number {
    let n = 0;
    for (const g of this.groups.values()) if (g.resolved < g.total) n++;
    return n;
  }

  private resolve(ids: readonly string[], killed: boolean): GroupResult[] {
    const done: GroupResult[] = [];
    for (const id of ids) {
      const g = this.groups.get(id);
      if (!g || g.resolved >= g.total) continue;
      g.resolved += 1;
      if (killed) g.killed += 1;
      if (g.resolved === g.total) {
        done.push({ id, kind: g.kind, bonus: g.bonus, cleared: g.killed === g.total });
      }
    }
    return done;
  }
}
