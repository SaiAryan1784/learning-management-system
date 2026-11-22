import { useEffect, useState } from "react";
import api from "../../api/api";
import { Link } from "react-router-dom";
import toastr from "toastr";
import $ from "jquery";
import {
  PageHeader,
  TableContainer,
  Modal,
  SectionLoader,
  Button,
  Input,
  FormField,
} from "../../components/ui";

// Permissions head office can switch per role, including built-in roles. The
// labels replace the bare action name ("delete") wherever it is printed, since
// "staff: delete" reads as destroying a person when it only removes access.
const DELEGABLE_LABELS = {
  "staff:delete": "remove staff",
  "certificates:download": "download all",
};
const DELEGABLE_OPTIONS = {
  "staff:delete": {
    label: "Remove staff",
    hint: "Removes a person's access and frees their seat. Their certificates are kept.",
  },
  "certificates:download": {
    label: "Download all certificates",
    hint: "Download every completed certificate for a person as PDFs.",
  },
};

export default function OwnerRoles() {
  const [roles, setRoles] = useState([]);
  const [modules, setModules] = useState([]);
  const [form, setForm] = useState({ name: "", permissions: [] });
  const [editId, setEditId] = useState(null);
  const [openPop, setOpenPop] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [delegablePermissions, setDelegablePermissions] = useState([]);
  const [delegateTarget, setDelegateTarget] = useState(null);
  const [delegateForm, setDelegateForm] = useState([]);
  const [savingDelegated, setSavingDelegated] = useState(false);

  const loadRoles = async () => {
    try {
      setLoading(true);
      if ($.fn.DataTable.isDataTable("#rolesTable")) {
        $("#rolesTable").DataTable().destroy();
      }
      const res = await api.get("/roles");
      setRoles(res.data.roles || []);
      setDelegablePermissions(res.data.delegablePermissions || []);
    } catch (err) {
      toastr.error("Failed to load roles.", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadModules = async () => {
    try {
      const res = await api.get("/modules");
      setModules(res.data.modules || []);
    } catch (err) {
      toastr.error("Failed to load modules.", "error");
    }
  };

  useEffect(() => {
    loadRoles();
    loadModules();
  }, []);

  useEffect(() => {
    if (roles.length > 0) {
      setTimeout(() => {
        if (!$.fn.DataTable.isDataTable("#rolesTable")) {
          $("#rolesTable").DataTable();
        }
      }, 0);
    }
  }, [roles]);

  const togglePermission = (perm) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  };

  const handleGlobalSelectAll = () => {
    const allPermissions = modules.flatMap((module) =>
      module.actions.map((action) =>
        action.includes(":") ? action : `${module.key}:${action}`
      )
    );
    const isAllSelected = form.permissions.length === allPermissions.length;
    setForm((prev) => ({ ...prev, permissions: isAllSelected ? [] : allPermissions }));
  };

  const handleModuleSelectAll = (module) => {
    const modulePerms = module.actions.map((action) =>
      action.includes(":") ? action : `${module.key}:${action}`
    );
    const allSelected = modulePerms.every((perm) => form.permissions.includes(perm));
    setForm((prev) => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter((p) => !modulePerms.includes(p))
        : [...new Set([...prev.permissions, ...modulePerms])],
    }));
  };

  const handleSubmit = async () => {
    if (!form.name || form.permissions.length === 0) {
      toastr.error("Please fill all fields.", "error");
      return;
    }
    try {
      setSubmitting(true);
      if (editId) {
        await api.put(`/roles/${editId}`, { name: form.name, permissions: form.permissions });
        toastr.success("Role updated successfully!", "success");
      } else {
        await api.post("/roles", { name: form.name, permissions: form.permissions });
        toastr.success("Role created successfully!", "success");
      }
      resetForm();
      setOpenPop(false);
      loadRoles();
    } catch (err) {
      toastr.error("Failed to save role.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (role) => {
    setEditId(role._id);
    setForm({ name: role.name, permissions: role.permissions || [] });
    setOpenPop(true);
  };

  const openDelegated = (role) => {
    setDelegateTarget(role);
    setDelegateForm((role.permissions || []).filter((p) => delegablePermissions.includes(p)));
  };

  const toggleDelegated = (perm) => {
    setDelegateForm((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
  };

  const handleSaveDelegated = async () => {
    try {
      setSavingDelegated(true);
      await api.patch(`/roles/${delegateTarget._id}/delegated`, { permissions: delegateForm });
      toastr.success("Role permissions updated");
      setDelegateTarget(null);
      loadRoles();
    } catch (err) {
      toastr.error(err.response?.data?.message || err.response?.data?.error || "Failed to update role permissions");
    } finally {
      setSavingDelegated(false);
    }
  };

  const resetForm = () => {
    setForm({ name: "", permissions: [] });
    setEditId(null);
  };

  const closeModal = () => {
    setOpenPop(false);
    resetForm();
  };

  const groupPermissions = (permissions) => {
    if (permissions.includes("*")) return { all: ["All Permissions"] };
    return permissions.reduce((acc, perm) => {
      const [module, action] = perm.split(":");
      if (!acc[module]) acc[module] = [];
      acc[module].push(DELEGABLE_LABELS[perm] || action);
      return acc;
    }, {});
  };

  const totalPerms = modules.reduce((acc, m) => acc + m.actions.length, 0);
  const allSelected = modules.length > 0 && form.permissions.length === totalPerms;

  const actionBtn = "flex items-center justify-center w-7 h-7 rounded-md border border-brand-border text-brand-muted hover:bg-emerald/10 hover:text-emerald hover:border-emerald transition-colors";

  return (
    <div className="space-y-5">
      <PageHeader title="Roles" subtitle="Manage roles and permissions">
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<i className="fa-solid fa-plus text-xs" />}
          onClick={() => { resetForm(); setOpenPop(true); }}
        >
          Add Role
        </Button>
        <Link
          to="/dashboard"
          className="flex items-center justify-center w-8 h-8 bg-charcoal-light hover:bg-charcoal-muted text-white/60 rounded-lg transition-colors no-underline"
        >
          <i className="fa-solid fa-arrow-left text-xs"></i>
        </Link>
      </PageHeader>

      {loading ? (
        <SectionLoader />
      ) : (
      <TableContainer>
        <table id="rolesTable" width="100%">
          <thead>
            <tr>
              <th>Role Name</th>
              <th>Permissions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => {
              const grouped = groupPermissions(r.permissions);
              return (
                <tr key={r._id}>
                  <td className="font-medium">{r.name}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(grouped).map(([module, actions]) => (
                        <div key={module} className="text-xs">
                          <span className="font-semibold capitalize text-brand-text">{module}</span>
                          <span className="text-brand-muted">: {actions.join(", ")}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {!r.builtin && (
                        <button className={actionBtn} onClick={() => handleEdit(r)} title="Edit Role">
                          <i className="fa fa-edit text-xs"></i>
                        </button>
                      )}
                      {!r.permissions.includes("*") && delegablePermissions.length > 0 && (
                        <button className={actionBtn} onClick={() => openDelegated(r)} title="Team permissions">
                          <i className="fa-solid fa-user-gear text-xs"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableContainer>
      )}

      <Modal
        isOpen={Boolean(delegateTarget)}
        onClose={() => setDelegateTarget(null)}
        title={`Team permissions: ${delegateTarget?.name || ""}`}
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDelegateTarget(null)}>Cancel</Button>
            <Button variant="primary" loading={savingDelegated} onClick={handleSaveDelegated}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          {delegablePermissions.map((perm) => (
            <label key={perm} className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 w-3.5 h-3.5 accent-emerald"
                checked={delegateForm.includes(perm)}
                onChange={() => toggleDelegated(perm)}
              />
              <span>
                <span className="block text-sm font-semibold text-brand-text">
                  {DELEGABLE_OPTIONS[perm]?.label || perm}
                </span>
                {DELEGABLE_OPTIONS[perm]?.hint && (
                  <span className="block text-xs text-brand-muted">{DELEGABLE_OPTIONS[perm].hint}</span>
                )}
              </span>
            </label>
          ))}
        </div>
      </Modal>

      <Modal
        isOpen={openPop}
        onClose={closeModal}
        title={editId ? "Edit Role" : "Add Role"}
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button variant="primary" loading={submitting} onClick={handleSubmit}>
              {editId ? "Update Role" : "Create Role"}
            </Button>
          </>
        }
      >
        <FormField label="Role Name" required className="mb-4">
          <Input
            placeholder="e.g. Manager"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </FormField>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-semibold text-brand-muted uppercase tracking-wide">
              Permissions
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-brand-text cursor-pointer">
              <input
                type="checkbox"
                className="w-3.5 h-3.5 accent-emerald"
                checked={allSelected}
                onChange={handleGlobalSelectAll}
              />
              Select All
            </label>
          </div>

          <div className="max-h-72 overflow-y-auto border border-brand-border rounded-lg bg-canvas p-3 space-y-4">
            {modules.map((module) => {
              const modulePerms = module.actions.map((action) =>
                action.includes(":") ? action : `${module.key}:${action}`
              );
              const isModuleAllSelected = modulePerms.every((perm) =>
                form.permissions.includes(perm)
              );

              return (
                <div key={module.key}>
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-brand-border">
                    <span className="text-xs font-semibold text-brand-text capitalize">
                      {module.name}
                    </span>
                    <label className="flex items-center gap-1.5 text-[11px] text-brand-muted cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-3 h-3 accent-emerald"
                        checked={isModuleAllSelected}
                        onChange={() => handleModuleSelectAll(module)}
                      />
                      Select All
                    </label>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5">
                    {module.actions.map((action) => {
                      const perm = action.includes(":") ? action : `${module.key}:${action}`;
                      const actionName = perm.split(":")[1];
                      return (
                        <label
                          key={perm}
                          className="flex items-center gap-1.5 text-xs text-brand-text cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            className="w-3 h-3 accent-emerald"
                            checked={form.permissions.includes(perm)}
                            onChange={() => togglePermission(perm)}
                          />
                          {DELEGABLE_LABELS[perm] || actionName}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
}
