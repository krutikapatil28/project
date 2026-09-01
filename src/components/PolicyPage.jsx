import { Link } from "react-router-dom";

export default function PolicyPage({ title, updated, sections }) {
  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">{title}</span>
        </nav>
      </div>

      <section className="section policy-page">
        <div className="container policy-page__inner">
          <h1 className="section-heading" style={{ textAlign: "left" }}>
            {title}
          </h1>
          {updated && <p className="policy-page__updated">Last updated: {updated}</p>}

          {sections.map((s) => (
            <div className="policy-page__block" key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {s.list && (
                <ul>
                  {s.list.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
