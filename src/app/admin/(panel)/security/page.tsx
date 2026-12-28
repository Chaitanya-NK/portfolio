import { AdminHeader } from "@/components/admin/admin-header";
import { MfaSetup } from "./mfa-setup";

export default function Page() {
  return (
    <div>
      <AdminHeader title="Security" />
      <MfaSetup />
    </div>
  );
}
