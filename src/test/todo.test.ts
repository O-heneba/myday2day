import { describe, it, expect } from 'vitest';
import { listName, itemText, visibleTasks, changeSchema, type Task } from '@/lib/todo';
const tasks: Task[] = [{ id:'a', list_id:'l', text:'Done task', done:true, created_at:'2026-01-01' },{ id:'b', list_id:'l', text:'Open task', done:false, created_at:'2026-01-02' }];
describe('To-do rules', () => {
  it('rejects an empty list name', () => { expect(listName.safeParse('   ').success).toBe(false); });
  it('rejects an empty task', () => { expect(itemText.safeParse('   ').success).toBe(false); });
  it('shows open tasks before completed tasks', () => { expect(visibleTasks(tasks,'all').map(t=>t.id)).toEqual(['b','a']); });
  it('filters open tasks', () => { expect(visibleTasks(tasks,'open').map(t=>t.id)).toEqual(['b']); });
  it('filters done tasks', () => { expect(visibleTasks(tasks,'done').map(t=>t.id)).toEqual(['a']); });
  it('allows completing and reopening a task', () => { for (const done of [true,false]) expect(changeSchema.parse({ action:'toggleItem',id:'00000000-0000-4000-8000-000000000001',done }).action).toBe('toggleItem'); });
});