
import { useState } from "react";
import { User, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { UserData } from "@/types/admin";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface UserItemProps {
  user: UserData;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdatePhone: (userId: string, phoneNumber: string) => void;
}

export function UserItem({ user, isExpanded, onToggleExpand, onUpdatePhone }: UserItemProps) {
  return (
    <Collapsible open={isExpanded} onOpenChange={onToggleExpand}>
      <CollapsibleTrigger className="w-full">
        <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow hover:bg-slate-50">
          <div className="flex items-center gap-4">
            <User className="h-5 w-5 text-slate-600" />
            <div className="text-left">
              <div className="font-medium">{user.id}</div>
              <div className="text-sm text-slate-500">
                {user.firstName} {user.lastName}
              </div>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5" />
          ) : (
            <ChevronDown className="h-5 w-5" />
          )}
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 p-4 bg-slate-50 rounded-lg">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cheslin Phone Number
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  defaultValue={user.cheslinPhoneNumber || ''}
                  onChange={(e) => {
                    const newValue = e.target.value;
                    onUpdatePhone(user.id, newValue);
                  }}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
            <div className="text-sm text-slate-500">
              <div>Role: {user.role}</div>
              <div>Created: {new Date(user.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
