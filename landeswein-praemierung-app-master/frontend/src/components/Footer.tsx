import ThemeToggle from "./ThemeToggle";

export default function Footer() {
  return (
    <div className="m-5 gap-5 flex flex-col md:flex-row justify-between items-center">
      <ThemeToggle />
      <div>
        &copy; Landesweinprämierung Württemberg {new Date().getFullYear()}
      </div>
    </div>
  );
}
