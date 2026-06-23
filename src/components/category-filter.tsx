'use client';

import { DEFAULT_CATEGORIES } from '@/lib/types';

interface CategoryFilterProps {
  selected: string;
  onChange: (category: string) => void;
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  const categories = ['全部', ...DEFAULT_CATEGORIES];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            selected === cat
              ? 'bg-zinc-100 text-zinc-900'
              : 'bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
