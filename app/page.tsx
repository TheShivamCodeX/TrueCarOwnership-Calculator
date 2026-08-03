import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./components/HomePage";

export default function Home() {
  return (
    <>
      <Navbar showTabs={false} />
      <main>
        <HomePage />
      </main>
      <Footer />
    </>
  );
}
