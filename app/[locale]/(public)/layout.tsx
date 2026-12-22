import { Header } from "@/components/layout/Header";
import { CommunityNewsletterBand } from "@/components/layout/CommunityNewsletterBand";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Header />
      <main className="flex-1">{children}</main>
      <CommunityNewsletterBand />
      <Footer />
    </div>
  );
}
