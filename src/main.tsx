import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('root');
if (!root) throw new Error('Контейнер приложения не найден');

createRoot(root).render(
  <StrictMode><main><h1>Полка</h1></main></StrictMode>,
);
