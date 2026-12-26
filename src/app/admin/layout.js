export const metadata = {
  title: {
    absolute: "Admin | TrackAllInOne",
  },
  description: "Restricted TrackAllInOne administration area.",
  // Utility pages must not inherit the homepage canonical/OG card.
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return children;
}
