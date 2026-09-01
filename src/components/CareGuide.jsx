import { Link } from "react-router-dom";
import {
  DropletIcon,
  NoChemicalIcon,
  SparkleIcon,
  MoonIcon,
  BoxIcon,
  PouchIcon,
} from "./Icons.jsx";

const TIPS = [
  { icon: DropletIcon, label: "Keep It Dry" },
  { icon: NoChemicalIcon, label: "Avoid Chemicals" },
  { icon: SparkleIcon, label: "Clean Gently" },
  { icon: MoonIcon, label: "Remove Before Sleeping" },
  { icon: BoxIcon, label: "Store Properly" },
  { icon: PouchIcon, label: "Carry in a Pouch" },
];

export default function CareGuide() {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section-heading">Jewellery Care Guide</h2>

        <Link to="/care-guide" className="care-grid" style={{ display: "grid" }}>
          {TIPS.map(({ icon: Icon, label }) => (
            <div className="care-card" key={label}>
              <span className="care-card__icon">
                <Icon width={30} height={30} />
              </span>
              <span className="care-card__label">{label}</span>
            </div>
          ))}
        </Link>
      </div>
    </section>
  );
}
