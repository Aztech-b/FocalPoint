import { useState } from "react";
import Renderer from "./components/Renderer";
import TextExtraction from "./components/TextExtraction";

import { createContext } from "react";

export const TextContext = createContext(null);

function App() {
  const [text, setText] = useState("");
  const [state, setState] = useState("pause");

  return (
    <>
      <main>
        <TextContext.Provider value={{ text, setText }}>
          <TextExtraction setState={setState}></TextExtraction>
          <Renderer str={text} speed={1000} setState={setState} state={state}></Renderer>
        </TextContext.Provider>
      </main>
    </>
  );
}

export default App;
