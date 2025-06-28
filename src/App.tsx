import React, { useState, useCallback, useEffect } from 'react';
import './App.css';
import MapView from './components/MapView';
import ResultList from './components/ResultList';
import SearchForm from './components/SearchForm';
import ToastNotification from './components/ToastNotification';

interface Location {
  lat: number;
  lng: number;
}

interface Result {
  formatted_address: string;
  geometry: {
    location: Location;
  };
  place_id: string;
}

function App() {
  const [results, setResults] = useState<Result[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [popupWidth, setPopupWidth] = useState<number>(400);
  const [popupHeight, setPopupHeight] = useState<number>(600);

  useEffect(() => {
    document.documentElement.style.setProperty('--popup-width', `${popupWidth}px`);
    document.documentElement.style.setProperty('--popup-height', `${popupHeight}px`);
  }, [popupWidth, popupHeight]);

  const handleSearch = useCallback(async (place: string) => {
    try {
      const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error('API key is not set.');
        setToastMessage('API key is not set. Please check your .env file.');
        return;
      }
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(place)}&key=${apiKey}&language=ja`;

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Geocoding API request failed');
      }
      const data = await res.json();
      console.log(data);
      setResults(data.results);
      if (data.results.length > 0) {
        setSelectedLocation(data.results[0].geometry.location);
      } else {
        setToastMessage('No results found for your search.');
      }
    } catch (error) {
      console.error(error);
      setToastMessage('Error fetching geocoding data.');
    }
  }, []);

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setToastMessage('Copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy: ', err);
      setToastMessage('Failed to copy to clipboard.');
    });
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3000); // Hide toast after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  return (
    <div className="App">
      <div style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
        <label>Width: </label>
        <input
          type="number"
          value={popupWidth}
          onChange={(e) => setPopupWidth(Number(e.target.value))}
          style={{ width: '60px', marginRight: '10px' }}
        />
        <label>Height: </label>
        <input
          type="number"
          value={popupHeight}
          onChange={(e) => setPopupHeight(Number(e.target.value))}
          style={{ width: '60px' }}
        />
      </div>
      <SearchForm onSearch={handleSearch} />
      <ResultList results={results} onCopy={handleCopy} />
      {selectedLocation && (
        <MapView lat={selectedLocation.lat} lng={selectedLocation.lng} />
      )}
      {toastMessage && <ToastNotification message={toastMessage} show={!!toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}

export default App;
