import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="font-serif text-6xl">404</p>
      <p className="text-ink/50">This page doesn't exist.</p>
      <Link to="/">
        <Button>Back home</Button>
      </Link>
    </div>
  );
}
