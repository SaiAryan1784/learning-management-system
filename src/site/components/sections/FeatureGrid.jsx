import RichText from "../../RichText.jsx";

export default function FeatureGrid({ heading, intro, items = [] }) {
  return (
    <section className=" bg-light py-5">
      <div className="container">
        <div className="section-title text-center" data-aos="fade-up">
          <h2>{heading}</h2>
          <p><RichText value={intro} /></p>
        </div>
        <div className="row g-4">
          {items.map((feature, index) => (
            <div className="col-lg-4 col-md-6" key={index} data-aos="fade-up" data-aos-delay={index * 50}>
              <div className="help-card shadow-sm h-100">
                <div className="help-icon">
                  <i className={feature.icon}></i>
                </div>
                <h3>{feature.title}</h3>
                <p><RichText value={feature.text} /></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
