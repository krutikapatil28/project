import Hero from "../components/Hero.jsx";
import Features from "../components/Features.jsx";
import Categories from "../components/Categories.jsx";
import BestSellers from "../components/BestSellers.jsx";
import NewArrivals from "../components/NewArrivals.jsx";
import About from "../components/About.jsx";
import CareGuide from "../components/CareGuide.jsx";
import CraftedToShine from "../components/CraftedToShine.jsx";
import Testimonials from "../components/Testimonials.jsx";
import JoinCustomers from "../components/JoinCustomers.jsx";
import InstagramSection from "../components/InstagramSection.jsx";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Categories />
      <BestSellers />
      <NewArrivals />
      <About />
      <CareGuide />
      <CraftedToShine />
      <Testimonials />
      <JoinCustomers />
      <InstagramSection />
    </>
  );
}
