import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, X } from 'lucide-react';

import {
  listManagersApi,
  listTelecallersApi,
  listHRApi,
  updateUserApi,
  toggleUserStatusApi,
  assignManagerToTelecallerApi,
  deleteUserApi,
} from '../../api/users.api';
import { registerApi } from '../../api/auth.api';

import Loader from '../../components/loaders/Loader';

type Role = 'MANAGER' | 'TELECALLER' | 'HR';

type UserItem = {
  isActive: boolean;
  _id: string;
  name?: string;
  phone?: string;
  email?: string;
  territory?: string;
  team?: string;
  role?: Role;
  active?: boolean;
  managerId?: string;
  manager?: { _id?: string; name?: string };
};

const initials = (name?: string) => {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
};

const extractList = (resp: any): UserItem[] => {
  if (!resp) return [];
  if (Array.isArray(resp)) return resp;
  if (Array.isArray(resp.data)) return resp.data;
  if (Array.isArray(resp.users)) return resp.users;
  if (Array.isArray(resp.data?.users)) return resp.data.users;
  if (Array.isArray(resp.data?.data)) return resp.data.data;
  return [];
};

const ManagerScreen = () => {
  const [tab, setTab] = useState<Role>('MANAGER');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [assignTarget, setAssignTarget] = useState<UserItem | null>(null);

  const {
    data: managersData,
    isLoading: lm,
    refetch: refetchManagers,
  } = useQuery({ queryKey: ['managers'], queryFn: listManagersApi });

  console.log('Managers data:', managersData); // Debug log for managers data

  const {
    data: telecallersData,
    isLoading: lt,
    refetch: refetchTelecallers,
  } = useQuery({ queryKey: ['telecallers'], queryFn: listTelecallersApi });

   const {
    data: hrData,
    isLoading: lh,
    refetch: refetchHR,
  } = useQuery({ queryKey: ['hr'], queryFn: listHRApi });

  const managers: UserItem[] = extractList(managersData);
  const telecallers: UserItem[] = extractList(telecallersData);
  const hr: UserItem[] = extractList(hrData);

  const list = tab === 'MANAGER' ? managers : tab === 'TELECALLER' ? telecallers : hr;

  const stats = useMemo(() => {
    const all = [...managers, ...telecallers, ...hr];
    return {
      managers: managers.length,
      telecallers: telecallers.length,
      hr: hr.length,
      active: all.filter((u) => u.active !== false).length,
    };
  }, [managers, telecallers, hr]);

  const refreshAll = () => {
    refetchManagers();
    refetchTelecallers();
    refetchHR();
  };

  const handleToggle = async (item: UserItem) => {
    try {
      await toggleUserStatusApi(item._id, !(item.active !== false));
      refreshAll();
    } catch (err: any) {
      window.alert(err?.response?.data?.message || 'Could not update status');
    }
  };

  const handleDelete = async (item: UserItem) => {
    const ok = window.confirm(
      `Delete ${item.name || 'this telecaller'}? This cannot be undone.`,
    );
    if (!ok) return;
    try {
      await deleteUserApi(item._id);
      refreshAll();
    } catch (err: any) {
      window.alert(err?.response?.data?.message || 'Could not delete user');
    }
  };

  if (lm || lt) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100 pb-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-16">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <h1 className="text-[22px] font-bold text-white">User Management</h1>
        <p className="mt-1 text-[13px] text-white/70">
          Add, edit and assign your team
        </p>

        <div className="mt-4 flex items-center rounded-2xl border border-white/15 bg-white/10 py-3.5">
          {[
            { label: 'Managers', value: stats.managers },
            { label: 'Telecallers', value: stats.telecallers },
            { label: 'Active', value: stats.active },
          ].map((s, i, arr) => (
            <div key={s.label} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <p className="text-xl font-extrabold text-white">{s.value}</p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-white/70">
                  {s.label}
                </p>
              </div>
              {i < arr.length - 1 ? <span className="h-7 w-px bg-white/20" /> : null}
            </div>
          ))}
        </div>
      </div>

      {/* Tabs + add */}
      <div className="-mt mx-4 rounded-2xl bg-white p-3 shadow-md">
        <div className="flex rounded-xl bg-slate-100 p-1">
          <SegmentBtn
            active={tab === 'MANAGER'}
            onClick={() => setTab('MANAGER')}
            label={`Managers (${managers.length})`}
          />
          <SegmentBtn
            active={tab === 'TELECALLER'}
            onClick={() => setTab('TELECALLER')}
            label={`Telecallers (${telecallers.length})`}
          />
            <SegmentBtn
            active={tab === 'HR'}
            onClick={() => setTab('HR')}
            label={`HR (${hr.length})`}
          />
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="mt-3 w-full rounded-xl bg-blue-600 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700"
        >
          + Add {tab === 'MANAGER' ? 'Manager' : tab === 'TELECALLER' ? 'Telecaller' : 'HR'}
        </button>
      </div>

      <h3 className="mx-5 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        {tab === 'MANAGER' ? 'Managers' : tab === 'TELECALLER' ? 'Telecallers' : 'HR'}
      </h3>

      <div className="px-4">
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[15px] font-bold text-slate-900">
              No {tab === 'MANAGER' ? 'managers' : tab === 'TELECALLER' ? 'telecallers' : 'HR'} yet
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              Tap "Add" to create your first {tab.toLowerCase()}
            </p>
          </div>
        ) : (
          list.map((item) => (
            <UserCard
              key={item._id}
              item={item}
              onEdit={() => {
                setEditing(item);
                setModalOpen(true);
              }}
              onToggle={() => handleToggle(item)}
              onAssign={tab === 'TELECALLER' ? () => setAssignTarget(item) : undefined}
              onDelete={tab === 'TELECALLER' ? () => handleDelete(item) : undefined}
            />
          ))
        )}
      </div>

      <UserFormModal
        visible={modalOpen}
        editing={editing}
        role={tab}
        managers={managers}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setModalOpen(false);
          refreshAll();
        }}
      />

      <AssignManagerModal
        visible={!!assignTarget}
        target={assignTarget}
        managers={managers}
        onClose={() => setAssignTarget(null)}
        onAssigned={() => {
          setAssignTarget(null);
          refreshAll();
        }}
      />
    </div>
  );
};

