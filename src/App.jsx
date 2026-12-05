import Renderer from "./components/Renderer";

function App() {
  return (
    <>
      <Renderer
        str="Vite splits TypeScript configuration across multiple files. Add the baseUrl and paths properties to the compilerOptions section of tsconfig.json and tsconfig.app.json:"
        speed={1000}
      ></Renderer>
    </>
  );
}

export default App;
