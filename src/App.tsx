import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import AppLayout from "./components/AppLayout.tsx";
import StatusMessage from "./components/StatusMessage.tsx";

/*
 * We load page when she's requested, for optimize performance
 */
const ConversationListPage = lazy(
    () => import("./pages/ConversationListPage.tsx"),
  ),
  ConversationPage = lazy(() => import("./pages/ConversationPage.tsx")),
  FriendsPage = lazy(() => import("./pages/FriendsPage.tsx")),
  HomePage = lazy(() => import("./pages/HomePage.tsx")),
  HuntDetailPage = lazy(() => import("./pages/HuntDetailPage.tsx")),
  HuntListPage = lazy(() => import("./pages/HuntListPage.tsx")),
  LoginPage = lazy(() => import("./pages/LoginPage.tsx")),
  NotFoundPage = lazy(() => import("./pages/NotFoundPage.tsx")),
  ProfilePage = lazy(() => import("./pages/ProfilePage.tsx")),
  RegisterPage = lazy(() => import("./pages/RegisterPage.tsx")),
  RiddlePage = lazy(() => import("./pages/RiddlePage.tsx")),
  RunListPage = lazy(() => import("./pages/RunListPage.tsx")),
  SettingsPage = lazy(() => import("./pages/SettingsPage.tsx")),
  TeamHomePage = lazy(() => import("./pages/TeamHomePage.tsx")),
  TermsPage = lazy(() => import("./pages/TermsPage.tsx")),
  WelcomePage = lazy(() => import("./pages/WelcomePage.tsx")),
  PAGE_FALLBACK = <StatusMessage isLoading>Chargement…</StatusMessage>;

function App() {
  return (
    <Suspense fallback={PAGE_FALLBACK}>
      <Switch>
        <Route component={WelcomePage} path="/" />
        <Route component={LoginPage} path="/login" />
        <Route component={RegisterPage} path="/register" />
        <Route component={TermsPage} path="/conditions" />
        <Route>
          <AppLayout>
            <Suspense fallback={PAGE_FALLBACK}>
              <Switch>
                <Route component={HomePage} path="/home" />
                <Route component={HuntListPage} path="/hunts" />
                <Route component={HuntDetailPage} path="/hunts/:id" />
                <Route component={RunListPage} path="/runs" />
                <Route component={RiddlePage} path="/runs/:id" />
                {/* /team, /team/new, /team/:id and /team/:id/edit: see TeamHomePage. */}
                <Route component={TeamHomePage} path="/team/:id?/:action?" />
                <Route component={ProfilePage} path="/profile" />
                {/* /settings/email opens the e-mail dialog. */}
                <Route component={SettingsPage} path="/settings/:dialog?" />
                <Route component={FriendsPage} path="/friends" />
                <Route component={ConversationListPage} path="/messages" />
                <Route component={ConversationPage} path="/messages/:id" />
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