const SegmentBtn = ({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={`flex-1 rounded-[10px] py-2.5 text-[13px] font-bold transition ${
      active ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
    }`}
  >
    {label}
  </button>
);

const UserCard = ({
  item,
  onEdit,
  onToggle,
  onAssign,
  onDelete,
}: {
  item: UserItem;
  onEdit: () => void;
  onToggle: () => void;
  onAssign?: () => void;
  onDelete?: () => void;
}) => {

  const isActive = item.isActive !== false;
  const accent = item.role === 'MANAGER' ? '#2563eb' : '#f59e0b';

  return (
    <div className="mb-3 rounded-2xl bg-white p-3.5 shadow-sm">
      <div className="flex">
        <div
          className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl text-base font-extrabold"
          style={{ backgroundColor: `${accent}1A`, color: accent }}
        >
          {initials(item.name)}
        </div>

        <div className="ml-3 min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <p className="mr-2 flex-1 truncate text-[15px] font-extrabold text-slate-900">
              {item.name || 'Unnamed'}
            </p>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}
            >
              <span
                className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          {item.phone ? <p className="mt-0.5 text-[12.5px] text-slate-500">📞 {item.phone}</p> : null}
          {item.email ? (
            <p className="mt-0.5 truncate text-[12.5px] text-slate-500">✉ {item.email}</p>
          ) : null}
          {item.territory || item.team ? (
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              📍 {item.territory || item.team}
            </p>
          ) : null}
          {item.role === 'TELECALLER' && item.manager?.name ? (
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              👤 Manager: {item.manager.name}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          onClick={onEdit}
          className="flex-1 rounded-[10px] bg-slate-100 py-2.5 text-[12.5px] font-extrabold text-blue-600"
        >
          Edit
        </button>
        {onAssign ? (
          <button
            onClick={onAssign}
            className="flex-1 rounded-[10px] bg-slate-100 py-2.5 text-[12.5px] font-extrabold text-violet-500"
          >
            Assign
          </button>
        ) : null}
        <button
          onClick={onToggle}
          className={`flex-1 rounded-[10px] py-2.5 text-[12.5px] font-extrabold ${
            isActive ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600'
          }`}
        >
          {isActive ? 'Deactivate' : 'Activate'}
        </button>
        {onDelete ? (
          <button
            onClick={onDelete}
            className="flex-1 rounded-[10px] bg-red-600 py-2.5 text-[12.5px] font-extrabold text-white hover:bg-red-700"
          >
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
};

/* ---------- Modal: form ---------- */

const UserFormModal = ({
  visible,
  editing,
  role,
  managers,
  onClose,
  onSaved,
}: {
  visible: boolean;
  editing: UserItem | null;
  role: Role;
  managers: UserItem[];
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [territory, setTerritory] = useState('');
  const [active, setActive] = useState(true);
  const [managerId, setManagerId] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(editing?.name || '');
      setPhone(editing?.phone || '');
      setEmail(editing?.email || '');
      setPassword('');
      setTerritory(editing?.territory || editing?.team || '');
      setActive(editing?.active !== false);
      setManagerId(editing?.manager?._id || editing?.managerId);
    }
  }, [visible, editing]);

  if (!visible) return null;

  const isEdit = !!editing;
  const titleRole = role === 'MANAGER' ? 'Manager' : role === 'TELECALLER' ? 'Telecaller' : 'HR';

  const onSave = async () => {
    if (!name.trim() || !phone.trim()) {
      window.alert('Name and phone are required');
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      window.alert('Phone must be 10 digits');
      return;
    }
    if (!isEdit) {
      if (!email.trim()) {
        window.alert('Email is required');
        return;
      }
      if (password.length < 6) {
        window.alert('Password must be at least 6 characters');
        return;
      }
    }
    try {
      setSaving(true);
      if (isEdit && editing) {
        const payload: any = {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          territory: territory.trim() || undefined,
          team: territory.trim() || undefined,
          active,
          role,
        };
        if (role === 'TELECALLER') payload.managerId = managerId;
        await updateUserApi(editing._id, payload);
      } else {
        await registerApi({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role,
        });
      }
      onSaved();
    } catch (err: any) {
      window.alert(err?.response?.data?.message || 'Could not save user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell onClose={onClose}>
      <div className="mb-4">
        <h2 className="text-lg font-extrabold text-slate-900">
          {isEdit ? `Edit ${titleRole}` : `Add ${titleRole}`}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          {isEdit
            ? 'Update the user details below'
            : `Create a new ${titleRole.toLowerCase()} account`}
        </p>
      </div>

      <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
        <Field label="Name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
          />
        </Field>
        <Field label="Phone">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            maxLength={10}
            placeholder="10-digit number"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
          />
        </Field>
        <Field label="Email">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="email@example.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
          />
        </Field>
        {!isEdit ? (
          <Field label="Password">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Min 6 characters"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
            />
          </Field>
        ) : null}
        <Field label="Territory / Team">
          <input
            value={territory}
            onChange={(e) => setTerritory(e.target.value)}
            placeholder="e.g. North Zone"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
          />
        </Field>

        {role === 'TELECALLER' ? (
          <Field label="Assign to Manager">
            <select
              value={managerId || ''}
              onChange={(e) => setManagerId(e.target.value || undefined)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14.5px] outline-none focus:border-blue-500"
            >
              <option value="">Select manager</option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </Field>
        ) : null}

        <label className="flex items-center rounded-xl bg-slate-50 p-3.5">
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Active Status
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {active
                ? 'User can sign in and use the app'
                : 'User is blocked from signing in'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-5 w-5 accent-blue-600"
          />
        </label>
      </div>

      <div className="mt-4 flex gap-2.5">
        <button
          onClick={onClose}
          className="flex-1 rounded-xl bg-slate-100 py-3 text-sm font-extrabold text-slate-900"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-extrabold text-white disabled:opacity-70"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? 'Save Changes' : 'Create'}
        </button>
      </div>
    </ModalShell>
  );
};

const AssignManagerModal = ({
  visible,
  target,
  managers,
  onClose,
  onAssigned,
}: {
  visible: boolean;
  target: UserItem | null;
  managers: UserItem[];
  onClose: () => void;
  onAssigned: () => void;
}) => {
  const [busy, setBusy] = useState<string | null>(null);

  if (!visible) return null;

  const onPick = async (managerId: string) => {
    if (!target) return;
    try {
      setBusy(managerId);
      await assignManagerToTelecallerApi(target._id, managerId);
      onAssigned();
    } catch (err: any) {
      window.alert(err?.response?.data?.message || 'Could not assign manager');
    } finally {
      setBusy(null);
    }
  };

  return (
    <ModalShell onClose={onClose}>
      <h2 className="text-lg font-extrabold text-slate-900">Assign Manager</h2>
      <p className="mt-0.5 mb-3 text-[12.5px] text-slate-500">
        Choose a manager for {target?.name || 'this telecaller'}
      </p>

      <div className="max-h-[50vh] overflow-y-auto">
        {managers.length === 0 ? (
          <p className="p-4 text-center text-[13px] text-slate-500">
            No managers available
          </p>
        ) : (
          managers.map((m) => {
            const selected = target?.manager?._id === m._id;
            return (
              <button
                key={m._id}
                onClick={() => onPick(m._id)}
                disabled={busy !== null}
                className={`mb-1.5 flex w-full items-center rounded-xl p-3 text-left ${
                  selected ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-extrabold text-blue-600">
                  {initials(m.name)}
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-[15px] font-extrabold text-slate-900">{m.name}</p>
                  {m.territory ? (
                    <p className="mt-0.5 text-[12.5px] text-slate-500">{m.territory}</p>
                  ) : null}
                </div>
                {busy === m._id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                ) : selected ? (
                  <span className="font-bold text-blue-600">✓</span>
                ) : null}
              </button>
            );
          })
        )}
      </div>

      <button
        onClick={onClose}
        className="mt-3 w-full rounded-xl bg-slate-100 py-3 text-sm font-extrabold text-slate-900"
      >
        Close
      </button>
    </ModalShell>
  );
};

const ModalShell = ({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
    <div
      className="absolute inset-0 bg-slate-900/50"
      onClick={onClose}
      aria-hidden
    />
    <div className="relative w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
      <button
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100"
        aria-label="Close"
      >
        <X size={18} />
      </button>
      {children}
    </div>
  </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-slate-900">
      {label}
    </p>
    {children}
  </div>
);

export default ManagerScreen;
