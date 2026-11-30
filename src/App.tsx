import Lab from './components/Lab';
import { Footer, Hero, Nav, Pov, ResultsStrip } from './components/Sections';

export default function App() {
  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Pov />
        <Lab />
        <ResultsStrip />
      </main>
      <Footer />
    </>
  );
}
