// @ts-ignore: Missing @types/react-dom package declarations
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
// @ts-ignore: Missing stylesheet module declarations
import './index.css';

createRoot(document.getElementById('root')!).render(
  // @ts-ignore: Missing @types/react declarations for the JSX runtime
  <App />,
);
