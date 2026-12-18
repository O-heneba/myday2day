import { z } from 'zod';
export const listName = z.string().trim().min(1, 'Give your list a name.').max(80, 'Use 80 characters or fewer.');
export const itemText = z.string().trim().min(1, 'Write a task first.').max(500, 'Use 500 characters or fewer.');
export const changeSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('createList'), name: listName }),
  z.object({ action: z.literal('renameList'), id: z.string().uuid(), name: listName }),
  z.object({ action: z.literal('deleteList'), id: z.string().uuid() }),
  z.object({ action: z.literal('addItem'), listId: z.string().uuid(), text: itemText }),
  z.object({ action: z.literal('editItem'), id: z.string().uuid(), text: itemText }),
  z.object({ action: z.literal('toggleItem'), id: z.string().uuid(), done: z.boolean() }),
  z.object({ action: z.literal('deleteItem'), id: z.string().uuid() }),
]);
export type Change = z.infer<typeof changeSchema>;
export type Task = { id: string; list_id: string; text: string; done: boolean; created_at: string };
export function visibleTasks(tasks: Task[], filter: string) {
  return tasks.filter(t => filter === 'open' ? !t.done : filter === 'done' ? t.done : true).sort((a,b) => Number(a.done)-Number(b.done) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}