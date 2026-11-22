import RichText from "../../RichText.jsx";

export default function Pricing({ heading, intro, plans = [] }) {
  return (
    <section id="pricing" className="services pricin">
      <div className="container section-title" data-aos="fade-up">
        <h2>{heading}</h2>
        <p>
          <RichText value={intro} />
        </p>
      </div>
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row">
          {plans.map((plan, i) => (
            <div className="col-md-3 col-12" key={i}>
              <div className="card-wrap">
                <div className="card-header">
                  <h1>{plan.name}</h1>
                </div>
                <div className="card-content">
                  {(plan.features || []).map((f, j) => (
                    <p className={`card-content-option ${f.included ? "true" : "false"}`} key={j}>{f.text}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
