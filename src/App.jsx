import { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import LoadingBar from "react-top-loading-bar";
import "./App.css";
import Floatingcta from "./Components/FloatingCta/Floatingcta";
import Footer from "./Components/Footer/Footer";
import NavbarLps from "./Components/NavbarLps/NavbarLps";
import HomePage from "./pages/Homepage/HomePage";
import RouteCanonical from "./helper/seo/RouteCanonical";
import RouteBreadcrumb from "./helper/seo/RouteBreadcrumb";

const HalamanCbtUgm = lazy(() => import("./pages/HalamanCbtUgm/HalamanCbtUgm"));
const HalamanKabCbtUgm = lazy(() => import("./pages/HalamanCbtUgm/HalamanKabCbtUgm"));
const HalamanKecCbtUgm = lazy(() => import("./pages/HalamanCbtUgm/HalamanKecCbtUgm"));
const HalamanKelCbtUgm = lazy(() => import("./pages/HalamanCbtUgm/HalamanKelCbtUgm"));
const HalamanKotaCbtUgm = lazy(() => import("./pages/HalamanCbtUgm/HalamanKotaCbtUgm"));
const HalamanIupUgm = lazy(() => import("./pages/HalamanIupUgm/HalamanIupUgm"));
const HalamanKabIupUgm = lazy(() => import("./pages/HalamanIupUgm/HalamanKabIupUgm"));
const HalamanKecIupUgm = lazy(() => import("./pages/HalamanIupUgm/HalamanKecIupUgm"));
const HalamanKelIupUgm = lazy(() => import("./pages/HalamanIupUgm/HalamanKelIupUgm"));
const HalamanKotaIupUgm = lazy(() => import("./pages/HalamanIupUgm/HalamanKotaIupUgm"));
const HalamanKabLps = lazy(() => import("./pages/HalamanKabLps/HalamanKabLps"));
const HalamanKecLps = lazy(() => import("./pages/HalamanKecLps/HalamanKecLps"));
const HalamanKabKedokteran = lazy(() => import("./pages/HalamanKedokteran/HalamanKabKedokteran"));
const HalamanKecKedokteran = lazy(() => import("./pages/HalamanKedokteran/HalamanKecKedokteran"));
const HalamanKedokteran = lazy(() => import("./pages/HalamanKedokteran/HalamanKedokteran"));
const HalamanKelKedokteran = lazy(() => import("./pages/HalamanKedokteran/HalamanKelKedokteran"));
const HalamanKotaKedokteran = lazy(() => import("./pages/HalamanKedokteran/HalamanKotaKedokteran"));
const HalamanKelLps = lazy(() => import("./pages/HalamanKelLps/HalamanKelLps"));
const HalamanKotaLps = lazy(() => import("./pages/HalamanKotaLps/HalamanKotaLps"));
const HalamanKabPtn = lazy(() => import("./pages/HalamanPtn/HalamanKabPtn"));
const HalamanKecPtn = lazy(() => import("./pages/HalamanPtn/HalamanKecPtn"));
const HalamanKelPtn = lazy(() => import("./pages/HalamanPtn/HalamanKelPtn"));
const HalamanKotaPtn = lazy(() => import("./pages/HalamanPtn/HalamanKotaPtn"));
const HalamanPtn = lazy(() => import("./pages/HalamanPtn/HalamanPtn"));
const HalamanKabSimakUi = lazy(() => import("./pages/HalamanSimakUi/HalamanKabSimakUi"));
const HalamanKecSimakUi = lazy(() => import("./pages/HalamanSimakUi/HalamanKecSimakUi"));
const HalamanKelSimakUi = lazy(() => import("./pages/HalamanSimakUi/HalamanKelSimakUi"));
const HalamanKotaSimakUi = lazy(() => import("./pages/HalamanSimakUi/HalamanKotaSimakUi"));
const HalamanSimakUi = lazy(() => import("./pages/HalamanSimakUi/HalamanSimakUi"));
const NotFound = lazy(() => import("./pages/NotFound/NotFound"));
const Registrasi = lazy(() =>
  import("./pages/Registrasi/Registrasi").then((module) => ({
    default: module.Registrasi,
  })),
);

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}

