import "./styles.css";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import Navbar from "@/components/Navbar";
export const metadata = {
  title: "TreeLock · Tree Mastery",
  description: "Practice binary tree patterns with a live syntax coach.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
