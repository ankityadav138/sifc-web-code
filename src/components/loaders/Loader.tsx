import { Loader2 } from 'lucide-react';

const Loader = () => (
  <div className="flex h-full min-h-[200px] flex-1 items-center justify-center">
    <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
  </div>
);

export default Loader;
