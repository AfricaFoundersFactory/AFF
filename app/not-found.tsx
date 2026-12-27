import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#E6F0EA",
          color: "#5E1A38",
          fontFamily: "Lexend, system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div style={{ color: "#86294C", fontSize: 20, fontWeight: 500, marginBottom: 20 }}>
          404
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 540, lineHeight: 1.3, margin: "0 0 16px" }}>
          Cette page n&apos;existe pas. / This page does not exist.
        </h1>
        <Link
          href="/fr"
          style={{
            background: "#86294C",
            color: "#ffffff",
            borderRadius: 12,
            padding: "14px 26px",
            fontSize: 16,
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          Retour à l&apos;accueil / Back to home
        </Link>
      </body>
    </html>
  );
}
