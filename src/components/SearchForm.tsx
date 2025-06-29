import React, { useState } from 'react';

interface SearchFormProps {
  onSearch: (place: string) => void;
}

/**
 * SearchForm component: renders input for place and handles form submission.
 */
export default function SearchForm({ onSearch }: SearchFormProps) {
  // State for search input value
  const [place, setPlace] = useState('');

  // Handle form submission to trigger search with the entered place
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(place);
  };

  // Render search input and button
  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={place}
        onChange={e => setPlace(e.target.value)}
        placeholder="地名を入力"
        className="flex-grow p-2 border rounded"
      />
      <button type="submit" className="p-2 bg-blue-500 text-white rounded">
        検索
      </button>
    </form>
  );
}
