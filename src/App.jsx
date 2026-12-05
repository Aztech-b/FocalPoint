import { useState } from "react";
import Renderer from "./components/Renderer";
import TextExtraction from "./components/TextExtraction";

import { createContext } from "react";

export const TextContext = createContext(null);

function App() {
  const [text, setText] = useState("");

  return (
    <>
      <main>
        <TextContext.Provider value={{ text, setText }}>
          <TextExtraction></TextExtraction>
          <Renderer
            str="Vite splits TypeScript configuration across multiple files. Add the baseUrl and paths properties to the compilerOptions section of tsconfig.json and tsconfig.app.json:"
            speed={1000}
          ></Renderer>
        </TextContext.Provider>
      </main>
    </>
  );
}

export default App;
