import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getVendors,
  updateUserRole,
  deleteUser,
} from "../../services/adminService";
import Table from "../../ui/Table";
import { toast } from "react-toastify";
import { AiFillStar } from "react-icons/ai";

export default function AdminVendors() {
  const queryClient = useQueryClient();

  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: getVendors,
  });

  const [roles, setRoles] = useState({});

  useEffect(() => {
    const initialRoles = {};
    vendors.forEach((v) => {
      initialRoles[v.id] = v.role;
    });

    const hasChanged =
      Object.keys(initialRoles).length !== Object.keys(roles).length ||
      Object.entries(initialRoles).some(([id, role]) => roles[id] !== role);

    if (hasChanged) {
      setRoles(initialRoles);
    }
  }, [vendors]);

  const updateRoleMutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      toast.success("Role updated");
      queryClient.invalidateQueries(["vendors"]);
    },
    onError: () => {
      toast.error("Failed to update role");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success("Vendor deleted");
      queryClient.invalidateQueries(["vendors"]);
    },
  });

  const handleRoleChange = (userId, newRole) => {
    const confirmed = window.confirm(
      "Are you sure you want to change the role?"
    );
    if (confirmed) {
      updateRoleMutation.mutate({ userId, newRole });
      setRoles((prev) => ({ ...prev, [userId]: newRole }));
    } else {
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
    { label: "Products", accessor: "productCount" },
    { label: "Avg. Rating", accessor: "averageRating" },
    { label: "Role", accessor: "role" },
    { label: "Actions" },
  ];

  // Sort vendors by averageRating desc, then productCount desc
  const sortedVendors = [...vendors].sort((a, b) => {
    const ratingDiff =
      parseFloat(b.averageRating) - parseFloat(a.averageRating);
    if (ratingDiff !== 0) return ratingDiff;
    return b.productCount - a.productCount;
  });

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">All Vendors</h1>
      <Table
        columns={columns}
        data={sortedVendors}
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

          if (accessor === "productCount") {
            return row.productCount ?? 0;
          }

          if (accessor === "averageRating") {
            return (
              <div className="flex items-center space-x-1">
                <span>{row.averageRating ?? "0.00"}/5</span>
                <AiFillStar className="text-yellow-400" />
              </div>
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
