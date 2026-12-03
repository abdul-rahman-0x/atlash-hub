import FeaturedProducts from "@/components/landing-page/featured-products";
import HeroSection from "@/components/landing-page/hero-section";
import RecentLaunches from "@/components/landing-page/recent-launches";
import SubmitSection from "@/components/landing-page/submit-section";

export default function Home() {
    return (
        <div className="flex flex-col">
            <HeroSection />
            <FeaturedProducts />
            <RecentLaunches />
            <SubmitSection />
        </div>
    );
}
