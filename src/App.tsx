import { Route, Switch } from "wouter";
import AppLayout from "./components/AppLayout.tsx";
import HomePage from "./pages/HomePage.tsx";
import HuntDetailPage from "./pages/HuntDetailPage.tsx";
import HuntListPage from "./pages/HuntListPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import ProfilePage from "./pages/ProfilePage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import RiddlePage from "./pages/RiddlePage.tsx";
import RunListPage from "./pages/RunListPage.tsx";
import TeamCreatePage from "./pages/TeamCreatePage.tsx";
import TeamDetailPage from "./pages/TeamDetailPage.tsx";
import TeamHomePage from "./pages/TeamHomePage.tsx";
import TeamListPage from "./pages/TeamListPage.tsx";
import WelcomePage from "./pages/WelcomePage.tsx";

function App() {
  return (
    <Switch>
      <Route component={WelcomePage} path="/" />
      <Route component={LoginPage} path="/login" />
      <Route component={RegisterPage} path="/register" />
      <Route>
        <AppLayout>
          <Switch>
            <Route component={HomePage} path="/home" />
            <Route component={HuntListPage} path="/hunts" />
            <Route component={HuntDetailPage} path="/hunts/:id" />
            <Route component={RunListPage} path="/runs" />
            <Route component={RiddlePage} path="/runs/:id" />
            <Route component={TeamHomePage} path="/team" />
            <Route path="/team/new">
              <TeamListPage />
              <TeamCreatePage />
            </Route>
            <Route path="/team/:id">
              <TeamListPage />
              <TeamDetailPage />
            </Route>
            <Route component={ProfilePage} path="/profile" />
            <Route component={NotFoundPage} />
          </Switch>
        </AppLayout>
      </Route>
    </Switch>
  );
}

export default App;
