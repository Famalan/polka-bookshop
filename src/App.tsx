import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ShopProvider } from './app/ShopProvider';
import { ShopLayout } from './components/ShopLayout';
import { MissingPage } from './components/Page';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';

export function App() {
  return <BrowserRouter>
    <ShopProvider>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route index element={<CatalogPage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="*" element={<MissingPage title="404. Страница не найдена" to="/" label="Перейти в каталог" />} />
        </Route>
      </Routes>
    </ShopProvider>
  </BrowserRouter>;
}
