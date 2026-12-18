## Application architecture

- Keep private pages under the authenticated layout and validate every private server function with `requireSupabaseAuth`; page guards alone do not protect data.
- Store to-do lists and tasks in Supabase with owner-scoped RLS; derive ownership from authenticated context, never client input.
- Use TanStack Query for server data and mutations and URL search state for list selection, task filters, and pagination.
- Preserve the existing Supabase schema and Row Level Security policies unless a change is explicitly requested.
- Do not edit files marked as automatically generated.
