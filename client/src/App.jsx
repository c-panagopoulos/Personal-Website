import Rail from "./components/Rail.jsx";
import TopBar from "./components/TopBar.jsx";
import Story from "./components/Story.jsx";
import Work from "./components/Work.jsx";
import Assistant from "./components/Assistant.jsx";
import Homelab from "./components/Homelab.jsx";
import Stack from "./components/Stack.jsx";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <TopBar />
      <Rail />
      <main id="main" tabIndex={-1}>
        <Story />
        {/* Gives the work section room to stay still for a moment when the story ends. */}
        <div className="hold">
          <Work />
        </div>
        <Assistant />
        <Homelab />
        <Stack />
        <About />
        <Contact />
      </main>
    </>
  );
}
