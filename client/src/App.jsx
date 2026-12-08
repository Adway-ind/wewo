import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import { RequireStaff } from './components/Guards';
import { Loading } from './components/ui';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Wholesale from './pages/Wholesale';
import { Login } from './pages/Auth';
import { About, Quality, Contact, Distributor, Policy, NotFound } from './pages/InfoPages';

// The admin panel is loaded only when staff open it (code splitting).
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const adminPages = () => import('./pages/admin/AdminPages');
const Dashboard = lazy(() => adminPages().then((m) => ({ default: m.Dashboard })));
const Enquiries = lazy(() => adminPages().then((m) => ({ default: m.Enquiries })));
const Password = lazy(() => adminPages().then((m) => ({ default: m.Password })));
const Staff = lazy(() => adminPages().then((m) => ({ default: m.Staff })));
const Audit = lazy(() => adminPages().then((m) => ({ default: m.Audit })));
const adminBanners = () => import('./pages/admin/AdminBanners');
const BannersAdmin = lazy(() => adminBanners().then((m) => ({ default: m.BannersAdmin })));
const BannerEdit = lazy(() => adminBanners().then((m) => ({ default: m.BannerEdit })));
const adminProducts = () => import('./pages/admin/AdminProducts');
const ProductsAdmin = lazy(() => adminProducts().then((m) => ({ default: m.ProductsAdmin })));
const ProductEdit = lazy(() => adminProducts().then((m) => ({ default: m.ProductEdit })));

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:slug" element={<ProductDetail />} />
          <Route path="wholesale" element={<Wholesale />} />
          <Route path="become-a-distributor" element={<Distributor />} />
          <Route path="quality" element={<Quality />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies/:key" element={<Policy />} />
          <Route path="login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="products/:id" element={<ProductEdit />} />
          <Route path="banners" element={<BannersAdmin />} />
          <Route path="banners/:id" element={<BannerEdit />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="password" element={<Password />} />
          <Route path="staff" element={<Staff />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="audit" element={<Audit />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
