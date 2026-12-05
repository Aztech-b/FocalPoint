import { useEffect, useState } from "react";

/** @param {Object} param0
 * @param {string} param0.str
 * @param {string} param0.speed  */
export default function Renderer({ str, speed }) {
  const words = str.split(" ");
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex(prev => (prev + 1 < words.length ? prev + 1 : 0));
    }, speed);

    return () => clearInterval(interval);
  }, [words.length, speed]);

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="text-8xl">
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
    </div>
  );
}
