import RichText from "../../RichText.jsx";

export default function About({ heading, lead, items = [] }) {
  return (
    <section id="about" className="about section">
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row justify-content-center mb-5">
          <div className="col-lg-8 text-center" data-aos="fade-up" data-aos-delay="200">
            <h2 className="section-heading">{heading}</h2>
            <p className="lead">
              <RichText value={lead} />
            </p>
          </div>
        </div>

        <div className="row g-4">
          {items.map((item, i) => (
            <div className="col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay={(i + 1) * 100} key={i}>
              <div className="feature-box">
                <div className="icon-container">
                  <i className={item.icon}></i>
                </div>
                <h4>{item.title}</h4>
                <p>
                  <RichText value={item.text} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
