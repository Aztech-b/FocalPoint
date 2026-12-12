import { Link } from "react-router";
import { Card, CardHeader, CardTitle } from "./ui/card";

export default function BookCard({ title, img, id }) {
  return (
    <Link to={`/book/${id}`}>
      <Card className="relative mx-auto w-full max-w-sm pt-0">
        <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
        <img
          src={img}
          alt="Book cover"
          className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40 object-[50%_25%]"
        />
        <CardHeader>
          <CardTitle className={"text-xl text-center"}>{title}</CardTitle>
          {/* <CardDescription>A practical talk on component APIs, accessibility, and shipping faster.</CardDescription> */}
        </CardHeader>
      </Card>
    </Link>
  );
}
