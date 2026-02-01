import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles } from "lucide-react";
import { User } from "@supabase/supabase-js";
import heroImage from "@/assets/hero-library.jpg";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <section 
        className="relative h-[600px] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container mx-auto px-4 text-center z-10">
          <Badge className="mb-4 bg-accent/20 text-accent-foreground border-accent">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Powered Book Discovery
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">
            Welcome to Readiction
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
            Your personal gateway to endless stories. Discover, rent, or buy your next favorite book.
          </p>
          <div className="flex gap-4 justify-center">
            {user ? (
              <>
                <Button size="lg" variant="secondary" asChild>
                  <Link to="/history">View History</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/rented">My Books</Link>
                </Button>
              </>
            ) : (
              <Button size="lg" asChild>
                <Link to="/auth">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}