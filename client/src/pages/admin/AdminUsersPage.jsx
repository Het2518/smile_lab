import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function AdminUsersPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const isSuperAdmin = user?.role === 'super_admin';

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'editor',
  });

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminApi.getUsers,
    enabled: isSuperAdmin,
  });

  const logsQuery = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => adminApi.getAuditLogs({ limit: 30 }),
  });

  const createMut = useMutation({
    mutationFn: adminApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      setNewUser({ name: '', email: '', password: '', role: 'editor' });
      notify('Admin user created', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      notify('User permissions updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delMut = useMutation({
    mutationFn: adminApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      notify('User deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (logsQuery.isLoading || (isSuperAdmin && usersQuery.isLoading)) {
    return <PageSkeleton />;
  }

  const users = usersQuery.data || [];
  const logs = logsQuery.data?.data || [];

  return (
    <div className="space-y-8">
      <PageMeta title="Users & Audit Logs" />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
          Security, Users &amp; Audit Logs
        </h1>
        <p className="text-sm text-slate-600">
          Role-based access control (Super Admin, Administrator, Content Editor) and immutable audit trail.
        </p>
      </div>

      {isSuperAdmin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="font-bold text-lg text-[#0b2a5e] flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#5bb02a]" /> CMS User Accounts
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-semibold">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.role}
                        disabled={u._id === user.id}
                        onChange={(e) =>
                          updateMut.mutate({ id: u._id, data: { role: e.target.value } })
                        }
                        className="px-2 py-1 rounded border border-slate-300 text-xs"
                      >
                        <option value="super_admin">Super Admin</option>
                        <option value="admin">Administrator</option>
                        <option value="editor">Content Editor</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        disabled={u._id === user.id}
                        onClick={() =>
                          updateMut.mutate({ id: u._id, data: { isActive: !u.isActive } })
                        }
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                          u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      {u._id !== user.id && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete user ${u.email}?`)) delMut.mutate(u._id);
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMut.mutate(newUser);
            }}
            className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              required
              placeholder="Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="editor">Content Editor</option>
              <option value="admin">Administrator</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <button
              type="submit"
              disabled={createMut.isPending}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#5bb02a] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>
          </form>
        </div>
      )}

      {/* Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-lg text-[#0b2a5e] mb-4">Audit Trail</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Entity</th>
                <th className="py-2 pr-4">Summary</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log._id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-bold text-[#0b2a5e]">
                    {log.action}
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{log.entityType}</td>
                  <td className="py-2.5 pr-4">{log.summary}</td>
                  <td className="py-2.5 pr-4 text-xs text-slate-600">
                    {log.actorEmail} ({log.actorRole})
                  </td>
                  <td className="py-2.5 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
