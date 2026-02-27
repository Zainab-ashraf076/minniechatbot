export const metadata = {
  title: "Minnie — Your AI Bestie",
  description: "Ek friendly Hinglish AI chatbot",
};

export default function RootLayout({ children }) {
  return (
    <html lang="hi">
      <body style={{ margin: 0, padding: 0, background: "#0d0f1a" }}>
        {children}
      </body>
    </html>
  );
}
