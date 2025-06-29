/**
 * Entry point for the Geoclip React application.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Entry point: render App component into root element
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Optional: log performance metrics or send to analytics endpoint
// See https://bit.ly/CRA-vitals for more info
reportWebVitals();
