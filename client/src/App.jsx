import React, { Suspense, lazy } from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";

// Eager: shell and small always-available pages.
import Header from "./components/layout/Header";
import Loading from "./components/layout/Loading";
import PrivateRoute from "./PrivateRoute";

import NotFound from "./components/errors/NotFound";
import Forbidden from "./components/errors/Forbidden";
import UnhandledError from "./components/errors/UnhandledError";

// Lazy: route-level pages are split into their own chunks (the dashboard pulls
// in the heavy charting library, so it stays out of the initial bundle).
const Dashboard = lazy(() => import("./components/dashboard/Dashboard"));
const UserSignIn = lazy(() => import("./components/user/UserSignIn"));
const UserSignUp = lazy(() => import("./components/user/UserSignUp"));
const UserSignOut = lazy(() => import("./components/user/UserSignOut"));
const UpdateUser = lazy(() => import("./components/user/UpdateUser"));
const ResourceList = lazy(() => import("./components/resource/ResourceList"));
const ResourceDetail = lazy(() => import("./components/resource/ResourceDetail"));
const ResourceForm = lazy(() => import("./components/resource/ResourceForm"));
const ResourceReport = lazy(() => import("./components/resource/ResourceReport"));

import { resourceConfig } from "./resources/config";

function App() {

  const location = useLocation();

  const resources = Object.keys(resourceConfig);

  const isReportPage = location.pathname.endsWith("/report");

  return (
    <div className="flex min-h-screen flex-col">

      {!isReportPage && <Header />}

      <main className="flex-1">
        <Suspense fallback={<Loading />}>
        <Routes>

          <Route path="/" element={<Navigate replace to="/dashboard" />} />

          <Route path="/signin" element={<UserSignIn />} />
          <Route path="/signup" element={<UserSignUp />} />
          <Route path="/signout" element={<UserSignOut />} />

          <Route element={<PrivateRoute />}>

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/user/:id/update" element={<UpdateUser />} />

            {resources.map(resource => (

              <React.Fragment key={resource}>

                <Route
                  path={`/${resource}`}
                  element={<ResourceList resource={resource} />}
                />

                <Route
                  path={`/${resource}/create`}
                  element={<ResourceForm resource={resource} mode="create" />}
                />

                <Route
                  path={`/${resource}/:id`}
                  element={<ResourceDetail resource={resource} />}
                />

                <Route
                  path={`/${resource}/:id/update`}
                  element={<ResourceForm resource={resource} mode="update" />}
                />

                <Route
                  path={`/${resource}/report`}
                  element={<ResourceReport resource={resource} />}
                />

              </React.Fragment>

            ))}

          </Route>

          <Route path="/notfound" element={<NotFound />} />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="/error" element={<UnhandledError />} />

          <Route path="*" element={<NotFound />} />

        </Routes>
        </Suspense>
      </main>

    </div>
  );
}

export default App;