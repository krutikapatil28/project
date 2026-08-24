import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import AuthModal from "./AuthModal.jsx";
import ScrollReveal from "./ScrollReveal.jsx";

export default function Layout() {
  return (
    <>
      <ScrollReveal />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
    </>
  );
}
