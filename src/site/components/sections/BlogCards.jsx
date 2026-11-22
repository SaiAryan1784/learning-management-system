import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function BlogCards({ readMoreLabel, posts = [] }) {
  return (
    <section className="section blog-section">
      <div className="container">
        <div className="row g-4">
          {posts.map((post, i) => (
            <div className="col-lg-4 col-md-6" key={i} data-aos="fade-up">
              <div className="blog-card h-100 shadow-sm border-0">
                <div className="blog-img-box">
                  <img src={imageUrl(post.image) || undefined} alt={post.image?.alt} className="card-img-top" {...imageSizeProps(post.image)} />
                  <span className="blog-date">{post.date}</span>
                </div>
                <div className="card-body p-4">
                  <h3 className="card-title h5 fw-bold">{post.title}</h3>
                  <p className="card-text text-muted"><RichText value={post.text} /></p>
                  <SiteLink href={post.href} className="read-more-btn">
                    {readMoreLabel} <i className="bi bi-arrow-right"></i>
                  </SiteLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
