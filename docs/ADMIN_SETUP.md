# Initial Recur administrator setup

The database migration deliberately creates every new profile with the `user` role. Do not let users choose their own admin role in the sign-up form.

After you have created your own account in Supabase Auth:

1. Open Supabase Dashboard → SQL Editor.
2. Find your account UUID in Authentication → Users.
3. Run the following statement after replacing the UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

Run this only from a trusted project-owner/admin session in the Supabase SQL Editor. Never expose a service-role key in the browser.

For a production team, use a controlled admin-provisioning procedure and keep an audit record of role changes.
