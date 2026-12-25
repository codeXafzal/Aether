import "./style.css";
export const metadata = {
  icons: { icon: process.env.NEXT_PUBLIC_PATH+"/mark.svg" },
  title: "Aether — Visual learning studio",
  description: "Learn by changing interactive diagrams.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
