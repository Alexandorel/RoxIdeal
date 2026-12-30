import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import { ShopProvider } from './ShopContext';
import Header from './components/Header';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Account from './pages/Account';
import Security from './pages/Security';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminProductForm from './pages/AdminProductForm';
import AdminCategories from './pages/AdminCategories';
import AdminBrands from './pages/AdminBrands';
import Login from './pages/Login';
import Register from './pages/Register';

function ShopLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ShopProvider>
            <Routes>
              <Route element={<ShopLayout />}>
                <Route path="/" element={<Shop />} />
                <Route path="/produs/:id" element={<ProductDetail />} />
                <Route path="/cos" element={<Cart />} />
                <Route path="/finalizare" element={<Checkout />} />
                <Route path="/comenzi" element={<Orders />} />
                <Route path="/cont" element={<Account />} />
                <Route path="/cont/siguranta" element={<Security />} />
              </Route>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="produse" element={<AdminProducts />} />
                <Route path="produse/nou" element={<AdminProductForm />} />
                <Route path="produse/:id" element={<AdminProductForm />} />
                <Route path="categorii" element={<AdminCategories />} />
                <Route path="branduri" element={<AdminBrands />} />
              </Route>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </ShopProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
