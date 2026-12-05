import { useState } from "react";
import Renderer from "./components/Renderer";
import TextExtraction from "./components/TextExtraction";

import { createContext } from "react";

export const TextContext = createContext(null);

function App() {
  const [text, setText] = useState("");
  const [state, setState] = useState("pause");
  const [speed, setSpeed] = useState(600);

  return (
    <>
      <main>
        <TextContext.Provider value={{ text, setText }}>
          <TextExtraction setState={setState} speed={speed} setSpeed={setSpeed}></TextExtraction>
          <Renderer str={text} setState={setState} state={state} speed={speed} setSpeed={setSpeed}></Renderer>
        </TextContext.Provider>
      </main>
    </>
  );
}

export default App;
