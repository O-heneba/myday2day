import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from '@/components/auth-screen';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: 'My-Day2Day — A little clarity, every day' }, { name: 'description', content: 'A private, simple home for your lists. Take your to-dos one small step at a time.' }, { property: 'og:title', content: 'My-Day2Day — A little clarity, every day' }, { property: 'og:description', content: 'Your private space for everyday plans.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AuthScreen,
});
