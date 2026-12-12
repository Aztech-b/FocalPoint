import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

/** @param {Object} param0
 * @param {string} param0.str
 * @param {string} param0.speed  */
export default function Renderer({ str, speed = 200 }) {
  const [state, setState] = useState("pause");
  const words = str.split(" ");
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  const handlePlayPause = e => {
    e.preventDefault();
    setState(prev => (prev === "pause" ? "play" : "pause"));
  };

  useEffect(() => {
    if (state === "pause") {
      return;
    }

    const interval = setInterval(() => {
      setCurrentWordIndex(prev => (prev + 1 < words.length ? prev + 1 : 0));
    }, speed);

    return () => clearInterval(interval);
  }, [words.length, speed, state]);

  return (
    <div className="flex items-center justify-center w-full h-full flex-col">
      <div className="text-6xl aspect-video min-w-full flex items-center justify-center">
        {words[currentWordIndex].split("").map((character, index) => {
          if (index == Math.floor((words[currentWordIndex].length - 1) / 2)) {
            return (
              <span key={index} className="text-red-500">
                {character}
              </span>
            );
          } else {
            return <span key={index}>{character}</span>;
          }
        })}
      </div>
      <Button size="icon" onClick={handlePlayPause}>
        {" "}
        {state === "pause" ? <Play></Play> : <Pause></Pause>}
      </Button>
    </div>
  );
}
