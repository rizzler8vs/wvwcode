export default function ListContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ul role="list" className="space-y-3 flex flex-col">
      {children}
    </ul>
  );
}
