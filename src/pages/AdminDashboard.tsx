import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
 

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    activeLoans: 0,
    overdueLoans: 0,
    reservations: 0,
    unpaidFines: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const { count: booksCount } = await supabase
          .from("books")
          .select("id", { count: "exact", head: true });

        const { count: activeLoansCount } = await supabase
          .from("borrowing_records")
          .select("id", { count: "exact", head: true })
          .eq("status", "borrowed");

        const { count: overdueLoansCount } = await supabase
          .from("borrowing_records")
          .select("id", { count: "exact", head: true })
          .eq("status", "overdue");

        let reservationsCount = 0;
        let unpaidFinesAmount = 0;

        // reservations table may not exist until SQL is applied
        try {
          const { count } = await (supabase as any)
            .from("reservations")
            .select("id", { count: "exact", head: true })
            .eq("status", "active");
          reservationsCount = count ?? 0;
        } catch (_) {
          reservationsCount = 0;
        }

        // fines table may not exist until SQL is applied
        try {
          const { data, error: finesErr } = await (supabase as any)
            .from("fines")
            .select("amount,status");
          if (!finesErr && data) {
            unpaidFinesAmount = data.filter((f: any) => f.status === "unpaid").reduce((sum: number, f: any) => sum + Number(f.amount || 0), 0);
          }
        } catch (_) {
          unpaidFinesAmount = 0;
        }

        setStats({
          totalBooks: booksCount ?? 0,
          activeLoans: activeLoansCount ?? 0,
          overdueLoans: overdueLoansCount ?? 0,
          reservations: reservationsCount,
          unpaidFines: unpaidFinesAmount,
        });
      } catch (e: any) {
        setError("Failed to load admin stats. If this is the first run, apply the provided SQL in Supabase and refresh.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-6">Admin Dashboard</h1>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-destructive">{error}</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Books</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.totalBooks}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Loans</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.activeLoans}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Overdue Loans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <p className="text-3xl font-bold">{stats.overdueLoans}</p>
                  {stats.overdueLoans > 0 && <Badge variant="destructive">Action needed</Badge>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Reservations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.reservations}</p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Unpaid Fines</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">${stats.unpaidFines.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>
        )}

        
      </div>
    </div>
  );
}