function App() {
  const [progress, setProgress] = useState(0);

  return (
    <>
      <BrowserRouter>
        <ScrollToTop />
        <RouteCanonical />
        <RouteBreadcrumb />
        <NavbarLps />
        <LoadingBar
          color="white"
          progress={progress}
          onLoaderFinished={() => setProgress(0)}
        />
        <Floatingcta />
        <Suspense fallback={null}>
        <Routes>
          <Route
            exact
            path="/"
            element={<HomePage setProgress={setProgress} />}></Route>
          <Route
            exact
            path="/registrasi"
            element={<Registrasi setProgress={setProgress} />}></Route>

          {/* SUPERCAMP LPS */}
          <Route
            exact
            path="/bimbel-utbk-snbt-di-kota/:id"
            element={<HalamanKotaLps />}></Route>
          <Route
            exact
            path="/les-utbk-snbt-di-kabupaten/:id"
            element={<HalamanKabLps />}></Route>
          <Route
            exact
            path="/guru-utbk-snbt-di-kecamatan/:kecSlug"
            element={<HalamanKecLps />}></Route>
          <Route
            exact
            path="/les-utbk-snbt-di-kelurahan/:kelSlug"
            element={<HalamanKelLps />}></Route>

          {/* HALAMAN PROGRAM MASUK PTN */}
          <Route
            exact
            path="/bimbel-persiapan-ptn"
            element={<HalamanPtn />}></Route>
          {/* KOTA */}
          <Route
            exact
            path="/les-masuk-ptn-di-kota/:id"
            element={<HalamanKotaPtn />}></Route>
          {/* KAB */}
          <Route
            exact
            path="/bimbel-masuk-ptn-di-kabupaten/:id"
            element={<HalamanKabPtn />}></Route>
          {/* KEC */}
          <Route
            exact
            path="/bimbingan-ptn-di-kecamatan/:kecSlug"
            element={<HalamanKecPtn />}></Route>
          {/* KEL */}
          <Route
            exact
            path="/guru-privat-ptn-di-kelurahan/:kelSlug"
            element={<HalamanKelPtn />}></Route>

          {/* HALAMAN PROGRAM KEDOKTERAN */}
          <Route
            exact
            path="/bimbel-kedokteran"
            element={<HalamanKedokteran />}></Route>
          {/* KOTA */}
          <Route
            exact
            path="/les-kedokteran-di-kota/:id"
            element={<HalamanKotaKedokteran />}></Route>
          {/* KAB */}
          <Route
            exact
            path="/bimbel-kedokteran-di-kabupaten/:id"
            element={<HalamanKabKedokteran />}></Route>
          {/* KEC */}
          <Route
            exact
            path="/les-kedokteran-di-kecamatan/:kecSlug"
            element={<HalamanKecKedokteran />}></Route>
          {/* KEL */}
          <Route
            exact
            path="/guru-kedokteran-di-kelurahan/:kelSlug"
            element={<HalamanKelKedokteran />}></Route>

          {/* HALAMAN PROGRAM SIMAK UI */}
          <Route
            exact
            path="/persiapan-simak-ui"
            element={<HalamanSimakUi />}></Route>
          {/* KOTA */}
          <Route
            exact
            path="/les-simak-ui-di-kota/:id"
            element={<HalamanKotaSimakUi />}></Route>
          {/* KAB */}
          <Route
            exact
            path="/bimbel-simak-ui-di-kabupaten/:id"
            element={<HalamanKabSimakUi />}></Route>
          {/* KEC */}
          <Route
            exact
            path="/bimbingan-simak-ui-di-kecamatan/:kecSlug"
            element={<HalamanKecSimakUi />}></Route>
          {/* KEL */}
          <Route
            exact
            path="/guru-simak-ui-di-kelurahan/:kelSlug"
            element={<HalamanKelSimakUi />}></Route>

          {/* HALAMAN PROGRAM CBT UGM */}
          <Route
            exact
            path="/persiapan-cbt-ugm"
            element={<HalamanCbtUgm />}></Route>
          {/* KOTA */}
          <Route
            exact
            path="/les-cbt-ugm-di-kota/:id"
            element={<HalamanKotaCbtUgm />}></Route>
          {/* KAB */}
          <Route
            exact
            path="/bimbel-cbt-ugm-di-kabupaten/:id"
            element={<HalamanKabCbtUgm />}></Route>
          {/* KEC */}
          <Route
            exact
            path="/bimbingan-cbt-ugm-di-kecamatan/:kecSlug"
            element={<HalamanKecCbtUgm />}></Route>
          {/* KEL */}
          <Route
            exact
            path="/guru-cbt-ugm-di-kelurahan/:kelSlug"
            element={<HalamanKelCbtUgm />}></Route>

          {/* HALAMAN PROGRAM IUP UGM */}
          <Route
            exact
            path="/persiapan-iup-ugm"
            element={<HalamanIupUgm />}></Route>
          {/* KOTA */}
          <Route
            exact
            path="/bimbel-iup-ugm-di-kota/:id"
            element={<HalamanKotaIupUgm />}></Route>
          {/* KAB */}
          <Route
            exact
            path="/les-iup-ugm-di-kabupaten/:id"
            element={<HalamanKabIupUgm />}></Route>
          {/* KEC */}
          <Route
            exact
            path="/bimbingan-iup-ugm-di-kecamatan/:kecSlug"
            element={<HalamanKecIupUgm />}></Route>
          {/* KEL */}
          <Route
            exact
            path="/guru-iup-ugm-di-kelurahan/:kelSlug"
            element={<HalamanKelIupUgm />}></Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        <Footer />
      </BrowserRouter>
    </>
  );
}

export default App;
