import { createFileRoute } from '@tanstack/react-router';
import { AuthScreen } from '@/components/auth-screen';
export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [{ title: 'Sign in — My-Day2Day' }, { name: 'description', content: 'Sign in or create a private My-Day2Day account.' }, { property: 'og:title', content: 'Sign in — My-Day2Day' }, { property: 'og:description', content: 'Your private space for everyday plans.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AuthScreen,
});