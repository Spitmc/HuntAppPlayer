import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import AppLayout from "./components/AppLayout.tsx";
import StatusMessage from "./components/StatusMessage.tsx";

/*
 * We load page when she's requested, for optimize performance
 */
const HomePage = lazy(() => import("./pages/HomePage.tsx")),
  HuntDetailPage = lazy(() => import("./pages/HuntDetailPage.tsx")),
  HuntListPage = lazy(() => import("./pages/HuntListPage.tsx")),
  LoginPage = lazy(() => import("./pages/LoginPage.tsx")),
  NotFoundPage = lazy(() => import("./pages/NotFoundPage.tsx")),
  ProfilePage = lazy(() => import("./pages/ProfilePage.tsx")),
  RegisterPage = lazy(() => import("./pages/RegisterPage.tsx")),
  RiddlePage = lazy(() => import("./pages/RiddlePage.tsx")),
  RunListPage = lazy(() => import("./pages/RunListPage.tsx")),
  TeamCreatePage = lazy(() => import("./pages/TeamCreatePage.tsx")),
  TeamDetailPage = lazy(() => import("./pages/TeamDetailPage.tsx")),
  TeamHomePage = lazy(() => import("./pages/TeamHomePage.tsx")),
  TeamListPage = lazy(() => import("./pages/TeamListPage.tsx")),
  WelcomePage = lazy(() => import("./pages/WelcomePage.tsx")),
  PAGE_FALLBACK = <StatusMessage isLoading>Chargement…</StatusMessage>;

function App() {
  return (
    <Suspense fallback={PAGE_FALLBACK}>
      <Switch>
        <Route component={WelcomePage} path="/" />
        <Route component={LoginPage} path="/login" />
        <Route component={RegisterPage} path="/register" />
        <Route>
          <AppLayout>
            <Suspense fallback={PAGE_FALLBACK}>
              <Switch>
                <Route component={HomePage} path="/home" />
                <Route component={HuntListPage} path="/hunts" />
                <Route component={HuntDetailPage} path="/hunts/:id" />
                <Route component={RunListPage} path="/runs" />
                <Route component={RiddlePage} path="/runs/:id" />
                <Route component={TeamHomePage} path="/team" />
                {/* A single list stays mounted behind both dialogs. */}
                <Route path="/team/:id">
                  <TeamListPage />
                  <Switch>
                    <Route component={TeamCreatePage} path="/team/new" />
                    <Route component={TeamDetailPage} />
                  </Switch>
                </Route>
                <Route component={ProfilePage} path="/profile" />
                <Route component={NotFoundPage} />
              </Switch>
            </Suspense>
          </AppLayout>
        </Route>
      </Switch>
    </Suspense>
  );
}

export default App;
