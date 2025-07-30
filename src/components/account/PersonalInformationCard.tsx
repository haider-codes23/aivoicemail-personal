
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function PersonalInformationCard() {
  const { user, signOut } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  return (
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">Personal Information</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        <form className="space-y-3 md:space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-xs md:text-sm font-medium" htmlFor="firstName">
                First Name
              </label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter your first name"
                className="text-xs md:text-sm h-8 md:h-10"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs md:text-sm font-medium" htmlFor="lastName">
                Last Name
              </label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter your last name"
                className="text-xs md:text-sm h-8 md:h-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs md:text-sm font-medium" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              value={user?.email || ""}
              disabled
              className="text-xs md:text-sm h-8 md:h-10"
            />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 md:gap-4">
            <Button
              type="submit"
              className="text-xs md:text-sm h-8 md:h-10 w-full md:w-auto bg-primary text-white hover:bg-[#007cc7]"
            >
              Save Changes
            </Button>


            <Button
              variant="outline"
              type="button"
              onClick={signOut}
              className="text-xs md:text-sm h-8 md:h-10 w-full md:w-auto text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="mr-2 h-3 w-3 md:h-4 md:w-4" />
              Sign Out
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
