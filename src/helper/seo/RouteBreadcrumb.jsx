import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { DOMAIN } from "../../utils/domain";
import formatNamaWilayah from "../../utils/formatNamaWilayah";
import { jsonLdString } from "../security/jsonLd";

const PROGRAMS = {
  utbk: { name: "Bimbel UTBK SNBT", index: "/" },
  ptn: { name: "Bimbel Masuk PTN", index: "/bimbel-persiapan-ptn" },
  kedokteran: { name: "Bimbel Kedokteran", index: "/bimbel-kedokteran" },
  simak: { name: "Bimbel SIMAK UI", index: "/persiapan-simak-ui" },
  cbt: { name: "Bimbel CBT UGM", index: "/persiapan-cbt-ugm" },
  iup: { name: "Bimbel IUP UGM", index: "/persiapan-iup-ugm" },
};

// segmen pertama URL -> program
const SEGMENTS = {
  "bimbel-utbk-snbt-di-kota": "utbk",
  "les-utbk-snbt-di-kabupaten": "utbk",
  "guru-utbk-snbt-di-kecamatan": "utbk",
  "les-utbk-snbt-di-kelurahan": "utbk",
  "les-masuk-ptn-di-kota": "ptn",
  "bimbel-masuk-ptn-di-kabupaten": "ptn",
  "bimbingan-ptn-di-kecamatan": "ptn",
  "guru-privat-ptn-di-kelurahan": "ptn",
  "les-kedokteran-di-kota": "kedokteran",
  "bimbel-kedokteran-di-kabupaten": "kedokteran",
  "les-kedokteran-di-kecamatan": "kedokteran",
  "guru-kedokteran-di-kelurahan": "kedokteran",
  "les-simak-ui-di-kota": "simak",
  "bimbel-simak-ui-di-kabupaten": "simak",
  "bimbingan-simak-ui-di-kecamatan": "simak",
  "guru-simak-ui-di-kelurahan": "simak",
  "les-cbt-ugm-di-kota": "cbt",
  "bimbel-cbt-ugm-di-kabupaten": "cbt",
  "bimbingan-cbt-ugm-di-kecamatan": "cbt",
  "guru-cbt-ugm-di-kelurahan": "cbt",
  "bimbel-iup-ugm-di-kota": "iup",
  "les-iup-ugm-di-kabupaten": "iup",
  "bimbingan-iup-ugm-di-kecamatan": "iup",
  "guru-iup-ugm-di-kelurahan": "iup",
};

const INDEX_PATHS = Object.fromEntries(
  Object.entries(PROGRAMS)
    .filter(([, p]) => p.index !== "/")
    .map(([key, p]) => [p.index, key]),
);

const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// BreadcrumbList JSON-LD untuk halaman program dan halaman wilayah.
export default function RouteBreadcrumb() {
  const { pathname } = useLocation();
  const clean = pathname.replace(/\/+$/, "");
  const parts = clean.split("/").filter(Boolean);

  const items = [{ name: "Beranda", url: `${DOMAIN}/` }];

  if (parts.length === 1 && INDEX_PATHS[clean]) {
    const program = PROGRAMS[INDEX_PATHS[clean]];
    items.push({ name: program.name, url: `${DOMAIN}${program.index}` });
  } else if (parts.length === 2 && SEGMENTS[parts[0]]) {
    const program = PROGRAMS[SEGMENTS[parts[0]]];
    if (program.index !== "/") {
      items.push({ name: program.name, url: `${DOMAIN}${program.index}` });
    }
    items.push({
      name: formatNamaWilayah(safeDecode(parts[1])),
      url: `${DOMAIN}${clean}`,
    });
  }

  if (items.length < 2) return null;

  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{jsonLdString(data)}</script>
    </Helmet>
  );
}
