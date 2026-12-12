import { useEffect, useState } from "react";
import { useParams } from "react-router";
import books from "../assets/booksData.json";
import Renderer from "./Renderer";

export default function BookPage() {
  let id = parseInt(useParams().id);
  const book = books.find(book => book.id === id);
  const [text, setText] = useState("");

  useEffect(() => {
    async function getBookContent() {
      const response = await fetch(book.contentPath);
      if (!response.ok) {
        throw new Error(`Failed to load file (${response.status})`);
      }

      const text = await response.text();
      setText(text);
    }

    getBookContent();
  }, [book.contentPath]);

  return (
    <div className="pt-50">
      <div className="h-102 grid grid-cols-2 gap-10">
        <span>
          <img src={book.cover} alt="Book cover" className="w-full h-full aspect-2/3" />
        </span>
        <span>{book.title}</span>
      </div>

      <Renderer str={text}></Renderer>
    </div>
  );
}
