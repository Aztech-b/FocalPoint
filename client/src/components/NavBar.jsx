import { SiGithub } from "@icons-pack/react-simple-icons";
import { Button } from "./ui/button";

export default function NavBar() {
  return (
    <nav className="h-18 w-full flex justify-between px-7 py-2">
      <div></div>
      <div>
        <Button size="icon-xl" variant="link">
          <a
            href="https://github.com/Aztech-b/FocalPoint"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-full flex items-center justify-center"
          >
            <SiGithub className="w-full h-full size-9!" color="default"></SiGithub>
          </a>
        </Button>
      </div>
    </nav>
  );
}
