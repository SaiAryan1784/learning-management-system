import RichText from "../../RichText.jsx";

export default function FeatureCards({ heading, intro, items = [] }) {
  return (
    <section className="section bg-light-gray">
      <div className="container section-title text-center" data-aos="fade-up">
        <h2>{heading}</h2>
        <p><RichText value={intro} /></p>
      </div>

      <div className="container">
        <div className="row g-4">
          {items.map((item, i) => (
            <div className="col-md-4" data-aos="fade-up" data-aos-delay={(i + 1) * 100} key={i}>
              <div className="feature-card">
                <div className="icon-box"><i className={item.icon}></i></div>
                <h3>{item.title}</h3>
                <p><RichText value={item.text} /></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
