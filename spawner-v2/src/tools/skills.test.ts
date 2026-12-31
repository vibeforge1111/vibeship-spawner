import { describe, expect, it } from 'vitest';
import type { Env } from '../types';
import { executeSkills } from './skills';

function withIndex(category?: string, id = 'pricing-strategy'): Env {
  const skills = [{ id, name: id, category, layer: 3 }];
  return { SKILLS: { get: async (key: string) => key === 'skill_index' ? { skills } : null } } as unknown as Env;
}

describe('indexed skill paths', () => {
  it('uses the directory recorded by the uploader for named skills and group headings', async () => {
    const env = withIndex('strategy');
    const path = '~/.spawner/skills/strategy/pricing-strategy';
    const named = await executeSkills(env, { action: 'local', name: 'pricing-strategy' });
    expect(named.local_path).toBe(path);
    expect(named.local?.files.skill).toBe(path + '/skill.yaml');
    const list = await executeSkills(env, { action: 'local' });
    expect(list._instruction).toContain('### strategy (1)');
    expect(list._instruction).toContain(path);
  });

  it('still resolves skills from an older index without categories', async () => {
    const named = await executeSkills(withIndex(undefined, 'react-patterns'), { action: 'local', name: 'react-patterns' });
    expect(named.local_path).toBe('~/.spawner/skills/frameworks/react-patterns');
  });
});
