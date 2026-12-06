
import "./globals.css";

export const metadata = {
  title: "TaskFlow | Project Management",
  description: "Manage projects, tasks and teams with TaskFlow.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
