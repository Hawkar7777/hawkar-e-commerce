import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCustomers,
  updateUserRole,
  deleteUser,
} from "../../services/adminService";
import Table from "../../ui/Table";
import { toast } from "react-toastify";

export default function AdminCustomers() {
  const queryClient = useQueryClient();

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers,
  });

  // Local state to keep track of roles per user for select control and revert
  const [roles, setRoles] = useState({});

  // Sync roles state when customers data changes
  useEffect(() => {
    const initialRoles = {};
    customers.forEach((c) => {
      initialRoles[c.id] = c.role;
    });
    setRoles(initialRoles);
  }, [customers]);

  const updateRoleMutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      toast.success("Role updated");
      queryClient.invalidateQueries(["customers"]);
    },
    onError: () => {
      toast.error("Failed to update role");
      // optionally revert the role here if needed
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success("Customer deleted");
      queryClient.invalidateQueries(["customers"]);
    },
  });

  const handleRoleChange = (userId, newRole) => {
    const confirmed = window.confirm(
      "Are you sure you want to change the role?"
    );
    if (confirmed) {
      // Update mutation and local state
      updateRoleMutation.mutate({ userId, newRole });
      setRoles((prev) => ({ ...prev, [userId]: newRole }));
    } else {
      // Revert to previous role, no mutation
      setRoles((prev) => ({ ...prev }));
    }
  };

  const handleDelete = (userId) => {
    if (confirm("Are you sure?")) {
      deleteMutation.mutate(userId);
    }
  };

  const columns = [
    { label: "Username", accessor: "username" },
    { label: "Email", accessor: "email" },
    { label: "Role", accessor: "role" },
    { label: "Actions" }, // for dropdown & delete
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">All Customers</h1>
      <Table
        columns={columns}
        data={customers}
        renderCell={(row, accessor) => {
          if (accessor === "role") {
            return (
              <select
                value={roles[row.id] ?? row.role}
                onChange={(e) => handleRoleChange(row.id, e.target.value)}
                className="border rounded px-2 py-1 text-sm"
              >
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
              </select>
            );
          }
          return row[accessor];
        }}
        renderActions={(row) => (
          <button
            onClick={() => handleDelete(row.id)}
            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-sm rounded"
          >
            Delete
          </button>
        )}
      />
    </div>
  );
}
