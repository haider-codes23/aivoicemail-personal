
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function Dashboard() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-fuchsia-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <Button variant="outline" onClick={() => signOut()}>
              Sign Out
            </Button>
          </div>
          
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
  );
}
