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
    <div className="pt-50 w-full">
      <div className="h-102 grid grid-cols-[20%_1fr] gap-10">
        <span>
          <img src={book.cover} alt="Book cover" className="h-max aspect-2/3 border-e-red-200 border object-contain" />
        </span>
        <span>{book.title}</span>
      </div>

      <Renderer str={text}></Renderer>
    </div>
  );
}
