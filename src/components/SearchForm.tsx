import React, { useState, useEffect, useRef } from 'react';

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
  const skipFetchRef = useRef(false);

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
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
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
        const base =
          process.env.NODE_ENV === 'development'
            ? ''
            : 'https://maps.googleapis.com';
        const url =
          `${base}/maps/api/place/autocomplete/json?input=${encodeURIComponent(
            place,
          )}&key=${apiKey}&language=ja`;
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
    skipFetchRef.current = true;
    setPlace(description);
    setSuggestions([]);
    onSearch(description);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex items-center space-x-2">
        <label htmlFor="place-input" className="text-sm text-gray-700">
          地名
        </label>
        <div className="relative flex-1">
          <div className="flex">
            <input
              id="place-input"
              type="text"
              value={place}
              onChange={e => setPlace(e.target.value)}
              placeholder="地名を入力"
              autoComplete="off"
              className="flex-1 h-8 px-3 border border-gray-300 rounded-l-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="h-8 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-r-md focus:outline-none"
            >
              検索
            </button>
          </div>
          {suggestions.length > 0 && (
            <div className="absolute inset-x-0 mt-1 bg-white">
              <ul className="border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto z-10">
                {suggestions.map(item => (
                  <li
                    key={item.place_id}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-gray-700 text-sm"
                    onMouseDown={() => handleSuggestionClick(item.description)}
                  >
                    {item.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
