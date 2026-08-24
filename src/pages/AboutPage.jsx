import { Link } from "react-router-dom";
import About from "../components/About.jsx";
import CraftedToShine from "../components/CraftedToShine.jsx";
import JoinCustomers from "../components/JoinCustomers.jsx";
import Testimonials from "../components/Testimonials.jsx";

export default function AboutPage() {
  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">About Us</span>
        </nav>
      </div>

      <section className="section about-hero">
        <div className="container about-hero__inner">
          <h1 className="reveal">Our Story, Woven Into Every Piece</h1>
          <p className="reveal">
            Veeha Collections started with a love for jewellery that feels as
            good as it looks — pieces that are lightweight, long-lasting, and
            made for real, everyday life.
          </p>
        </div>
      </section>

      <About />
      <CraftedToShine />
      <JoinCustomers />
      <Testimonials />
    </>
  );
}
