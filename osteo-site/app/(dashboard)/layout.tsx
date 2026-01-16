export default function DashboardLayout({
                                            children,
                                        }: {
    children: React.ReactNode;
}) {
    return (
        <div className="w-full min-h-screen bg-neutral-50">
            {/* Nota: La Navbar è già nel RootLayout (app/layout.tsx),
         quindi qui non serve rimetterla, viene ereditata automaticamente.
      */}
            {children}
        </div>
    );
}