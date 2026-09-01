import { Link } from "react-router-dom";
import {
  DropletIcon,
  NoChemicalIcon,
  SparkleIcon,
  MoonIcon,
  BoxIcon,
  PouchIcon,
} from "../components/Icons.jsx";

const TIPS = [
  {
    icon: DropletIcon,
    title: "Keep It Dry",
    body: "Moisture speeds up tarnishing. Remove jewellery before showering, swimming, or washing dishes, and dry it fully before putting it away.",
  },
  {
    icon: NoChemicalIcon,
    title: "Avoid Chemicals",
    body: "Perfume, hairspray, and lotion can dull the finish over time. Apply these first, then put your jewellery on last as a finishing touch.",
  },
  {
    icon: SparkleIcon,
    title: "Clean Gently",
    body: "Wipe pieces with a soft, dry microfiber cloth after each wear. For a deeper clean, use lukewarm water with a drop of mild soap — never abrasive cleaners.",
  },
  {
    icon: MoonIcon,
    title: "Remove Before Sleeping",
    body: "Friction against pillows and sheets can bend delicate settings or loosen stones. Take everything off before bed for pieces that last.",
  },
  {
    icon: BoxIcon,
    title: "Store Properly",
    body: "Keep each piece separate to avoid tangling and scratching. A lined jewellery box with individual compartments works best.",
  },
  {
    icon: PouchIcon,
    title: "Carry in a Pouch",
    body: "Travelling? Wrap pieces individually in a soft pouch or cloth rather than tossing them loose into a bag.",
  },
];

export default function CareGuidePage() {
  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Jewellery Care Guide</span>
        </nav>
      </div>

      <section className="section">
        <div className="container">
          <div className="cgp-hero">
            <h1 className="section-heading">Jewellery Care Guide</h1>
            <p>
              A little care goes a long way. Follow these six habits to keep
              your Veeha pieces looking as beautiful as the day you unboxed
              them.
            </p>
          </div>

          <div className="cgp-list">
            {TIPS.map(({ icon: Icon, title, body }) => (
              <div className="cgp-item" key={title}>
                <span className="cgp-item__icon">
                  <Icon width={30} height={30} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  );
}
