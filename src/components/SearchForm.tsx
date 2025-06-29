import React, { useState, useEffect } from 'react';

interface SearchFormProps {
  onSearch: (place: string) => void;
  onError?: (message: string) => void;
}

interface AutocompletePrediction {
  description: string;
  place_id: string;
}

/**
 * SearchForm component: renders an input for place and handles autocomplete suggestions.
 */
/**
 * SearchForm コンポーネント
 * - 入力フォームとオートコンプリート候補の表示
 * - onSearch / onError ハンドラを呼び出し
 */
export default function SearchForm({ onSearch, onError }: SearchFormProps) {
  const [place, setPlace] = useState('');
  const [suggestions, setSuggestions] = useState<AutocompletePrediction[]>([]);

  /**
   * フォーム送信ハンドラ
   * サジェストをクリアして onSearch を実行
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuggestions([]);
    onSearch(place);
  };

  /* eslint-disable react-hooks/exhaustive-deps */
  /**
   * 入力変更時のオートコンプリート処理
   * place 変更から一定時間後に API 呼び出し
   */
  useEffect(() => {
    if (!place) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
        if (!apiKey) {
          console.error('API key is not set.');
          onError?.('API key is not set. Please check your .env file.');
          return;
        }
        const url =
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?` +
          `input=${encodeURIComponent(place)}&key=${apiKey}&language=ja`;
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Autocomplete API request failed: ${res.status}`);
        }
        const data = await res.json();
        setSuggestions(data.predictions || []);
      } catch (error) {
        console.error(error);
        const msg = error instanceof Error ? error.message : String(error);
        onError?.(`Error fetching autocomplete data: ${msg}`);
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [place]);
  /* eslint-enable react-hooks/exhaustive-deps */

  /**
   * 候補クリック時ハンドラ
   * place を候補で置換し onSearch を実行
   */
  const handleSuggestionClick = (description: string) => {
    setPlace(description);
    setSuggestions([]);
    onSearch(description);
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center">
      <div className="flex items-center w-full gap-2">
        <label htmlFor="place-input" className="text-sm text-gray-700 whitespace-nowrap mr-2">
          地名
        </label>
        <div className="relative flex-grow">
          <input
            id="place-input"
            type="text"
            value={place}
            onChange={e => setPlace(e.target.value)}
            placeholder="地名を入力"
            autoComplete="off"
            className="w-full h-8 px-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800"
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto divide-y divide-gray-200 p-0 list-none">
              {suggestions.map(item => (
                <li
                  key={item.place_id}
                  className="bg-white px-4 py-2 hover:bg-gray-100 cursor-pointer text-gray-700 text-sm"
                  onMouseDown={() => handleSuggestionClick(item.description)}
                >
                  {item.description}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow whitespace-nowrap">
          検索
        </button>
      </div>
    </form>
  );
}
