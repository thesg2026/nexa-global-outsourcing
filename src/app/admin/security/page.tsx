import { requireStaff } from '@/lib/auth';
import MfaPanel from '@/components/MfaPanel';

export const dynamic = 'force-dynamic';

export default async function Security() {
  await requireStaff({ skipMfa: true }); // this is the page that completes MFA
  return (
    <>
      <h1 className="text-3xl">Security</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-soft">Directors, super admins and publishers must verify with an authenticator app before using the admin portal.</p>
      <MfaPanel />
    </>
  );
}
