import { Heart } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-pulse mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <div className="space-y-2">
          <div className="h-2 w-24 bg-gray-200 rounded animate-pulse mx-auto"></div>
          <div className="h-2 w-16 bg-gray-200 rounded animate-pulse mx-auto"></div>
        </div>
        <p className="text-gray-600 text-sm mt-4">Loading...</p>
      </div>
    </div>
  );
}
