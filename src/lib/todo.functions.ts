import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { changeSchema } from './todo';

export const getLists = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const { data, error } = await context.supabase.rpc('list_summary');
  if (error) throw new Error('Your lists could not be loaded. Please try again.');
  return data;
});
export const getItems = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ listId: z.string().uuid(), page: z.number().int().min(0), filter: z.string() })).handler(async ({ context, data }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  let query = context.supabase.from('items').select('*', { count: 'exact' }).eq('list_id', data.listId);
  if (data.filter === 'open' || data.filter === 'done') query = query.eq('done', data.filter === 'done');
  const result = await query.order('done').order('created_at').order('id').range(data.page * 50, data.page * 50 + 49);
  if (result.error) throw new Error('Your tasks could not be loaded. Please try again.');
  return { tasks: result.data, count: result.count ?? 0 };
});
export const changeTodo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(changeSchema).handler(async ({ context, data }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const db = context.supabase;
  if (data.action === 'createList') {
    const { data: list, error } = await db.from('lists').insert({ name: data.name, user_id: context.userId }).select('id').single();
    if (error) throw new Error('Your list could not be created. Please try again.');
    return { id: list.id };
  }
  if (data.action === 'addItem') {
    const { error } = await db.from('items').insert({ list_id: data.listId, text: data.text });
    if (error) throw new Error('Your task could not be added. Please try again.');
    return { id: data.listId };
  }
  const result = data.action === 'renameList' ? await db.from('lists').update({ name: data.name }).eq('id', data.id).select('id').single()
    : data.action === 'deleteList' ? await db.from('lists').delete().eq('id', data.id).select('id').single()
    : data.action === 'editItem' ? await db.from('items').update({ text: data.text }).eq('id', data.id).select('id').single()
    : data.action === 'toggleItem' ? await db.from('items').update({ done: data.done }).eq('id', data.id).select('id').single()
    : await db.from('items').delete().eq('id', data.id).select('id').single();
  if (result.error) throw new Error('That change could not be saved. Please try again.');
  return { id: data.id };
});