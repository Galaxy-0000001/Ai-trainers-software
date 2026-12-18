import { ExternalLink } from 'lucide-react';
import { linkedinUrl } from '../utils/format';

export default function LinkedinLink({ value }) {
  const url = linkedinUrl(value);
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-500"
    >
      {value}
      <ExternalLink className="size-3.5" aria-hidden="true" />
    </a>
  );
}
