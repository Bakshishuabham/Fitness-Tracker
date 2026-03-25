import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'; // 1. Import Provider
import store from './store/index'; // 2. Import your store (adjust path as needed)
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 3. Wrap App in Provider and pass the store prop */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)