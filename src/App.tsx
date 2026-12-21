import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { App as NativeApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useAuth } from "@platform/context/AuthContext";
import TabBar, { tabForPath } from "./components/TabBar";
import { ToastProvider } from "./components/Toast";
import { Spinner } from "./components/ui";
import { useShareTarget } from "./lib/incoming";
import { useTeamProfileSync } from "./lib/profile";
import Splash from "./screens/Splash";
import Welcome from "./screens/Welcome";
import Home from "./screens/Home";
import Verify from "./screens/Verify";
import Result from "./screens/Result";
import FactChecks from "./screens/FactChecks";
import FactCheckDetail from "./screens/FactCheckDetail";

/* Écrans moins fréquents : chargés à la demande pour un démarrage plus rapide. */
const Notifications = lazy(() => import("./screens/Notifications"));
const Reports = lazy(() => import("./screens/Reports"));
const ImageCheck = lazy(() => import("./screens/ImageCheck"));
const Themes = lazy(() => import("./screens/Themes"));
const Search = lazy(() => import("./screens/Search"));
const Saved = lazy(() => import("./screens/Saved"));
const Learn = lazy(() => import("./screens/Learn"));
const Course = lazy(() => import("./screens/Course"));
const Certificates = lazy(() => import("./screens/Certificates"));
const Profile = lazy(() => import("./screens/Profile"));
const ProfileEdit = lazy(() => import("./screens/ProfileEdit"));
const About = lazy(() => import("./screens/About"));
const Privacy = lazy(() => import("./screens/Privacy"));
const Contact = lazy(() => import("./screens/Contact"));
const Diagnostic = lazy(() => import("./screens/Diagnostic"));
const Login = lazy(() => import("./screens/team/Login"));
const ForgotPassword = lazy(() => import("./screens/team/ForgotPassword"));
const Alerts = lazy(() => import("./screens/team/Alerts"));
const Investigations = lazy(() => import("./screens/team/Investigations"));
const Investigation = lazy(() => import("./screens/team/Investigation"));

/** Espace équipe : réservé aux comptes connectés. */
function TeamOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === "checking") return <Loading />;
  if (status !== "authenticated") return <Navigate to="/equipe/connexion" replace />;
  return children;
}

function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center text-muted">
      <Spinner />
    </div>
  );
}

/** Bouton « retour » d'Android : écran précédent, ou fermeture de l'application depuis un onglet principal. */
function useAndroidBack() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const roots = ["/", "/accueil", "/bienvenue"];
    const handle = NativeApp.addListener("backButton", ({ canGoBack }) => {
      if (roots.includes(location.pathname) || !canGoBack) void NativeApp.exitApp();
      else navigate(-1);
    });
    return () => {
      void handle.then((listener) => listener.remove());
    };
  }, [navigate, location.pathname]);
}

export default function App() {
  useAndroidBack();
  useTeamProfileSync();
  useShareTarget();
  const location = useLocation();
  // Chaque écran repart du haut.
  useEffect(() => {
    document.querySelector(".screen-scroll")?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="app-frame">
      <ToastProvider>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Splash />} />
            <Route path="/bienvenue" element={<Welcome />} />
            <Route path="/accueil" element={<Home />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/verifier" element={<Verify />} />
            <Route path="/verifier/resultat" element={<Result />} />
            <Route path="/signalements" element={<Reports />} />
            <Route path="/image" element={<ImageCheck />} />
            <Route path="/verifications" element={<FactChecks />} />
            <Route path="/verifications/:slug" element={<FactCheckDetail />} />
            <Route path="/themes" element={<Themes />} />
            <Route path="/recherche" element={<Search />} />
            <Route path="/enregistrees" element={<Saved />} />
            <Route path="/apprendre" element={<Learn />} />
            <Route path="/apprendre/:slug" element={<Course />} />
            <Route path="/attestations" element={<Certificates />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/profil/modifier" element={<ProfileEdit />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/confidentialite" element={<Privacy />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/diagnostic" element={<Diagnostic />} />
            <Route path="/equipe/connexion" element={<Login />} />
            <Route path="/equipe/mot-de-passe" element={<ForgotPassword />} />
            <Route path="/equipe/alertes" element={<TeamOnly><Alerts /></TeamOnly>} />
            <Route path="/equipe/investigations" element={<TeamOnly><Investigations /></TeamOnly>} />
            <Route path="/equipe/investigations/:id" element={<TeamOnly><Investigation /></TeamOnly>} />
            <Route path="*" element={<Navigate to="/accueil" replace />} />
          </Routes>
        </Suspense>
        {tabForPath(location.pathname) && <TabBar active={tabForPath(location.pathname)!} />}
      </ToastProvider>
    </div>
  );
}
