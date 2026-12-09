import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountPortalClient from "@/components/account/AccountPortalClient";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const fullName =
    (user.user_metadata?.full_name as string | undefined) || "AUTOCare Member";
  const phone = (user.user_metadata?.phone as string | undefined) || "";

  return (
    <AccountPortalClient
      userEmail={user.email ?? ""}
      initialName={fullName}
      initialPhone={phone}
    />
  );
}
