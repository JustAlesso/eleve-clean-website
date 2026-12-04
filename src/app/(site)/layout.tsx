import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileActionBar from "@/components/MobileActionBar";
import ChatWidget from "@/components/ChatWidget";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-[76px] md:pb-0">
      <Header />
      <main>{children}</main>
      <Footer />
      <MobileActionBar />
      <ChatWidget />
    </div>
  );
}
