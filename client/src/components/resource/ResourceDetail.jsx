import React, { useState, useEffect, useContext } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Pencil, Trash2, ArrowLeft, AlertTriangle } from "lucide-react";
import Context from "../../Context";
import Loading from "../layout/Loading";
import { resourceConfig } from "../../resources/config";

const ResourceDetail = ({ resource }) => {

  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;

  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const config = resourceConfig[resource];

  useEffect(() => {

    if (!authUser?.token) return;

    context.data.getResource(resource, id, authUser.token)
      .then(response => {
        if (response.id) {
          setItem(response);
        } else {
          navigate("/notfound");
        }
      })
      .catch(() => navigate("/error"))
      .finally(() => setIsLoading(false));

  }, [resource, id, context.data, authUser.token, navigate]);

  const handleDelete = () => {
    setIsDeleting(true);
    context.data.deleteResource(resource, id, authUser.token)
      .then(() => navigate(`/${resource}`))
      .catch(() => navigate("/error"));
  };

  const isOwner = authUser.id === item.userid;

  if (isLoading) return <Loading />;

  return (

    <div className="page-narrow animate-fade-in-up">

      {confirmingDelete ? (

        <div
          role="alertdialog"
          aria-label={`Confirm deleting this ${config.title.toLowerCase()}`}
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div className="flex-1">
            <p className="font-medium text-red-800">
              Delete this {config.title.toLowerCase()}?
            </p>
            <p className="mt-0.5 text-sm text-red-600">This action can't be undone.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-danger" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting…" : "Yes, delete"}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setConfirmingDelete(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

      ) : (

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Link to={`/${resource}`} className="btn btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          {isOwner && (
            <div className="ml-auto flex flex-wrap gap-2">
              <Link to={`/${resource}/${id}/update`} className="btn btn-primary">
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
              <button className="btn btn-danger" onClick={() => setConfirmingDelete(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          )}
        </div>

      )}

      <div className="card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {config.title}
        </p>
        <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{item.title}</h1>

        <dl className="mt-6 divide-y divide-slate-100">
          {config.fields.slice(1).map(field => (
            <div key={field.name} className="flex flex-col py-3 sm:flex-row sm:gap-4">
              <dt className="text-sm font-medium text-slate-500 sm:w-56 sm:shrink-0">
                {field.label}
              </dt>
              <dd className="mt-0.5 text-sm text-slate-900 sm:mt-0">
                {field.type === "date"
                  ? new Date(item[field.name]).toLocaleDateString()
                  : (item[field.name] || <span className="text-slate-400">—</span>)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

    </div>

  );

};

export default ResourceDetail;
