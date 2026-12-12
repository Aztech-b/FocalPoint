import NavBar from "./components/NavBar";

import books from "./assets/booksData.json";
import BookCard from "./components/BookCard";

function App() {
  return (
    <>
      <NavBar></NavBar>
      <main>
        {books.map((book, index) => (
          <BookCard title={book.title} img={book.cover} id={book.id} key={index}></BookCard>
        ))}
      </main>
    </>
  );
}

export default App;
