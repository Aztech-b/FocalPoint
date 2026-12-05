import Renderer from "./components/Renderer";
import TextExtraction from "./components/TextExtraction";

function App() {
  return (
    <>
      <main>
        <TextExtraction></TextExtraction>
        <Renderer
          str="Vite splits TypeScript configuration across multiple files. Add the baseUrl and paths properties to the compilerOptions section of tsconfig.json and tsconfig.app.json:"
          speed={1000}
        ></Renderer>
      </main>
    </>
  );
}

export default App;
