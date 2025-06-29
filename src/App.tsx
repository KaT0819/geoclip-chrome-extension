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

/**
 * App component: main UI and state management for Geoclip extension popup.
 */
function App() {
  // State to hold array of geocoding results
  const [results, setResults] = useState<Result[]>([]);
  // State for currently selected map location
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  // State for toast notification message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // State for popup window width and height, loaded/saved from chrome.storage
  const [popupWidth, setPopupWidth] = useState<number>(400);
  const [popupHeight, setPopupHeight] = useState<number>(600);

  // Load popup dimensions from chrome.storage on mount
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['popupWidth', 'popupHeight'], (result) => {
        if (result.popupWidth) setPopupWidth(result.popupWidth);
        if (result.popupHeight) setPopupHeight(result.popupHeight);
      });
    }
  }, []);

  // Save popup dimensions to chrome.storage whenever they change
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ popupWidth, popupHeight });
    }
  }, [popupWidth, popupHeight]);

  // Function to perform geocoding search via Google Maps API
  const handleSearch = useCallback(async (place: string) => {
    try {
      const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error('API key is not set.');
        setToastMessage('API key is not set. Please check your .env file.');
        return;
      }
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        place,
      )}&key=${apiKey}&language=ja`;

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Geocoding API request failed');
      }
      const data = await res.json();
      console.log(data);
      // Update results and selected location based on API response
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

  // Copy text to clipboard and show a toast message on success or failure
  const handleCopy = useCallback((text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setToastMessage('Copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
        setToastMessage('Failed to copy to clipboard.');
      });
  }, []);

  // Auto-hide toast notification after 3 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Render search form, result list, map view, and toast notification
  return (
    <div className="App">
      <div style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
        <label>Width: </label>
        <input
          type="number"
          value={popupWidth}
          onChange={e => setPopupWidth(Number(e.target.value))}
          style={{ width: '60px', marginRight: '10px' }}
        />
        <label>Height: </label>
        <input
          type="number"
          value={popupHeight}
          onChange={e => setPopupHeight(Number(e.target.value))}
          style={{ width: '60px' }}
        />
      </div>
      <SearchForm onSearch={handleSearch} />
      <ResultList results={results} onCopy={handleCopy} />
      {selectedLocation && <MapView lat={selectedLocation.lat} lng={selectedLocation.lng} />}
      {toastMessage && (
        <ToastNotification
          message={toastMessage}
          show={!!toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}

export default App;
