export default function DashboardLayout({
                                            children,
                                        }: {
    children: React.ReactNode;
}) {
    return (
        <div className="w-full min-h-screen bg-neutral-50">
            {children}
        </div>
    );
}