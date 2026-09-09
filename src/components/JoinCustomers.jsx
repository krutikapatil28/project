import { Link } from "react-router-dom";

const STATS = [
  { value: "10,000+", label: "Happy Customers" },
  { value: "4.9/5", label: "Average Ratings" },
  { value: "5,000+", label: "Orders Delivered" },
  { value: "98%", label: "Customer Satisfaction" },
];

export default function JoinCustomers() {
  return (
    <section className="section section--tight-top">
      <div className="container">
        <div className="join-panel">
          <div className="join-stats reveal reveal--left">
            {STATS.map((stat) => (
              <div className="join-stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className="join-content reveal reveal--right">
            <h3>Join Thousands of Happy Customers</h3>
            <p>Discover jewellery that combines timeless elegance with everyday comfort.</p>
            <Link to="/categories" className="btn btn-solid">
              Shop by Category
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
