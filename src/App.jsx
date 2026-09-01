import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import Layout from "./components/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { CouponsProvider } from "./context/CouponsContext.jsx";
import { CheckoutProvider } from "./context/CheckoutContext.jsx";
import { OrdersProvider } from "./context/OrdersContext.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";
import { ProductsProvider } from "./context/ProductsContext.jsx";
import { SiteContentProvider } from "./context/SiteContentContext.jsx";
import Home from "./pages/Home.jsx";
import ProductListing from "./pages/ProductListing.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import OrderSuccessPage from "./pages/OrderSuccessPage.jsx";
import BestSellersPage from "./pages/BestSellersPage.jsx";
import CareGuidePage from "./pages/CareGuidePage.jsx";
import ShopByCategoryPage from "./pages/ShopByCategoryPage.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ShippingPolicyPage from "./pages/ShippingPolicyPage.jsx";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage.jsx";
import TermsPage from "./pages/TermsPage.jsx";
import ReturnsRefundPage from "./pages/ReturnsRefundPage.jsx";
import Account from "./pages/Account.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";

// The admin dashboard (~everything under /admin) is only ever needed by
// staff, never by storefront customers — code-splitting it into its own
// lazily-loaded chunk keeps it out of the JS bundle every shopper has to
// download, so the storefront stays fast even as the dashboard grows.
const AdminLayout = lazy(() => import("./admin/AdminLayout.jsx"));
const AdminLogin = lazy(() => import("./admin/AdminLogin.jsx"));
const AdminDashboard = lazy(() => import("./admin/Dashboard.jsx"));
const AdminProducts = lazy(() => import("./admin/Products.jsx"));
const AdminOrders = lazy(() => import("./admin/Orders.jsx"));
const AdminCustomers = lazy(() => import("./admin/Customers.jsx"));
const AdminContent = lazy(() => import("./admin/Content.jsx"));
const AdminCoupons = lazy(() => import("./admin/Coupons.jsx"));
const AdminSettings = lazy(() => import("./admin/Settings.jsx"));
const AdminOrderDetail = lazy(() => import("./admin/OrderDetail.jsx"));
const AdminCustomerDetail = lazy(() => import("./admin/CustomerDetail.jsx"));

function AdminFallback() {
  return <div className="admin-shell admin-shell--loading">Loading dashboard…</div>;
}

export default function App() {
  return (
    <ToastProvider>
    <AuthProvider>
      <ProductsProvider>
      <WishlistProvider>
        <CartProvider>
        <CouponsProvider>
          <CheckoutProvider>
            <OrdersProvider>
              <AdminAuthProvider>
                  <SiteContentProvider>
                    <BrowserRouter>
                    <ScrollToTop />
                    <Routes>
                      <Route element={<Layout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/collection" element={<ProductListing />} />
                        <Route path="/product/:slug" element={<ProductDetail />} />
                        <Route path="/wishlist" element={<Wishlist />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/order-success" element={<OrderSuccessPage />} />
                        <Route path="/best-sellers" element={<BestSellersPage />} />
                        <Route path="/care-guide" element={<CareGuidePage />} />
                        <Route path="/categories" element={<ShopByCategoryPage />} />
                        <Route path="/category/:slug" element={<CategoryPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                        <Route path="/terms-conditions" element={<TermsPage />} />
                        <Route path="/returns-refund" element={<ReturnsRefundPage />} />
                        <Route path="/account" element={<Account />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                      </Route>

                      <Route
                        path="/admin/login"
                        element={
                          <Suspense fallback={<AdminFallback />}>
                            <AdminLogin />
                          </Suspense>
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <Suspense fallback={<AdminFallback />}>
                            <AdminLayout />
                          </Suspense>
                        }
                      >
                        <Route
                          index
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminDashboard />
                            </Suspense>
                          }
                        />
                        <Route
                          path="products"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminProducts />
                            </Suspense>
                          }
                        />
                        <Route
                          path="orders"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminOrders />
                            </Suspense>
                          }
                        />
                        <Route
                          path="orders/:orderId"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminOrderDetail />
                            </Suspense>
                          }
                        />
                        <Route
                          path="customers"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminCustomers />
                            </Suspense>
                          }
                        />
                        <Route
                          path="customers/:phone"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminCustomerDetail />
                            </Suspense>
                          }
                        />
                        <Route
                          path="content"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminContent />
                            </Suspense>
                          }
                        />
                        <Route
                          path="coupons"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminCoupons />
                            </Suspense>
                          }
                        />
                        <Route
                          path="settings"
                          element={
                            <Suspense fallback={<AdminFallback />}>
                              <AdminSettings />
                            </Suspense>
                          }
                        />
                      </Route>
                    </Routes>
                  </BrowserRouter>
                  </SiteContentProvider>
              </AdminAuthProvider>
            </OrdersProvider>
          </CheckoutProvider>
        </CouponsProvider>
        </CartProvider>
      </WishlistProvider>
      </ProductsProvider>
    </AuthProvider>
    </ToastProvider>
  );
}
