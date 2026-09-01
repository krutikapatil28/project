import { DiamondIcon, ShieldIcon, LockIcon, TruckIcon } from "./Icons.jsx";

const FEATURES = [
  {
    icon: DiamondIcon,
    title: "Premium Quality",
    subtitle: "Finest Material",
  },
  {
    icon: ShieldIcon,
    title: "Anti-Tarnish Collection",
    subtitle: "Longlasting Shine",
  },
  {
    icon: LockIcon,
    title: "Secure Payments",
    subtitle: "100% Safe & Secure",
  },
  {
    icon: TruckIcon,
    title: "Fast Shipping",
    subtitle: "Across India",
  },
];

function FeatureItem({ icon: Icon, title, subtitle }) {
  return (
    <div className="feature">
      <span className="feature__icon">
        <Icon width={24} height={24} />
      </span>
      <div>
        <p className="feature__title">{title}</p>
        <p className="feature__subtitle">{subtitle}</p>
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <div className="container" style={{ marginTop: "-8px" }}>
      {/* Desktop / tablet grid */}
      <div className="features">
        {FEATURES.map((f) => (
          <FeatureItem key={f.title} {...f} />
        ))}
      </div>

      {/* Mobile auto-scrolling marquee */}
      <div className="features-marquee">
        <div className="features-marquee__track">
          <div className="features-marquee__group">
            {FEATURES.map((f) => (
              <FeatureItem key={`a-${f.title}`} {...f} />
            ))}
          </div>
          <div className="features-marquee__group" aria-hidden="true">
            {FEATURES.map((f) => (
              <FeatureItem key={`b-${f.title}`} {...f} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
