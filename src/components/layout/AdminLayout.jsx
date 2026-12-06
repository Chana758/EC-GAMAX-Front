import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import PageLoader from "../common/PageLoader";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#F7F7F8] font-[Roboto,system-ui,sans-serif] text-slate-800">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />

        <main className="flex-1 p-6 lg:p-8">
          {/* Sidebar stays put while the next page's code loads */}
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
