import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

function Track({ className, aos, delay, logos }) {
  return (
    <div className="clients-slider">
      <div className={`clients-track ${className}`} data-aos={aos} data-aos-delay={delay}>
        {logos.map((item, i) => (
          <div className="clients-slide" key={i}>
            <img src={imageUrl(item.logo) || undefined} className="img-fluid" alt={item.logo?.alt} {...imageSizeProps(item.logo)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Clients({ heading, intro, logos = [] }) {
  // The first row shows the logos twice in order, the second twice in reverse.
  const forward = [...logos, ...logos];
  const backward = [...logos].reverse().concat([...logos].reverse());
  return (
    <section id="clients" className="clients section">
      <div className="container section-title" data-aos="fade-up" data-aos-delay="100">
        <h2>{heading}</h2>
        <p><RichText value={intro} /></p>
      </div>
      <div className="container-fluid">
        <Track className="track-1" aos="fade-right" delay="200" logos={forward} />
        <Track className="track-2" aos="fade-left" delay="300" logos={backward} />
      </div>
    </section>
  );
}
