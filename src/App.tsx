import Lab from './components/Lab';
import { Footer, Hero, Nav, Pov } from './components/Sections';

export default function App() {
  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Pov />
        <Lab />
      </main>
      <Footer />
    </>
  );
}
