import RichText from "../../RichText.jsx";

export default function CenteredHero({ tag = {}, titleBefore, highlight, titleMiddle, titleAfter, lead, buttonLabel }) {
  return (
    <section className="hero-section text-center py-5">
      <div className="container" data-aos="fade-up">
        <div className="hero-tag">
          <i className={tag.icon}></i>
          <span>{tag.text}</span>
        </div>
        <h1 className="display-3 fw-bold mb-2">{titleBefore}<span>{highlight}</span>{titleMiddle}<br/>{titleAfter}</h1>
        <p className="lead text-muted mx-auto mb-2" style={{ maxWidth: '750px' }}>
          <RichText value={lead} />
        </p>
        <div className="d-flex justify-content-center gap-3">
          <button className="snd-btn">{buttonLabel}</button>
        </div>
      </div>
    </section>
  );
}
