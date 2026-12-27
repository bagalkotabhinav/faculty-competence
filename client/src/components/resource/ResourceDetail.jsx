import React, { useState, useEffect, useContext } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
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

  if (isLoading) return <Loading />;

  return (

    <div className="max-w-3xl mx-auto p-6">

      {confirmingDelete ? (

        <div
          role="alertdialog"
          aria-label={`Confirm deleting this ${config.title.toLowerCase()}`}
          className="mb-6 rounded-md border border-red-200 bg-red-50 p-4"
        >
          <p className="text-red-700 font-medium mb-3">
            Delete this {config.title.toLowerCase()}? This can't be undone.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              className="py-2 px-4 rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-60"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting…" : `Yes, delete ${config.title}`}
            </button>
            <button
              className="py-2 px-4 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
              onClick={() => setConfirmingDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </div>
        </div>

      ) : (

        <div className="flex flex-wrap gap-3 mb-6">

          {authUser.id === item.userid && (

            <>
              <Link
                to={`/${resource}/${id}/update`}
                className="py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Update {config.title}
              </Link>

              <button
                className="py-2 px-4 rounded-md text-white bg-red-600 hover:bg-red-700"
                onClick={() => setConfirmingDelete(true)}
              >
                Delete {config.title}
              </button>
            </>

          )}

          <Link
            to={`/${resource}`}
            className="py-2 px-4 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
          >
            Return to List
          </Link>

        </div>

      )}

      <div className="bg-white rounded-lg shadow-md p-8">

        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">
          {config.title}
        </p>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">{item.title}</h2>

        <dl className="space-y-3">
          {config.fields.slice(1).map(field => (

            <div key={field.name} className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="font-semibold text-gray-700 sm:w-48 shrink-0">
                {field.label}:
              </dt>
              <dd className="text-gray-600">
                {field.type === "date"
                  ? new Date(item[field.name]).toLocaleDateString()
                  : item[field.name]}
              </dd>
            </div>

          ))}
        </dl>

      </div>

    </div>

  );

};

export default ResourceDetail;