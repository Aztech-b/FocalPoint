import { useParams } from "react-router";
import books from "../assets/booksData.json";

export default function BookPage() {
  let id = parseInt(useParams().id);
  const book = books.find(book => book.id === id);

  return (
    <div className="pt-50">
      <div className="h-102 grid grid-cols-2 gap-10">
        <span>
          <img src={book.cover} alt="Book cover" className="w-full h-full aspect-2/3" />
        </span>
        <span>{book.title}</span>
      </div>
    </div>
  );
}
