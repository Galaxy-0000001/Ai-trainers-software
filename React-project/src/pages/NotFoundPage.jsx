import { SearchX } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <EmptyState title="Page not found" icon={SearchX}>
        <Button to="/" className="mt-4">
          Go home
        </Button>
      </EmptyState>
    </div>
  );
}
