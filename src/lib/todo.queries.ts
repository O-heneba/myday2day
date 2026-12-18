import { queryOptions } from '@tanstack/react-query';
import { getLists, getItems } from './todo.functions';
export const listsQuery = () => queryOptions({ queryKey: ['lists'], queryFn: () => getLists(), staleTime: 15000 });
export const itemsQuery = (listId: string, page: number, filter: string) => queryOptions({ queryKey: ['items', listId, page, filter], queryFn: () => getItems({ data: { listId, page, filter } }), staleTime: 15000 });