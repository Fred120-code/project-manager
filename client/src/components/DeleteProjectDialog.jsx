import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import toast from "react-hot-toast";
import { Loader2Icon, Trash2Icon, XIcon } from "lucide-react";
import api from "../configs/api";
import { deleteProject } from "../features/workspaceSlice";

// Permanent deletion: the user types the project name to confirm
const DeleteProjectDialog = ({ project, isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [confirmation, setConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const taskCount = project.tasks?.length || 0;
  const canDelete = confirmation.trim() === project.name.trim() && !isDeleting;

  const close = () => {
    if (isDeleting) return;
    setConfirmation("");
    onClose();
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!canDelete) return;

    setIsDeleting(true);
    try {
      const token = await getToken();
      const { data } = await api.delete(`/api/projects/${project.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Leave the project page first, then drop the project from the store
      navigate("/projects", { replace: true });
      dispatch(deleteProject(project.id));
      toast.success(data.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/50 backdrop-blur"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-project-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 text-zinc-900 dark:text-zinc-200"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-red-500/10 text-red-500">
              <Trash2Icon className="size-5" />
            </span>
            <h2 id="delete-project-title" className="text-xl font-bold">
              Delete project
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="rounded p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-zinc-700 dark:text-zinc-400">
          This permanently deletes{" "}
          <span className="font-medium text-zinc-900 dark:text-zinc-200">{project.name}</span>
          {taskCount > 0
            ? `, its ${taskCount} task${taskCount > 1 ? "s" : ""} and all their comments.`
            : "."}{" "}
          This cannot be undone.
        </p>

        <form onSubmit={handleDelete} className="mt-5 space-y-4">
          <label htmlFor="confirm-project-name" className="block text-sm text-zinc-700 dark:text-zinc-300">
            Type <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">{project.name}</span> to
            confirm
          </label>
          <input
            id="confirm-project-name"
            autoFocus
            autoComplete="off"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className="w-full rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={close}
              className="rounded border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canDelete}
              className="flex items-center gap-2 rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? <Loader2Icon className="size-4 animate-spin" /> : <Trash2Icon className="size-4" />}
              {isDeleting ? "Deleting..." : "Delete project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DeleteProjectDialog;
