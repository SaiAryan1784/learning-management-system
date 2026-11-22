import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { AuthProvider } from "../../auth/AuthContext";
import Landing from "../../pages/Landing";
import AboutUs from "../../pages/AboutUs";
import Blogs from "../../pages/Blogs";
import HelpCenter from "../../pages/HelpCenter";
import Resources from "../../pages/Resources";
import ContactUs from "../../pages/ContactUs";
import EmployeeLearningCloud from "../../pages/EmployeeLearningCloud";

const PAGES = [
  ["home", "/", Landing],
  ["about-us", "/about-us", AboutUs],
  ["blogs", "/blogs", Blogs],
  ["help-center", "/help-center", HelpCenter],
  ["resources", "/resources", Resources],
  ["contact-us", "/contact-us", ContactUs],
  ["employee-learning-cloud", "/employee-learning-cloud", EmployeeLearningCloud],
];

it.each(PAGES)("renders %s exactly as before the CMS", async (slug, path, Page) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Page />
      </AuthProvider>
    </MemoryRouter>,
  );
  await expect(html).toMatchFileSnapshot(`./golden/${slug}.html`);
});
