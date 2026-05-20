import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import "@fontsource/poppins/900.css";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@700;900&display=swap" rel="stylesheet"/>
    <App />
  </React.StrictMode>
);
