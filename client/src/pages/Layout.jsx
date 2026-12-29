import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2Icon } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useUser, useAuth } from "@clerk/react";
import { fetchWorkspaces } from "../features/workspaceSlice";
import Landing from "./Landing";

const FullPageLoader = () => (
  <div className="flex items-center justify-center h-screen bg-white dark:bg-zinc-950">
    <Loader2Icon className="size-7 text-blue-500 animate-spin" />
  </div>
);

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const { loading, workspaces } = useSelector((state) => state.workspace);
  const dispatch = useDispatch();
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { pathname } = useLocation();

  //Initial laod of workspaces - only once when user is ready
  useEffect(() => {
    if (isLoaded && user && !hasInitialized) {
      setHasInitialized(true);
      dispatch(fetchWorkspaces({ getToken }));
    }
  }, [isLoaded, user, hasInitialized, dispatch, getToken]);

  // Wait for Clerk before choosing between the landing page and the app
  if (!isLoaded) return <FullPageLoader />;

  // Signed out: the home page is the landing page, other app pages need a sign-in
  if (!user) {
    return pathname === "/" ? <Landing /> : <Navigate to="/sign-in" replace />;
  }

  if (loading || !hasInitialized) return <FullPageLoader />;

  // Signed in without any workspace yet: run the onboarding
  if (workspaces.length === 0) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="flex bg-white dark:bg-zinc-950 text-gray-900 dark:text-slate-100">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />
      <div className="flex-1 flex flex-col h-screen">
        <Navbar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />
        <div className="flex-1 h-full p-4 sm:p-6 lg:p-10 lg:px-16 overflow-y-scroll">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;
