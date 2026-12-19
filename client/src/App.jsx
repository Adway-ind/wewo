import { lazy, Suspense } from 'react';
import { Analytics } from './lib/analytics';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import { RequireStaff } from './components/Guards';
import { Loading } from './components/ui';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Gallery from './pages/Gallery';
import WhereToBuy from './pages/WhereToBuy';
import Careers from './pages/Careers';
import { StaffLogin } from './pages/Auth';
import { About, Quality, Contact, Policy, NotFound } from './pages/InfoPages';

// The admin panel is loaded only when staff open it (code splitting).
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery'));
const AdminShops = lazy(() => import('./pages/admin/AdminShops'));
const AdminCareers = lazy(() => import('./pages/admin/AdminCareers'));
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
      <Analytics />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:slug" element={<ProductDetail />} />
          {/* These pages are now forms on the contact page; old links still work. */}
          <Route path="wholesale" element={<Navigate to="/contact?topic=wholesale" replace />} />
          <Route path="become-a-distributor" element={<Navigate to="/contact?topic=distributor" replace />} />
          <Route path="quality" element={<Quality />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="where-to-buy" element={<WhereToBuy />} />
          <Route path="contact" element={<Contact />} />
          <Route path="careers" element={<Careers />} />
          <Route path="policies/:key" element={<Policy />} />
          {/* Online ordering and customer accounts were removed on 9 Dec 2026: old links go somewhere useful */}
          {['cart', 'checkout', 'track', 'track/:number', 'account', 'register'].map((p) => <Route key={p} path={p} element={<Navigate to="/products" replace />} />)}
          <Route path="login" element={<Navigate to="/admin/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<StaffLogin />} />
        <Route path="admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="products/:id" element={<ProductEdit />} />
          <Route path="gallery" element={<AdminGallery />} />
          <Route path="shops" element={<AdminShops />} />
          <Route path="banners" element={<BannersAdmin />} />
          <Route path="banners/:id" element={<BannerEdit />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="careers" element={<AdminCareers />} />
          <Route path="password" element={<Password />} />
          <Route path="staff" element={<Staff />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="audit" element={<Audit />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
