
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <section className="py-4 fixed top-0 left-0 right-0 bg-white z-50 border-b">
        <div className="container">
          <nav className="flex justify-between items-center">
            <button 
              onClick={() => navigate('/dashboard')} 
              className="flex items-center"
            >
              <img 
                src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
                alt="Cheslin Logo" 
                className="h-6 w-auto lg:h-5" 
              />
            </button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => signOut()}
            >
              Sign Out
            </Button>
          </nav>
        </div>
      </section>

      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-fuchsia-50 p-8 pt-24">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="space-y-6">
              <div className="p-6 bg-violet-50 rounded-lg">
                <h2 className="text-lg font-semibold text-violet-900 mb-2">Welcome back!</h2>
                <p className="text-slate-600">
                  {user?.email}
                </p>
              </div>
              
              {/* Add more dashboard content here */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
