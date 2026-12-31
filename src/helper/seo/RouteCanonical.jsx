import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { DOMAIN as SITE_URL } from "../../utils/domain";

const DEFAULT_IMAGE = `${SITE_URL}/images/banner.webp`;

// Metadata dasar untuk halaman yang tidak punya Helmet sendiri (mis. /registrasi).
// Halaman yang punya Helmet sendiri tetap menang karena dirender lebih dalam.
export default function RouteCanonical() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "";
  const url = `${SITE_URL}${path || "/"}`;

  return (
    <Helmet>
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:site_name" content="Bimbel Supercamp" />
      <meta property="og:image" content={DEFAULT_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={DEFAULT_IMAGE} />
    </Helmet>
  );
}
