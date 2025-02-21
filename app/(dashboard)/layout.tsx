import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-dvh bg-[#0f0f0f]">
      <Navbar />
      {children}
      <ScrollToTop />
    </div>
  );
};

export default DashboardLayout;
